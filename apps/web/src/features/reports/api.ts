import { apiFetch } from "@/lib/api/client";
import type { Analysis, Monthly, Summary } from "@/lib/api/types";

export function fetchSummary(month: string): Promise<Summary> {
  return apiFetch<Summary>(`/reports/summary?month=${month}`);
}

export function fetchMonthly(month: string): Promise<Monthly> {
  return apiFetch<Monthly>(`/reports/monthly?month=${month}`);
}

export function fetchAnalysis(months: number): Promise<Analysis> {
  return apiFetch<Analysis>(`/reports/analysis?months=${months}`);
}
