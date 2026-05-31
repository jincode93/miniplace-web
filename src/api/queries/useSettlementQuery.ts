import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import type { Settlement } from "@/types/domain";

export function useSettlementQuery() {
  return useQuery({
    queryKey: ["settlement"],
    queryFn: () => apiFetch<Settlement>("/settlement"),
    refetchInterval: 60000,
  });
}
