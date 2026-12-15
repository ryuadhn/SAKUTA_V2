"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deleteBudget, fetchBudgets, upsertBudget } from "./api";

export function useBudgets(month: string) {
  return useQuery({
    queryKey: ["budgets", month],
    queryFn: () => fetchBudgets(month),
  });
}

export function useSaveBudget(month: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, amount }: { categoryId: string; amount: number }) =>
      upsertBudget(categoryId, month, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets", month] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}

export function useDeleteBudget(month: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) => deleteBudget(categoryId, month),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets", month] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}
