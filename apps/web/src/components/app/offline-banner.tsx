"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { createTransaction } from "@/features/transactions/api";
import { loadOfflineQueue, removeOfflineTransaction } from "@/lib/offline-queue";

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function subscribeQueue(callback: () => void) {
  window.addEventListener("sakuta:offline-queue", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("sakuta:offline-queue", callback);
    window.removeEventListener("storage", callback);
  };
}

export function OfflineBanner() {
  const client = useQueryClient();
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const pendingCount = useSyncExternalStore(
    subscribeQueue,
    () => loadOfflineQueue().length,
    () => 0,
  );
  const [syncing, setSyncing] = useState(false);

  const flushQueue = useCallback(async () => {
    const queue = loadOfflineQueue();
    if (queue.length === 0 || !navigator.onLine) return;

    setSyncing(true);
    for (const item of queue) {
      try {
        await createTransaction(item);
        removeOfflineTransaction(item.client_id);
        window.dispatchEvent(new Event("sakuta:offline-queue"));
      } catch {
        break;
      }
    }
    setSyncing(false);
    void client.invalidateQueries({ queryKey: ["transactions"] });
    void client.invalidateQueries({ queryKey: ["reports"] });
    void client.invalidateQueries({ queryKey: ["wallets"] });
  }, [client]);

  useEffect(() => {
    if (!online || pendingCount === 0) return;
    const timer = window.setTimeout(() => void flushQueue(), 0);
    return () => window.clearTimeout(timer);
  }, [online, pendingCount, flushQueue]);

  if (online && pendingCount === 0) return null;

  return (
    <div
      role="status"
      className="mx-auto flex max-w-[390px] items-center justify-between bg-ink-900 px-4 py-2 text-[11.5px] font-semibold text-paper-0"
    >
      <span>
        {!online
          ? "Mode offline — transaksi baru akan disimpan di antrean."
          : syncing
            ? `Menyinkronkan ${pendingCount} transaksi...`
            : `${pendingCount} transaksi menunggu sinkron.`}
      </span>
      {online && pendingCount > 0 && !syncing ? (
        <button
          type="button"
          onClick={() => void flushQueue()}
          className="rounded-[8px] bg-lime-400 px-2.5 py-0.5 text-[11px] font-bold text-ink-900"
        >
          Sinkronkan
        </button>
      ) : null}
    </div>
  );
}
