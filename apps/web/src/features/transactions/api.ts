import { apiFetch, withQuery } from "@/lib/api/client";
import type { Transaction, TransactionInput, TransactionPage, TransactionType } from "@/lib/api/types";

export interface TransactionFilters {
  from?: string;
  to?: string;
  type?: TransactionType;
  categoryId?: string;
  cursor?: string;
  limit?: number;
}

export function fetchTransactions(filters: TransactionFilters): Promise<TransactionPage> {
  return apiFetch<TransactionPage>(
    withQuery("/transactions", {
      from: filters.from,
      to: filters.to,
      type: filters.type,
      category_id: filters.categoryId,
      cursor: filters.cursor,
      limit: filters.limit ?? 20,
    }),
  );
}

export function fetchTransaction(id: string): Promise<Transaction> {
  return apiFetch<Transaction>(`/transactions/${id}`);
}

export function createTransaction(input: TransactionInput): Promise<Transaction> {
  return apiFetch<Transaction>("/transactions", { method: "POST", body: input });
}

export function updateTransaction(
  id: string,
  input: Partial<Omit<TransactionInput, "client_id">>,
): Promise<Transaction> {
  return apiFetch<Transaction>(`/transactions/${id}`, { method: "PATCH", body: input });
}

export function deleteTransaction(id: string): Promise<void> {
  return apiFetch<void>(`/transactions/${id}`, { method: "DELETE" });
}
