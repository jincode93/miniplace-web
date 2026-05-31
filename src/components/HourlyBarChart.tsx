import type { SalesBucket } from "@/types/domain";
import { formatKRW } from "@/lib/format";

interface Props {
  buckets: SalesBucket[];
}

export function HourlyBarChart({ buckets }: Props) {
  const maxNet = Math.max(...buckets.map((b) => b.netWon), 1);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">⏰ 시간대별 매출</h3>
      <svg viewBox="0 0 400 180" className="w-full" preserveAspectRatio="xMidYMid meet">
        {buckets.map((b, i) => {
          const h = (b.netWon / maxNet) * 140;
          const x = (i / buckets.length) * 380 + 10;
          const w = 380 / buckets.length - 4;
          return (
            <g key={b.key}>
              <rect
                x={x}
                y={150 - h}
                width={Math.max(w, 2)}
                height={h}
                rx={3}
                fill="url(#barGrad)"
              />
              <text x={x + w / 2} y={166} textAnchor="middle" fontSize="8" fill="#6b7280">
                {b.key}시
              </text>
              <title>{`${b.key}시: ${formatKRW(b.netWon)}`}</title>
            </g>
          );
        })}
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
