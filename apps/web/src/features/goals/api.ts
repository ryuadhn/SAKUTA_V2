import { apiFetch } from "@/lib/api/client";
import type { SavingGoal } from "@/lib/api/types";

export interface GoalCreateInput {
  name: string;
  target_amount: number;
  current_amount?: number;
  target_date?: string | null;
}

export interface GoalUpdateInput {
  name?: string;
  target_amount?: number;
  target_date?: string | null;
}

export function fetchGoals(): Promise<SavingGoal[]> {
  return apiFetch<SavingGoal[]>("/goals");
}

export function createGoal(body: GoalCreateInput): Promise<SavingGoal> {
  return apiFetch<SavingGoal>("/goals", { method: "POST", body: JSON.stringify(body) });
}

export function updateGoal(id: string, body: GoalUpdateInput): Promise<SavingGoal> {
  return apiFetch<SavingGoal>(`/goals/${id}`, { method: "PATCH", body: JSON.stringify(body) });
}

export function contributeGoal(id: string, amount: number): Promise<SavingGoal> {
  return apiFetch<SavingGoal>(`/goals/${id}/contribute`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}

export function deleteGoal(id: string): Promise<void> {
  return apiFetch<void>(`/goals/${id}`, { method: "DELETE" });
}
