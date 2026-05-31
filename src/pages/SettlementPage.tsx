import { useSettlementQuery } from "@/api/queries/useSettlementQuery";
import { formatKRW } from "@/lib/format";

const METHOD_LABELS: Record<string, string> = {
  CARD: "💳 카드(신용)",
  EASY_PAY: "⚡ 간편결제",
  QR: "📱 QR",
  CASH: "💵 현금",
};

export function SettlementPage() {
  const { data, isLoading } = useSettlementQuery();

  if (isLoading || !data) {
    return <div className="flex h-full items-center justify-center text-gray-400">정산 데이터 로딩 중...</div>;
  }

  const grossTotal = data.rows.reduce((s, r) => s + r.grossWon, 0);
  const refundTotal = data.rows.reduce((s, r) => s + r.refundedWon, 0);

  const kpis = [
    { label: "총 매출", value: formatKRW(grossTotal), color: "text-gray-900" },
    { label: "총 환불", value: formatKRW(refundTotal), color: "text-red-500" },
    { label: "순 매출", value: formatKRW(data.totalNet), color: "text-gray-900" },
    { label: "예상 정산", value: formatKRW(data.totalPayout), color: "text-blue-600" },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-gray-50 p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-gray-900">🧾 정산 리포트</h1>
          <p className="mt-0.5 text-xs text-gray-500">2026-05-01 ~ 2026-05-29 · 강남점</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600">📅 기간 선택</button>
          <button className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600">💳 결제수단</button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[10px] border border-gray-200 bg-white px-4 py-3.5 shadow-sm">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">{kpi.label}</div>
            <div className={`mt-1.5 text-xl font-bold ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="rounded-[10px] border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-4 py-3">결제수단</th>
              <th className="px-4 py-3 text-right">건수</th>
              <th className="px-4 py-3 text-right">매출</th>
              <th className="px-4 py-3 text-right">환불</th>
              <th className="px-4 py-3 text-right">수수료</th>
              <th className="px-4 py-3 text-right">정산액</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.method} className="border-b">
                <td className="px-4 py-3 font-medium">{METHOD_LABELS[row.method] ?? row.method}</td>
                <td className="px-4 py-3 text-right text-gray-500">{row.count}건</td>
                <td className="px-4 py-3 text-right">{formatKRW(row.grossWon)}</td>
                <td className="px-4 py-3 text-right text-red-500">
                  {row.refundedWon > 0 ? `-${formatKRW(row.refundedWon)}` : "-"}
                </td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {formatKRW(row.feeWon)} ({(row.feeRateBp / 100).toFixed(1)}%)
                </td>
                <td className="px-4 py-3 text-right font-bold">{formatKRW(row.payoutWon)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t bg-gray-50 font-semibold">
            <tr>
              <td className="px-4 py-3">합계</td>
              <td className="px-4 py-3 text-right">{data.rows.reduce((s, r) => s + r.count, 0)}건</td>
              <td className="px-4 py-3 text-right">{formatKRW(grossTotal)}</td>
              <td className="px-4 py-3 text-right text-red-500">-{formatKRW(refundTotal)}</td>
              <td className="px-4 py-3 text-right">{formatKRW(data.totalFee)}</td>
              <td className="px-4 py-3 text-right text-blue-600">{formatKRW(data.totalPayout)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
