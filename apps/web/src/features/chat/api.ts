import { apiFetch } from "@/lib/api/client";
import type { ChatParseResponse, Transaction, TransactionInput } from "@/lib/api/types";

export function parseChat(text: string): Promise<ChatParseResponse> {
  return apiFetch<ChatParseResponse>("/chat/parse", { method: "POST", body: { text } });
}

export function confirmChat(input: TransactionInput): Promise<Transaction> {
  return apiFetch<Transaction>("/chat/confirm", { method: "POST", body: input });
}
