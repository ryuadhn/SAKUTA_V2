import { apiFetch } from "@/lib/api/client";
import type { BudgetList } from "@/lib/api/types";

export function fetchBudgets(month: string): Promise<BudgetList> {
  return apiFetch<BudgetList>(`/budgets?month=${month}`);
}

export function upsertBudget(categoryId: string, month: string, amount: number): Promise<void> {
  return apiFetch<void>(`/budgets/${categoryId}?month=${month}`, {
    method: "PUT",
    body: { amount },
  });
}

export function deleteBudget(categoryId: string, month: string): Promise<void> {
  return apiFetch<void>(`/budgets/${categoryId}?month=${month}`, { method: "DELETE" });
}
