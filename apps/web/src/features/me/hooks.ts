"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Prefs } from "@/lib/api/types";

import { changePassword, fetchProfile, updateName, updatePrefs } from "./api";

export function useProfile() {
  return useQuery({
    queryKey: ["me"],
    queryFn: fetchProfile,
  });
}

export function useUpdateName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (displayName: string) => updateName(displayName),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useUpdatePrefs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Prefs>) => updatePrefs(patch),
    onSuccess: (prefs) => queryClient.setQueryData(["me"], (current: unknown) =>
      current && typeof current === "object" ? { ...current, prefs } : current,
    ),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      changePassword(current, next),
  });
}
