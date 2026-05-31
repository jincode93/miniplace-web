import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import type { SalesSummary } from "@/types/domain";

export function useSalesQuery(groupBy: string = "HOUR") {
  return useQuery({
    queryKey: ["sales", groupBy],
    queryFn: () => apiFetch<SalesSummary>(`/sales/summary?groupBy=${groupBy}`),
    refetchInterval: 30000,
  });
}
