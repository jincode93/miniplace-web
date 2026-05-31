import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import type { Order } from "@/types/domain";

interface OrdersResponse {
  orders: Order[];
  total: number;
  offset: number;
  limit: number;
}

export function useOrdersQuery(status?: string) {
  const params = status ? `?status=${status}&limit=100` : "?limit=100";
  return useQuery({
    queryKey: ["orders", status ?? "ALL"],
    queryFn: () => apiFetch<OrdersResponse>(`/orders${params}`),
    refetchInterval: 10000,
  });
}
