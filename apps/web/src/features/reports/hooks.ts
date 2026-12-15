"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchAnalysis, fetchMonthly, fetchSummary } from "./api";

export function useSummary(month: string) {
  return useQuery({
    queryKey: ["summary", month],
    queryFn: () => fetchSummary(month),
  });
}

export function useMonthly(month: string) {
  return useQuery({
    queryKey: ["monthly", month],
    queryFn: () => fetchMonthly(month),
  });
}

export function useAnalysis(months: number) {
  return useQuery({
    queryKey: ["analysis", months],
    queryFn: () => fetchAnalysis(months),
  });
}
