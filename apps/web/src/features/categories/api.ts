import { apiFetch } from "@/lib/api/client";
import type { Category, TransactionType } from "@/lib/api/types";

export interface CategoryCreateInput {
  kind: TransactionType;
  name: string;
  icon: string;
  color: string;
}

export interface CategoryUpdateInput {
  name?: string;
  icon?: string;
  color?: string;
}

export function fetchCategories(kind?: TransactionType): Promise<Category[]> {
  const query = kind ? `?kind=${kind}` : "";
  return apiFetch<Category[]>(`/categories${query}`);
}

export function createCategory(body: CategoryCreateInput): Promise<Category> {
  return apiFetch<Category>("/categories", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateCategory(id: string, body: CategoryUpdateInput): Promise<Category> {
  return apiFetch<Category>(`/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function archiveCategory(id: string): Promise<void> {
  return apiFetch<void>(`/categories/${id}`, {
    method: "DELETE",
  });
}
