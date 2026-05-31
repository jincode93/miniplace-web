import { createHashRouter } from "react-router-dom";
import { PaymentPage } from "@/pages/PaymentPage";
import { SalesPage } from "@/pages/SalesPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { OrderDetailPage } from "@/pages/OrderDetailPage";
import { SettlementPage } from "@/pages/SettlementPage";

export const router = createHashRouter([
  { path: "/", element: <PaymentPage /> },
  { path: "/payment", element: <PaymentPage /> },
  { path: "/sales", element: <SalesPage /> },
  { path: "/orders", element: <OrdersPage /> },
  { path: "/orders/:id", element: <OrderDetailPage /> },
  { path: "/settlement", element: <SettlementPage /> },
  { path: "/settings", element: <Placeholder title="설정" /> },
]);

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex h-full items-center justify-center text-gray-400">
      {title} (준비 중)
    </div>
  );
}
