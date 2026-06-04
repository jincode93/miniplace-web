import type { MenuItem } from "@/types/domain";
import { formatKRW } from "@/lib/format";

interface Props {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}

const CATEGORY_STYLE: Record<string, { emoji: string; gradient: string }> = {
  커피: { emoji: "☕", gradient: "from-amber-200 to-amber-500/10" },
  음료: { emoji: "🥤", gradient: "from-blue-200 to-blue-500/10" },
  디저트: { emoji: "🍰", gradient: "from-red-200 to-red-500/10" },
};

export function MenuTile({ item, onAdd }: Props) {
  const style = CATEGORY_STYLE[item.category] ?? { emoji: "🍽️", gradient: "from-gray-200 to-gray-400/10" };

  return (
    <button
      onClick={() => onAdd(item)}
      className="flex w-[140px] h-[154px] flex-col justify-end rounded-[10px] border border-gray-200 bg-white p-2.5 shadow-sm transition hover:shadow-md hover:border-blue-600 active:scale-95"
    >
      <div className={`mb-2 flex h-[90px] w-full shrink-0 items-center justify-center rounded-md bg-gradient-to-br ${style.gradient} text-[28px]`}>
        {style.emoji}
      </div>
      <span className="w-full text-left text-[11px] font-semibold text-gray-900">{item.name}</span>
      <span className="mt-0.5 w-full text-left text-xs font-bold text-blue-600">{formatKRW(item.price)}</span>
    </button>
  );
}
