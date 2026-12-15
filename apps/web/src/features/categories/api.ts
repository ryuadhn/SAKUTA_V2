import { apiFetch } from "@/lib/api/client";
import type { Category, TransactionType } from "@/lib/api/types";

export function fetchCategories(kind?: TransactionType): Promise<Category[]> {
  const query = kind ? `?kind=${kind}` : "";
  return apiFetch<Category[]>(`/categories${query}`);
}
