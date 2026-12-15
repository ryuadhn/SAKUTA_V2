import type { TransactionInput } from "@/lib/api/types";

const QUEUE_KEY = "sakuta:offline-queue:v1";

export function loadOfflineQueue(): TransactionInput[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TransactionInput[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineTransaction(item: TransactionInput): TransactionInput[] {
  const current = loadOfflineQueue();
  const next = [...current.filter((entry) => entry.client_id !== item.client_id), item];
  saveQueue(next);
  return next;
}

export function removeOfflineTransaction(clientId: string): TransactionInput[] {
  const next = loadOfflineQueue().filter((entry) => entry.client_id !== clientId);
  saveQueue(next);
  return next;
}

function saveQueue(items: TransactionInput[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}
