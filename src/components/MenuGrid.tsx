import type { MenuItem } from "@/types/domain";
import { MenuTile } from "@/components/MenuTile";
import { useState } from "react";

interface Props {
  items: MenuItem[];
  onAdd: (item: MenuItem) => void;
}

const CATEGORY_EMOJI: Record<string, string> = {
  커피: "☕",
  음료: "🥤",
  디저트: "🍰",
};

export function MenuGrid({ items, onAdd }: Props) {
  const categories = [...new Set(items.map((i) => i.category))];
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = selected ? items.filter((i) => i.category === selected) : items;

  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <h4 className="text-sm font-bold text-gray-900">메뉴 선택</h4>
      <div className="flex gap-1.5">
        <button
          onClick={() => setSelected(null)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
            selected === null
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-gray-200 bg-white text-gray-600"
          }`}
        >
          전체
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              selected === cat
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-200 bg-white text-gray-600"
            }`}
          >
            {CATEGORY_EMOJI[cat] ?? ""} {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        <div className="grid grid-cols-[repeat(auto-fill,140px)] justify-evenly gap-y-2.5">
          {filtered.map((item) => (
            <MenuTile key={item.id} item={item} onAdd={onAdd} />
          ))}
        </div>
      </div>
    </div>
  );
}
