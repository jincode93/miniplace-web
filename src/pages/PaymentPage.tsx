import { useMenuQuery } from "@/api/queries/useMenuQuery";
import { MenuGrid } from "@/components/MenuGrid";
import { CartPanel } from "@/components/CartPanel";
import { useCartStore } from "@/store/cartStore";

export function PaymentPage() {
  const { data: menu, isLoading, error } = useMenuQuery();
  const addItem = useCartStore((s) => s.addItem);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <span className="text-gray-400">메뉴 로딩 중...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <span className="text-red-500">메뉴를 불러올 수 없습니다</span>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden p-4">
      <div className="flex h-full gap-4">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm">
          <MenuGrid items={menu ?? []} onAdd={addItem} />
        </div>
        <div className="flex w-[320px] shrink-0 flex-col overflow-hidden rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm">
          <CartPanel />
        </div>
      </div>
    </div>
  );
}
