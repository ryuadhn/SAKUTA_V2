"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { TransactionInput } from "@/lib/api/types";

import {
  createTransaction,
  deleteTransaction,
  fetchTransaction,
  fetchTransactions,
  updateTransaction,
  type TransactionFilters,
} from "./api";

const AFFECTED_KEYS = [["transactions"], ["transaction"], ["summary"], ["monthly"], ["analysis"], ["budgets"]];

function useInvalidateMoney() {
  const queryClient = useQueryClient();
  return () =>
    AFFECTED_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: ["transactions", filters],
    queryFn: () => fetchTransactions(filters),
  });
}

export function useTransactionPages(filters: Omit<TransactionFilters, "cursor">) {
  return useInfiniteQuery({
    queryKey: ["transactions", "pages", filters],
    queryFn: ({ pageParam }) => fetchTransactions({ ...filters, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: ["transaction", id],
    queryFn: () => fetchTransaction(id),
    enabled: Boolean(id),
  });
}

export function useCreateTransaction() {
  const invalidate = useInvalidateMoney();
  return useMutation({
    mutationFn: (input: TransactionInput) => createTransaction(input),
    onSuccess: invalidate,
  });
}

export function useUpdateTransaction(id: string) {
  const invalidate = useInvalidateMoney();
  return useMutation({
    mutationFn: (input: Partial<Omit<TransactionInput, "client_id">>) => updateTransaction(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteTransaction(id: string) {
  const invalidate = useInvalidateMoney();
  return useMutation({
    mutationFn: () => deleteTransaction(id),
    onSuccess: invalidate,
  });
}
