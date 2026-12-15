"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  contributeGoal,
  createGoal,
  deleteGoal,
  fetchGoals,
  updateGoal,
  type GoalCreateInput,
  type GoalUpdateInput,
} from "./api";

export function useGoals() {
  return useQuery({
    queryKey: ["saving-goals"],
    queryFn: fetchGoals,
  });
}

export function useCreateGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: GoalCreateInput) => createGoal(body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["saving-goals"] }),
  });
}

export function useUpdateGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: GoalUpdateInput }) => updateGoal(id, body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["saving-goals"] }),
  });
}

export function useContributeGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => contributeGoal(id, amount),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["saving-goals"] }),
  });
}

export function useDeleteGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGoal(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["saving-goals"] }),
  });
}
