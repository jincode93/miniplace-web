import { useOrdersQuery } from "@/api/queries/useOrdersQuery";
import { formatKRW } from "@/lib/format";
import type { Order } from "@/types/domain";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const STATUS_LABELS: Record<string, string> = {
  NEW: "신규",
  IN_PROGRESS: "진행중",
  DONE: "완료",
  CANCELLED: "취소",
};

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  DONE: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const METHOD_LABELS: Record<string, string> = {
  CARD: "💳 카드",
  EASY_PAY: "⚡ 간편",
  QR: "📱 QR",
  CASH: "💵 현금",
};

export function OrdersPage() {
  const [filter, setFilter] = useState<string | undefined>(undefined);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const { data, isLoading } = useOrdersQuery(filter);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleCreatedOrder = useCallback((payload: unknown) => {
    if (!isOrder(payload)) return;

    setHighlightedOrderId(payload.id);
    queryClient.setQueryData<OrdersResponse>(["orders", "ALL"], (old) =>
      insertOrder(old, payload)
    );
    queryClient.setQueryData<OrdersResponse>(["orders", "NEW"], (old) =>
      insertOrder(old, payload)
    );
  }, [queryClient]);

  useEffect(() => {
    const events = new EventSource("/api/orders/stream");

    events.addEventListener("order.created", (event) => {
      handleCreatedOrder(JSON.parse(event.data));
    });

    return () => events.close();
  }, [handleCreatedOrder]);

  useEffect(() => {
    if (!highlightedOrderId) return;
    const timer = window.setTimeout(() => setHighlightedOrderId(null), 4000);
    return () => window.clearTimeout(timer);
  }, [highlightedOrderId]);

  const orders = data?.orders ?? [];
  const statusCounts: Record<string, number> = {};
  if (data) {
    for (const o of data.orders) {
      statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
    }
  }

  const filters = [
    { key: undefined, label: "전체" },
    { key: "NEW", label: `신규${statusCounts.NEW ? `(${statusCounts.NEW})` : ""}` },
    { key: "IN_PROGRESS", label: `진행중${statusCounts.IN_PROGRESS ? `(${statusCounts.IN_PROGRESS})` : ""}` },
    { key: "DONE", label: "완료" },
  ];

  if (isLoading) {
    return <div className="flex h-full items-center justify-center text-gray-400">주문 로딩 중...</div>;
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gray-50 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-base font-bold text-gray-900">📋 실시간 주문</h1>
        <div className="flex gap-2">
          {filters.map((f) => (
            <button
              key={f.key ?? "ALL"}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                filter === f.key
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-200 bg-white text-gray-600"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-[10px] border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-4 py-3">주문번호</th>
              <th className="px-4 py-3">시각</th>
              <th className="px-4 py-3">상품</th>
              <th className="px-4 py-3 text-right">합계</th>
              <th className="px-4 py-3">결제</th>
              <th className="px-4 py-3">상태</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                onClick={() => navigate(`/orders/${o.id}`)}
                className={`cursor-pointer border-b hover:bg-blue-50 ${
                  o.id === highlightedOrderId
                    ? "bg-yellow-100"
                    : o.status === "NEW"
                      ? "bg-yellow-50"
                      : ""
                }`}
              >
                <td className="px-4 py-3 font-medium">
                  {o.status === "NEW" && "⚡ "}{o.id}
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(o.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {o.items.map((i) => i.name).join(", ").slice(0, 30)}
                  {o.items.map((i) => i.name).join(", ").length > 30 ? "..." : ""}
                </td>
                <td className="px-4 py-3 text-right font-medium">{formatKRW(o.total)}</td>
                <td className="px-4 py-3 text-gray-500">{METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface OrdersResponse {
  orders: Order[];
  total: number;
  offset: number;
  limit: number;
}

function insertOrder(old: OrdersResponse | undefined, order: Order): OrdersResponse {
  if (!old) {
    return {
      orders: [order],
      total: 1,
      offset: 0,
      limit: 100,
    };
  }

  const withoutDuplicate = old.orders.filter((item) => item.id !== order.id);
  return {
    ...old,
    orders: [order, ...withoutDuplicate],
    total: Math.max(old.total, withoutDuplicate.length + 1),
  };
}

function isOrder(payload: unknown): payload is Order {
  if (!payload || typeof payload !== "object") return false;
  const order = payload as Partial<Order>;
  return (
    typeof order.id === "string" &&
    Array.isArray(order.items) &&
    typeof order.total === "number" &&
    typeof order.status === "string" &&
    typeof order.paymentMethod === "string" &&
    typeof order.createdAt === "string"
  );
}
