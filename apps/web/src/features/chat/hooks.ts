"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { TransactionInput } from "@/lib/api/types";

import { confirmChat, parseChat } from "./api";

const AFFECTED_KEYS = [
  ["transactions"],
  ["transaction"],
  ["summary"],
  ["monthly"],
  ["analysis"],
  ["budgets"],
];

export function useParseChat() {
  return useMutation({ mutationFn: (text: string) => parseChat(text) });
}

export function useConfirmChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TransactionInput) => confirmChat(input),
    onSuccess: () =>
      AFFECTED_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey })),
  });
}
