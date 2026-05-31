import type { SalesBucket } from "@/types/domain";

interface Props {
  buckets: SalesBucket[];
}

const COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#22c55e", "#ef4444"];
const LABELS: Record<string, string> = {
  CARD: "💳 카드",
  EASY_PAY: "⚡ 간편결제",
  QR: "📱 QR",
  CASH: "💵 현금",
};

export function PaymentMethodDonut({ buckets }: Props) {
  const total = buckets.reduce((s, b) => s + b.netWon, 0) || 1;
  let cumulative = 0;

  const slices = buckets.map((b, i) => {
    const pct = b.netWon / total;
    const startAngle = cumulative * 360;
    cumulative += pct;
    const endAngle = cumulative * 360;
    return { ...b, pct, startAngle, endAngle, color: COLORS[i % COLORS.length] };
  });

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">💳 결제 수단 비율</h3>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0">
          {slices.map((s) => (
            <circle
              key={s.key}
              r="45"
              cx="60"
              cy="60"
              fill="none"
              stroke={s.color}
              strokeWidth="20"
              strokeDasharray={`${s.pct * 283} 283`}
              strokeDashoffset={-s.startAngle / 360 * 283}
              transform="rotate(-90 60 60)"
            >
              <title>{`${LABELS[s.key] ?? s.key}: ${(s.pct * 100).toFixed(0)}%`}</title>
            </circle>
          ))}
          <circle r="30" cx="60" cy="60" fill="white" />
        </svg>
        <div className="flex flex-col gap-1 text-xs">
          {slices.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-gray-600">{LABELS[s.key] ?? s.key}</span>
              <span className="ml-auto font-medium">{(s.pct * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
