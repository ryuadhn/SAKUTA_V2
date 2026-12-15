"use client";

import { useMemo, useState } from "react";

import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransfers, useWallets } from "@/features/wallets/hooks";
import type { Wallet, WalletKind } from "@/lib/api/types";
import { formatDate } from "@/lib/period";

import { TransferSheet, WalletFormSheet } from "./wallet-sheets";

const KIND_LABEL: Record<WalletKind, string> = {
  cash: "Tunai",
  bank: "Rekening Bank",
  ewallet: "E-Wallet",
};

export default function DompetPage() {
  const wallets = useWallets();
  const transfers = useTransfers();
  const [formOpen, setFormOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [editing, setEditing] = useState<Wallet | null>(null);

  const list = useMemo(() => wallets.data ?? [], [wallets.data]);
  const totalBalance = useMemo(() => list.reduce((sum, w) => sum + w.balance, 0), [list]);
  const walletNames = useMemo(() => new Map(list.map((w) => [w.id, w.name])), [list]);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <div className="pb-6">
      <div className="px-5 pt-5">
        <PageHeader title="Dompet & transfer" subtitle="Tunai, bank, dan e-wallet" back />
      </div>

      <section className="relative mx-5 mt-4 overflow-hidden rounded-[22px] bg-ink-900 p-5 text-paper-0 shadow-saldo">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium text-sage-300">Total semua dompet</p>
          <EyeToggle />
        </div>
        <p className="tabular mt-1.5 text-[28px] font-extrabold tracking-[-1px] text-lime-400">
          <Amount value={totalBalance} />
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={openNew}
            className="flex-1 rounded-[12px] bg-lime-400 py-2.5 text-[12px] font-bold text-ink-900"
          >
            + Tambah dompet
          </button>
          <button
            type="button"
            disabled={list.length < 2}
            onClick={() => setTransferOpen(true)}
            className="flex-1 rounded-[12px] bg-[#173e33] py-2.5 text-[12px] font-bold text-paper-0 disabled:opacity-40"
          >
            Transfer saldo
          </button>
        </div>
      </section>

      <div className="px-5 pt-5">
        <p className="mb-2.5 text-[13px] font-bold tracking-[-0.2px] text-ink-700">Daftar dompet</p>
        {wallets.isPending ? (
          <div className="space-y-2.5">
            <Skeleton className="h-16 w-full rounded-[16px]" />
            <Skeleton className="h-16 w-full rounded-[16px]" />
          </div>
        ) : wallets.isError ? (
          <Empty
            title="Dompet gagal dimuat"
            description="Periksa koneksi lalu coba lagi."
            action={<Button variant="secondary" size="sm" onClick={() => wallets.refetch()}>Coba lagi</Button>}
          />
        ) : list.length === 0 ? (
          <Empty
            title="Belum ada dompet"
            description="Tambahkan dompet tunai, rekening bank, atau e-wallet pertamamu."
            action={<Button size="sm" onClick={openNew}>Tambah dompet</Button>}
          />
        ) : (
          <div className="divide-y divide-[#eff3ee] overflow-hidden rounded-[18px] border border-line bg-paper-0">
            {list.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setEditing(w);
                  setFormOpen(true);
                }}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-paper-50"
              >
                <div>
                  <p className="text-[14px] font-bold tracking-[-0.2px] text-ink-700">{w.name}</p>
                  <p className="text-[11px] text-slate-500">{KIND_LABEL[w.kind]}</p>
                </div>
                <p className="tabular text-[14px] font-extrabold tracking-[-0.3px] text-ink-700">
                  <Amount value={w.balance} />
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {(transfers.data ?? []).length > 0 ? (
        <div className="px-5 pt-5">
          <p className="mb-2.5 text-[13px] font-bold tracking-[-0.2px] text-ink-700">Riwayat transfer</p>
          <div className="divide-y divide-[#eff3ee] overflow-hidden rounded-[18px] border border-line bg-paper-0">
            {(transfers.data ?? []).map((t) => (
              <div key={t.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink-700">
                    {walletNames.get(t.from_wallet_id) ?? "Dompet"} → {walletNames.get(t.to_wallet_id) ?? "Dompet"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {formatDate(t.occurred_at)}{t.note ? ` · ${t.note}` : ""}
                  </p>
                </div>
                <p className="tabular shrink-0 text-[13px] font-bold text-green-600">
                  <Amount value={t.amount} />
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <WalletFormSheet
        key={formOpen ? `wallet-${editing?.id ?? "new"}` : "wallet-closed"}
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
      />
      <TransferSheet
        key={transferOpen ? "transfer-open" : "transfer-closed"}
        open={transferOpen}
        wallets={list}
        onClose={() => setTransferOpen(false)}
      />
    </div>
  );
}
