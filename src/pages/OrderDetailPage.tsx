import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { formatKRW } from "@/lib/format";
import type { Order } from "@/types/domain";

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  DONE: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  NEW: "신규",
  IN_PROGRESS: "진행중",
  DONE: "완료",
  CANCELLED: "취소",
};

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => apiFetch<Order>(`/orders/${id}`),
    enabled: !!id,
  });

  if (isLoading || !order) {
    return <div className="flex h-full items-center justify-center text-gray-400">주문 로딩 중...</div>;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-gray-50 p-6">
      <button onClick={() => navigate("/orders")} className="mb-4 text-sm text-blue-600 hover:underline">
        ← 주문 목록
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">{order.id}</h1>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[order.status]}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        <div className="mb-4 text-sm text-gray-500">
          {new Date(order.createdAt).toLocaleString("ko-KR")}
        </div>

        <table className="mb-4 w-full text-sm">
          <thead className="border-b text-xs text-gray-500">
            <tr>
              <th className="py-2 text-left">상품</th>
              <th className="py-2 text-right">단가</th>
              <th className="py-2 text-right">수량</th>
              <th className="py-2 text-right">금액</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={i} className="border-b">
                <td className="py-2">{item.name}</td>
                <td className="py-2 text-right text-gray-500">{formatKRW(item.unitPrice)}</td>
                <td className="py-2 text-right text-gray-500">{item.qty}</td>
                <td className="py-2 text-right font-medium">{formatKRW(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>소계</span><span>{formatKRW(order.subtotal)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-orange-500">
              <span>할인</span><span>-{formatKRW(order.discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-500">
            <span>부가세</span><span>{formatKRW(order.tax)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-bold text-blue-600">
            <span>합계</span><span>{formatKRW(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
