"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { TransactionType } from "@/lib/api/types";

import {
  archiveCategory,
  createCategory,
  fetchCategories,
  updateCategory,
  type CategoryCreateInput,
  type CategoryUpdateInput,
} from "./api";

export function useCategories(kind?: TransactionType) {
  return useQuery({
    queryKey: ["categories", kind ?? "all"],
    queryFn: () => fetchCategories(kind),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CategoryCreateInput) => createCategory(body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CategoryUpdateInput }) =>
      updateCategory(id, body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useArchiveCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveCategory(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
