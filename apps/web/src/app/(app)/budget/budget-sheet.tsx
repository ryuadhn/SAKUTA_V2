"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { useSaveBudget } from "@/features/budgets/hooks";
import { ApiError } from "@/lib/api/client";
import type { BudgetItem } from "@/lib/api/types";
import { formatRupiah, parseAmountInput } from "@/lib/money";

interface BudgetFormSheetProps {
  open: boolean;
  onClose: () => void;
  month: string;
  item: BudgetItem | null;
  onDelete: () => Promise<void>;
}

export function BudgetFormSheet({ open, onClose, month, item, onDelete }: BudgetFormSheetProps) {
  const title = (item?.amount ?? 0) > 0 ? `Atur ${item?.category_name}` : `Budget ${item?.category_name}`;

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {open && item ? (
        <BudgetForm
          key={`${item.category_id}-${item.amount}`}
          month={month}
          item={item}
          onClose={onClose}
          onDelete={onDelete}
        />
      ) : null}
    </Sheet>
  );
}

function BudgetForm({
  month,
  item,
  onClose,
  onDelete,
}: {
  month: string;
  item: BudgetItem;
  onClose: () => void;
  onDelete: () => Promise<void>;
}) {
  const existing = item.amount > 0;
  const [amountText, setAmountText] = useState(existing ? String(item.amount) : "");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const save = useSaveBudget(month);
  const amount = parseAmountInput(amountText);

  async function onSave() {
    setError(null);
    setFields({});
    if (amount === null) {
      setFields({ amount: "Isi nominal lebih dari 0." });
      return;
    }

    try {
      await save.mutateAsync({ categoryId: item.category_id, amount });
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan. Coba lagi.");
    }
  }

  return (
    <div className="space-y-4 pb-2">
      {item.spent > 0 ? (
        <p className="rounded-control bg-paper-50 px-3 py-2 text-[13px] text-slate-500">
          Bulan ini sudah terpakai <span className="tabular">{formatRupiah(item.spent)}</span>.
        </p>
      ) : null}

      <Field
        label="Batas bulan ini"
        inputMode="numeric"
        prefix="Rp"
        placeholder="0"
        value={amountText}
        onChange={(event) => setAmountText(event.target.value)}
        error={fields.amount}
        hint="Isi 0 untuk menghapus budget."
      />

      {error ? (
        <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-[13px] text-danger-600">
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        <Button
          full
          loading={save.isPending}
          onClick={() => {
            if (amountText.trim() === "0") {
              void onDelete();
              return;
            }
            void onSave();
          }}
        >
          Simpan budget
        </Button>
        {existing ? (
          <Button variant="danger" full onClick={() => void onDelete()}>
            Hapus budget
          </Button>
        ) : null}
        <Button variant="ghost" full onClick={onClose}>
          Batal
        </Button>
      </div>
    </div>
  );
}
