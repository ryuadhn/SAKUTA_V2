"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Preferensi sembunyikan nominal, dipakai bersama semua kartu.
 * Disimpan di localStorage supaya tidak berubah tiap pindah halaman.
 */
const KEY = "sakuta:hide-balances";
const listeners = new Set<() => void>();

function read(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem(KEY) === "1";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useHideBalances() {
  const hidden = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    const next = !read();
    window.localStorage.setItem(KEY, next ? "1" : "0");
    for (const listener of listeners) listener();
  }, []);

  return { hidden, toggle };
}
