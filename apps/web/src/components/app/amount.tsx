"use client";

import { useHideBalances } from "@/lib/hide-balances";
import { formatRupiah } from "@/lib/money";

/** Nominal rupiah yang ikut tersembunyi saat pengguna menekan tombol mata. */
export function Amount({ value }: { value: number }) {
  const { hidden } = useHideBalances();
  return <>{hidden ? "Rp******" : formatRupiah(value)}</>;
}
