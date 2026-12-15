"use client";

import { useQuery } from "@tanstack/react-query";

import type { TransactionType } from "@/lib/api/types";

import { fetchCategories } from "./api";

export function useCategories(kind?: TransactionType) {
  return useQuery({
    queryKey: ["categories", kind ?? "all"],
    queryFn: () => fetchCategories(kind),
    staleTime: 5 * 60 * 1000,
  });
}
