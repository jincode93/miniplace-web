import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { buildCreateOrderRequest, createOrder } from "@/api/orders";
import { requestPayment, showPaymentReceipt } from "@/bridge/namespaces/payment";
import { useCartStore } from "@/store/cartStore";
import { useReceiptCalculation } from "@/hooks/useReceiptCalculation";
import { formatKRW } from "@/lib/format";

type SubmitPhase = "idle" | "requesting" | "submitting";

export function CartPanel() {
  const queryClient = useQueryClient();
  const entries = useCartStore((s) => s.entries);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const { receipt, useBridge } = useReceiptCalculation();
  const [submitPhase, setSubmitPhase] = useState<SubmitPhase>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isSubmitting = submitPhase !== "idle";
  const canSubmit = entries.length > 0 && receipt !== null && !isSubmitting;

  async function handleSubmit() {
    if (!receipt || isSubmitting) return;

    setSubmitPhase("requesting");
    setSubmitError(null);

    try {
      const payment = await requestPayment({
        items: entries.map((entry) => ({
          name: entry.item.name,
          qty: entry.qty,
          lineTotal: entry.item.price * entry.qty,
        })),
        subtotal: receipt.subtotal,
        discountTotal: receipt.discountTotal,
        tax: receipt.tax,
        total: receipt.total,
        defaultPaymentMethod: "CARD",
      });

      if (!payment.approved) {
        return;
      }

      const paymentMethod = payment.paymentMethod ?? "CARD";
      setSubmitPhase("submitting");
      const order = await createOrder(buildCreateOrderRequest(entries, receipt, paymentMethod));
      clear();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["settlement"] }),
      ]);
      await showPaymentReceipt({
        orderId: order.id,
        items: order.items,
        subtotal: order.subtotal,
        discountTotal: order.discountTotal,
        tax: order.tax,
        total: order.total,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
      });
    } catch {
      setSubmitError("결제 처리에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitPhase("idle");
    }
  }

  const submitLabel =
    submitPhase === "requesting" ? "결제창 여는 중..." : submitPhase === "submitting" ? "결제 처리 중..." : "💳 결제하기";

  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-gray-900">🛒 장바구니</h4>
        {entries.length > 0 && (
          <button onClick={clear} className="text-xs text-red-500">
            전체삭제
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <p className="mt-8 text-center text-xs text-gray-400">
            메뉴를 선택해주세요
          </p>
        ) : (
          <div className="space-y-2">
            {entries.map((e) => (
              <div key={e.item.id} className="flex items-center justify-between text-xs">
                <span className="text-gray-700">
                  {e.item.name} <span className="text-gray-400">×{e.qty}</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatKRW(e.item.price * e.qty)}</span>
                  <button
                    onClick={() => removeItem(e.item.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {receipt && (
        <div className="space-y-1.5">
          <div className="h-px bg-gray-200" />
          <div className="flex justify-between text-xs text-gray-600">
            <span>소계</span>
            <span>{formatKRW(receipt.subtotal)}</span>
          </div>
          {receipt.discountTotal > 0 && (
            <div className="flex justify-between text-xs font-semibold text-orange-600">
              <span>멤버십 할인 (-10%)</span>
              <span>-{formatKRW(receipt.discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-xs text-gray-600">
            <span>부가세 (10%)</span>
            <span>{formatKRW(receipt.tax)}</span>
          </div>
          <div className="h-px bg-gray-200" />
          <div className="flex justify-between text-[15px] font-bold text-gray-900">
            <span>합계</span>
            <span className="text-blue-600">{formatKRW(receipt.total)}</span>
          </div>
          {!useBridge && (
            <p className="text-[10px] text-amber-500">* JS fallback (Bridge 미연결)</p>
          )}
        </div>
      )}

      {submitError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
          {submitError}
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="rounded-md bg-blue-600 py-3 text-[13px] font-semibold tracking-tight text-white disabled:bg-gray-300"
      >
        {submitLabel}
      </button>
    </div>
  );
}
