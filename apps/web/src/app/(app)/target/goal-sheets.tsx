"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import {
  useContributeGoal,
  useCreateGoal,
  useDeleteGoal,
  useUpdateGoal,
} from "@/features/goals/hooks";
import { ApiError } from "@/lib/api/client";
import type { SavingGoal } from "@/lib/api/types";
import { parseAmountInput } from "@/lib/money";

export function GoalFormSheet({
  open,
  editing,
  onClose,
}: {
  open: boolean;
  editing: SavingGoal | null;
  onClose: () => void;
}) {
  const createMut = useCreateGoal();
  const updateMut = useUpdateGoal();
  const deleteMut = useDeleteGoal();
  const [name, setName] = useState(editing?.name ?? "");
  const [targetText, setTargetText] = useState(editing ? String(editing.target_amount) : "");
  const [currentText, setCurrentText] = useState(editing ? String(editing.current_amount) : "0");
  const [targetDate, setTargetDate] = useState(editing?.target_date ?? "");
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    const trimmed = name.trim();
    const target = parseAmountInput(targetText);
    const current = currentText.trim() === "0" ? 0 : parseAmountInput(currentText);
    if (!trimmed) {
      setError("Nama target wajib diisi.");
      return;
    }
    if (!target) {
      setError("Nominal target harus lebih dari 0.");
      return;
    }
    if (!editing && current === null) {
      setError("Tabungan awal tidak valid.");
      return;
    }
    setError(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({
          id: editing.id,
          body: { name: trimmed, target_amount: target, target_date: targetDate || null },
        });
      } else {
        await createMut.mutateAsync({
          name: trimmed,
          target_amount: target,
          current_amount: current ?? 0,
          target_date: targetDate || null,
        });
      }
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan target.");
    }
  }

  async function onDelete() {
    if (!editing) return;
    setError(null);
    try {
      await deleteMut.mutateAsync(editing.id);
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menghapus target.");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Ubah target" : "Target tabungan baru"}>
      <div className="space-y-3.5 pb-2">
        <Field
          label="Nama target"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Misal: Dana Darurat, Laptop"
          maxLength={60}
        />
        <Field
          label="Target nominal (Rp)"
          inputMode="numeric"
          value={targetText}
          onChange={(e) => setTargetText(e.target.value)}
          placeholder="Misal: 5jt"
        />
        {!editing ? (
          <Field
            label="Sudah terkumpul (Rp)"
            inputMode="numeric"
            value={currentText}
            onChange={(e) => setCurrentText(e.target.value)}
            placeholder="0"
          />
        ) : null}
        <Field
          label="Tanggal target (opsional)"
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
        />
        {error ? <p className="text-[12px] text-danger-600">{error}</p> : null}
        <div className="flex gap-2 pt-1">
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

export function ContributeSheet({
  goal,
  onClose,
}: {
  goal: SavingGoal | null;
  onClose: () => void;
}) {
  const contributeMut = useContributeGoal();
  const [amountText, setAmountText] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    if (!goal) return;
    const amount = parseAmountInput(amountText);
    if (!amount) {
      setError("Nominal setoran harus lebih dari 0.");
      return;
    }
    setError(null);
    try {
      await contributeMut.mutateAsync({ id: goal.id, amount });
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menambah setoran.");
    }
  }

  return (
    <Sheet open={Boolean(goal)} onClose={onClose} title={goal ? `Setor ke ${goal.name}` : "Setor tabungan"}>
      <div className="space-y-4 pb-2">
        <Field
          label="Nominal setoran (Rp)"
          inputMode="numeric"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
          placeholder="Misal: 250rb"
        />
        {error ? <p className="text-[12px] text-danger-600">{error}</p> : null}
        <Button full loading={contributeMut.isPending} onClick={onSubmit}>
          Tambah tabungan
        </Button>
      </div>
    </Sheet>
  );
}
