import { apiFetch } from "@/api/client";
import type { CartEntry, Order, OrderItem, Receipt } from "@/types/domain";

export interface CreateOrderRequest {
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  tax: number;
  total: number;
  paymentMethod: Order["paymentMethod"];
  memberId: string | null;
}

export function createOrder(payload: CreateOrderRequest): Promise<Order> {
  return apiFetch<Order>("/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function buildCreateOrderRequest(
  entries: CartEntry[],
  receipt: Receipt,
  paymentMethod: Order["paymentMethod"] = "CARD"
): CreateOrderRequest {
  return {
    items: entries.map((entry) => ({
      menuId: entry.item.id,
      name: entry.item.name,
      unitPrice: entry.item.price,
      qty: entry.qty,
      lineTotal: entry.item.price * entry.qty,
    })),
    subtotal: receipt.subtotal,
    discountTotal: receipt.discountTotal,
    tax: receipt.tax,
    total: receipt.total,
    paymentMethod,
    memberId: null,
  };
}
