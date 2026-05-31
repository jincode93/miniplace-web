import { useSalesQuery } from "@/api/queries/useSalesQuery";
import { HourlyBarChart } from "@/components/HourlyBarChart";
import { PaymentMethodDonut } from "@/components/PaymentMethodDonut";
import { formatKRW } from "@/lib/format";

export function SalesPage() {
  const { data: hourly } = useSalesQuery("HOUR");
  const { data: byMethod } = useSalesQuery("METHOD");

  const summary = hourly;

  if (!summary) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400">
        매출 데이터 로딩 중...
      </div>
    );
  }

  const kpis = [
    { label: "총 매출", value: formatKRW(summary.grossWon), trend: "▲ 12%", trendColor: "text-green-600" },
    { label: "주문 수", value: `${summary.orderCount}건`, trend: "▲ 8%", trendColor: "text-green-600" },
    { label: "객단가", value: formatKRW(summary.avgTicketWon), trend: "▲ 4%", trendColor: "text-green-600" },
    { label: "환불 합계", value: formatKRW(summary.refundedWon), trend: `${summary.orderCount > 0 ? "2건" : "0건"}`, trendColor: "text-red-500" },
  ];

  const periods = ["오늘", "7일", "30일"];

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-gray-50 p-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-base font-bold text-gray-900">📊 오늘의 매출</h1>
        <div className="flex gap-2">
          {periods.map((label, i) => (
            <button
              key={label}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                i === 0
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-200 bg-white text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[10px] border border-gray-200 bg-white px-4 py-3.5 shadow-sm"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">{kpi.label}</div>
            <div className="mt-1.5 text-xl font-bold text-gray-900">{kpi.value}</div>
            <div className={`mt-1 text-[11px] font-semibold ${kpi.trendColor}`}>{kpi.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1.2fr_1fr] gap-3.5">
        {hourly && <HourlyBarChart buckets={hourly.buckets} />}
        {byMethod && <PaymentMethodDonut buckets={byMethod.buckets} />}
      </div>
    </div>
  );
}
