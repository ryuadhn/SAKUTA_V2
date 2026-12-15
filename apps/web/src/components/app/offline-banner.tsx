"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

import { createTransaction } from "@/features/transactions/api";
import { loadOfflineQueue, removeOfflineTransaction } from "@/lib/offline-queue";

export function OfflineBanner() {
  const client = useQueryClient();
  const [online, setOnline] = useState(
    () => (typeof navigator === "undefined" ? true : navigator.onLine),
  );
  const [pendingCount, setPendingCount] = useState(() => loadOfflineQueue().length);
  const [syncing, setSyncing] = useState(false);

  const flushQueue = useCallback(async () => {
    const queue = loadOfflineQueue();
    setPendingCount(queue.length);
    if (queue.length === 0 || (typeof navigator !== "undefined" && !navigator.onLine)) return;

    setSyncing(true);
    for (const item of queue) {
      try {
        await createTransaction(item);
        const remaining = removeOfflineTransaction(item.client_id);
        setPendingCount(remaining.length);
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
    const onOnline = () => {
      setOnline(true);
      void flushQueue();
    };
    const onOffline = () => setOnline(false);
    const onQueueChanged = () => setPendingCount(loadOfflineQueue().length);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("sakuta:offline-queue", onQueueChanged);

    const timer =
      navigator.onLine && loadOfflineQueue().length > 0
        ? window.setTimeout(() => void flushQueue(), 0)
        : undefined;
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("sakuta:offline-queue", onQueueChanged);
    };
  }, [flushQueue]);

  if (online && pendingCount === 0) return null;

  return (
    <div
      role="status"
      className="mx-auto flex max-w-[430px] items-center justify-between bg-ink-900 px-4 py-2 text-[11.5px] font-semibold text-paper-0"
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
