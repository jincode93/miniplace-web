import { send } from "@/bridge/core/transport";
import type { Order } from "@/types/domain";

export interface PaymentSummary {
  items: {
    name: string;
    qty: number;
    lineTotal: number;
  }[];
  subtotal: number;
  discountTotal: number;
  tax: number;
  total: number;
  defaultPaymentMethod: Order["paymentMethod"];
}

export interface PaymentRequestResult {
  approved: boolean;
  paymentMethod?: Order["paymentMethod"];
}

export interface PaymentReceipt {
  orderId: string;
  items: {
    name: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  subtotal: number;
  discountTotal: number;
  tax: number;
  total: number;
  paymentMethod: Order["paymentMethod"];
  createdAt: string;
}

export async function requestPayment(summary: PaymentSummary): Promise<PaymentRequestResult> {
  try {
    return await send<PaymentRequestResult>("payment.request", summary);
  } catch {
    return {
      approved: window.confirm(`총 ${formatKRW(summary.total)}을 결제할까요?`),
      paymentMethod: summary.defaultPaymentMethod,
    };
  }
}

export async function showPaymentReceipt(receipt: PaymentReceipt): Promise<void> {
  try {
    await send<{ ok: boolean }>("payment.showReceipt", receipt);
  } catch {
    window.alert(`결제가 완료되었습니다.\n주문번호: ${receipt.orderId}\n결제금액: ${formatKRW(receipt.total)}`);
  }
}

function formatKRW(value: number): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}
