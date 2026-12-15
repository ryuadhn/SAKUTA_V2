"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import {
  useCreateTransfer,
  useCreateWallet,
  useDeleteWallet,
  useUpdateWallet,
} from "@/features/wallets/hooks";
import { ApiError } from "@/lib/api/client";
import type { Wallet, WalletKind } from "@/lib/api/types";
import { parseAmountInput } from "@/lib/money";

const KINDS: { value: WalletKind; label: string }[] = [
  { value: "cash", label: "Tunai" },
  { value: "bank", label: "Bank" },
  { value: "ewallet", label: "E-Wallet" },
];

export function WalletFormSheet({
  open,
  editing,
  onClose,
}: {
  open: boolean;
  editing: Wallet | null;
  onClose: () => void;
}) {
  const createMut = useCreateWallet();
  const updateMut = useUpdateWallet();
  const deleteMut = useDeleteWallet();
  const [name, setName] = useState(editing?.name ?? "");
  const [kind, setKind] = useState<WalletKind>(editing?.kind ?? "bank");
  const [balanceText, setBalanceText] = useState(editing ? String(editing.balance) : "0");
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Nama dompet wajib diisi.");
      return;
    }
    const parsed = balanceText.trim() === "0" ? 0 : parseAmountInput(balanceText);
    if (!editing && parsed === null) {
      setError("Saldo awal tidak valid.");
      return;
    }
    setError(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, body: { name: trimmed, kind } });
      } else {
        await createMut.mutateAsync({ name: trimmed, kind, balance: parsed ?? 0 });
      }
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan dompet.");
    }
  }

  async function onDelete() {
    if (!editing) return;
    setError(null);
    try {
      await deleteMut.mutateAsync(editing.id);
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menghapus dompet.");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Ubah dompet" : "Tambah dompet"}>
      <div className="space-y-4 pb-2">
        <Field
          label="Nama dompet"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Misal: BCA, GoPay, Tunai"
          maxLength={40}
        />
        <div>
          <p className="mb-2 text-[11.5px] font-semibold text-slate-600">Jenis dompet</p>
          <div className="flex gap-2">
            {KINDS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setKind(opt.value)}
                className={`flex-1 rounded-[12px] border py-2 text-[12px] font-bold ${
                  kind === opt.value
                    ? "border-ink-900 bg-ink-900 text-lime-400"
                    : "border-line bg-paper-0 text-slate-600"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {!editing ? (
          <Field
            label="Saldo awal (Rp)"
            inputMode="numeric"
            value={balanceText}
            onChange={(e) => setBalanceText(e.target.value)}
            placeholder="0"
          />
        ) : null}
        {error ? <p className="text-[12px] text-danger-600">{error}</p> : null}
        <div className="flex gap-2">
          {editing ? (
            <Button variant="secondary" loading={deleteMut.isPending} onClick={onDelete}>
              Hapus
            </Button>
          ) : null}
          <Button full loading={createMut.isPending || updateMut.isPending} onClick={onSave}>
            Simpan
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

export function TransferSheet({
  open,
  wallets,
  onClose,
}: {
  open: boolean;
  wallets: Wallet[];
  onClose: () => void;
}) {
  const transferMut = useCreateTransfer();
  const [fromId, setFromId] = useState(wallets[0]?.id ?? "");
  const [toId, setToId] = useState(wallets[1]?.id ?? "");
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    const amount = parseAmountInput(amountText);
    if (!fromId || !toId || fromId === toId) {
      setError("Pilih dompet asal dan tujuan yang berbeda.");
      return;
    }
    if (!amount) {
      setError("Nominal transfer harus lebih dari 0.");
      return;
    }
    setError(null);
    try {
      await transferMut.mutateAsync({
        from_wallet_id: fromId,
        to_wallet_id: toId,
        amount,
        note: note.trim() || undefined,
      });
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Transfer gagal diproses.");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Transfer antar dompet">
      <div className="space-y-3.5 pb-2">
        <label className="block space-y-1.5">
          <span className="text-[11.5px] font-semibold text-slate-600">Dari dompet</span>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="h-11 w-full rounded-control border border-line bg-paper-0 px-3 text-[13px] font-medium text-ink-700"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-[11.5px] font-semibold text-slate-600">Ke dompet</span>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="h-11 w-full rounded-control border border-line bg-paper-0 px-3 text-[13px] font-medium text-ink-700"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </label>
        <Field
          label="Nominal (Rp)"
          inputMode="numeric"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
          placeholder="Misal: 100rb"
        />
        <Field
          label="Catatan (opsional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Misal: Top up e-wallet"
          maxLength={120}
        />
        {error ? <p className="text-[12px] text-danger-600">{error}</p> : null}
        <Button full loading={transferMut.isPending} onClick={onSubmit}>
          Kirim transfer
        </Button>
      </div>
    </Sheet>
  );
}
