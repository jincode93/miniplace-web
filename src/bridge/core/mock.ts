import type { BridgeRequest, BridgeResponse } from "@/bridge/core/transport";

interface MiniPlaceBridge {
  __send?: (msgString: string) => void;
  __receive?: (response: BridgeResponse) => void;
  __event?: (event: string, payload: unknown) => void;
}

interface BridgeWindow extends Window {
  __miniplaceBridge?: MiniPlaceBridge;
  __miniplaceMockOrderTimer?: number;
  webkit?: {
    messageHandlers?: {
      miniplaceBridge?: {
        postMessage: (msg: string) => void;
      };
    };
  };
}

type CartItemPayload = {
  sku: string;
  name: string;
  unitPrice: number;
  qty: number;
};

type CartDiscountPayload = {
  label: string;
  amountWon: number;
};

type CalculateReceiptPayload = {
  items?: CartItemPayload[];
  discounts?: CartDiscountPayload[];
  taxRateBp?: number;
  taxMode?: "INCLUSIVE" | "EXCLUSIVE";
};

type ApplyDiscountPayload = {
  subtotalWon?: number;
  member?: { tier: "BRONZE" | "SILVER" | "GOLD" | "VIP" } | null;
  coupon?: { kind: "FLAT" | "RATE_BP"; value: number; expiresUnix?: number } | null;
  prepaid?: { balanceWon: number } | null;
  nowUnix?: number;
};

type AggregateSalesPayload = {
  sales?: Array<{
    orderID: string;
    timeUnix: number;
    amountWon: number;
    method: string;
    category: string;
  }>;
  refunds?: Array<{
    refundID: string;
    refundsOrderID: string;
    timeUnix: number;
    amountWon: number;
  }>;
  groupBy?: "HOUR" | "METHOD" | "CATEGORY";
};

const tierRateBp = {
  BRONZE: 0,
  SILVER: 500,
  GOLD: 1000,
  VIP: 1500,
} satisfies Record<string, number>;

export function installMockBridge(): void {
  if (typeof window === "undefined") return;

  const bridgeWindow = window as BridgeWindow;
  if (bridgeWindow.webkit?.messageHandlers?.miniplaceBridge) return;
  if (bridgeWindow.__miniplaceBridge?.__send) {
    installMockOrderEvents(bridgeWindow);
    return;
  }

  bridgeWindow.__miniplaceBridge = {
    ...bridgeWindow.__miniplaceBridge,
    __send: (msgString: string) => {
      const request = JSON.parse(msgString) as BridgeRequest;
      window.setTimeout(() => {
        bridgeWindow.__miniplaceBridge?.__receive?.(handleMockRequest(request));
      }, 80);
    },
  };
  installMockOrderEvents(bridgeWindow);
}

function handleMockRequest(request: BridgeRequest): BridgeResponse {
  try {
    switch (request.action) {
      case "sdk.version":
        return success(request.id, { version: "mock-web-0.1.0" });
      case "sdk.calculateReceipt":
        return success(request.id, calculateReceipt(request.payload));
      case "sdk.applyDiscount":
        return success(request.id, applyDiscount(request.payload));
      case "sdk.aggregateSales":
        return success(request.id, aggregateSales(request.payload));
      case "device.info":
        return success(request.id, {
          platform: "web",
          osVersion: navigator.userAgent,
          appVersion: "mock",
          deviceModel: "browser",
        });
      case "device.haptic":
      case "navigation.openTab":
      case "navigation.openExternal":
      case "navigation.close":
      case "log.write":
        return success(request.id, { ok: true });
      default:
        return failure(request.id, "UNKNOWN_ACTION", request.action);
    }
  } catch (error) {
    return failure(
      request.id,
      "INTERNAL",
      error instanceof Error ? error.message : "mock bridge failed"
    );
  }
}

function calculateReceipt(payload: unknown) {
  const input = payload as CalculateReceiptPayload;
  const subtotal = (input.items ?? []).reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );
  const discountTotal = (input.discounts ?? []).reduce(
    (sum, discount) => sum + discount.amountWon,
    0
  );
  const rateBp = input.taxRateBp ?? 1000;
  const total = Math.max(0, subtotal - discountTotal);
  const tax =
    input.taxMode === "EXCLUSIVE"
      ? Math.floor(total * rateBp / 10000)
      : Math.floor(total - total * 10000 / (10000 + rateBp));

  return {
    subtotal,
    discountTotal,
    taxable: input.taxMode === "EXCLUSIVE" ? total : total - tax,
    tax,
    total: input.taxMode === "EXCLUSIVE" ? total + tax : total,
    taxMode: input.taxMode ?? "INCLUSIVE",
  };
}

function applyDiscount(payload: unknown) {
  const input = payload as ApplyDiscountPayload;
  const subtotalWon = input.subtotalWon ?? 0;
  const memberRate = input.member ? tierRateBp[input.member.tier] : 0;
  const memberDiscount = Math.floor(subtotalWon * memberRate / 10000);
  let remaining = subtotalWon - memberDiscount;

  let couponDiscount = 0;
  if (input.coupon) {
    if (input.coupon.kind === "FLAT") {
      couponDiscount = Math.min(input.coupon.value, remaining);
    } else {
      couponDiscount = Math.floor(remaining * input.coupon.value / 10000);
    }
    remaining -= couponDiscount;
  }

  const prepaidUsed = Math.min(input.prepaid?.balanceWon ?? 0, remaining);
  remaining -= prepaidUsed;

  return {
    memberDiscount,
    couponDiscount,
    prepaidUsed,
    prepaidRemaining: Math.max(0, (input.prepaid?.balanceWon ?? 0) - prepaidUsed),
    finalPayable: remaining,
  };
}

function aggregateSales(payload: unknown) {
  const input = payload as AggregateSalesPayload;
  const sales = input.sales ?? [];
  const refunds = input.refunds ?? [];
  const groupBy = input.groupBy ?? "HOUR";
  const buckets = new Map<string, { grossWon: number; refundedWon: number; count: number }>();

  for (const sale of sales) {
    const key = bucketKey(sale, groupBy);
    const bucket = buckets.get(key) ?? { grossWon: 0, refundedWon: 0, count: 0 };
    bucket.grossWon += sale.amountWon;
    bucket.count += 1;
    buckets.set(key, bucket);
  }

  for (const refund of refunds) {
    const sale = sales.find((item) => item.orderID === refund.refundsOrderID);
    if (!sale) continue;
    const key = bucketKey(sale, groupBy);
    const bucket = buckets.get(key) ?? { grossWon: 0, refundedWon: 0, count: 0 };
    bucket.refundedWon += refund.amountWon;
    buckets.set(key, bucket);
  }

  const resultBuckets = [...buckets.entries()].map(([key, value]) => ({
    key,
    grossWon: value.grossWon,
    refundedWon: value.refundedWon,
    netWon: value.grossWon - value.refundedWon,
    count: value.count,
  }));
  resultBuckets.sort((a, b) => (groupBy === "HOUR" ? a.key.localeCompare(b.key) : b.netWon - a.netWon));

  const grossWon = resultBuckets.reduce((sum, bucket) => sum + bucket.grossWon, 0);
  const refundedWon = resultBuckets.reduce((sum, bucket) => sum + bucket.refundedWon, 0);
  const netWon = grossWon - refundedWon;
  const orderCount = sales.length;

  return {
    grossWon,
    refundedWon,
    netWon,
    orderCount,
    avgTicketWon: orderCount > 0 ? Math.floor(netWon / orderCount) : 0,
    buckets: resultBuckets,
  };
}

function bucketKey(
  sale: { timeUnix: number; method: string; category: string },
  groupBy: "HOUR" | "METHOD" | "CATEGORY"
): string {
  if (groupBy === "METHOD") return sale.method;
  if (groupBy === "CATEGORY") return sale.category;
  return new Date(sale.timeUnix * 1000).toLocaleString("ko-KR", {
    hour: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  });
}

function success(id: string, result: unknown): BridgeResponse {
  return { id, ok: true, result };
}

function failure(id: string, code: string, message: string): BridgeResponse {
  return { id, ok: false, error: { code, message } };
}

function installMockOrderEvents(bridgeWindow: BridgeWindow): void {
  if (bridgeWindow.__miniplaceMockOrderTimer) return;

  bridgeWindow.__miniplaceMockOrderTimer = window.setInterval(() => {
    bridgeWindow.__miniplaceBridge?.__event?.("order.created", createMockOrder());
  }, 5000);
}

function createMockOrder() {
  const id = `MOCK-${Date.now().toString().slice(-6)}`;
  const qty = Math.floor(Math.random() * 3) + 1;
  const unitPrice = 4500;
  const subtotal = unitPrice * qty;
  const tax = Math.floor(subtotal - subtotal * 10000 / 11000);

  return {
    id,
    items: [
      {
        menuId: 1,
        name: "아메리카노",
        unitPrice,
        qty,
        lineTotal: subtotal,
      },
    ],
    subtotal,
    discountTotal: 0,
    tax,
    total: subtotal,
    status: "NEW",
    paymentMethod: "CARD",
    memberId: null,
    createdAt: new Date().toISOString(),
  };
}
