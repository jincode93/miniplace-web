import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import type { MenuItem } from "@/types/domain";

export function useMenuQuery() {
  return useQuery({
    queryKey: ["menu"],
    queryFn: () => apiFetch<MenuItem[]>("/menu"),
  });
}
