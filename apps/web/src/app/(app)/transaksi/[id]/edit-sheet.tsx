"use client";

import { useState } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { TextArea } from "@/components/ui/textarea";
import { useCategories } from "@/features/categories/hooks";
import { useUpdateTransaction } from "@/features/transactions/hooks";
import { ApiError } from "@/lib/api/client";
import type { Transaction } from "@/lib/api/types";
import { formatRupiah, parseAmountInput } from "@/lib/money";
import { dayKey, timeOfDay } from "@/lib/period";

interface EditSheetProps {
  open: boolean;
  onClose: () => void;
  transaction: Transaction;
}

export function EditSheet({ open, onClose, transaction }: EditSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Edit transaksi">
      {open ? (
        <EditForm key={transaction.id} transaction={transaction} onClose={onClose} />
      ) : null}
    </Sheet>
  );
}

function EditForm({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const [amountText, setAmountText] = useState(String(transaction.amount));
  const [categoryId, setCategoryId] = useState<string | null>(transaction.category.id);
  const [note, setNote] = useState(transaction.note ?? "");
  const [date, setDate] = useState(dayKey(transaction.occurred_at));
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const categories = useCategories(transaction.type);
  const update = useUpdateTransaction(transaction.id);
  const amount = parseAmountInput(amountText);

  async function onSave() {
    setError(null);
    const nextFields: Record<string, string> = {};
    if (amount === null) nextFields.amount = "Isi nominal lebih dari 0.";
    if (!categoryId) nextFields.category_id = "Pilih kategori dulu.";
    if (Object.keys(nextFields).length > 0) {
      setFields(nextFields);
      return;
    }

    try {
      await update.mutateAsync({
        amount: amount as number,
        category_id: categoryId as string,
        note: note.trim() ? note.trim() : null,
        occurred_at: `${date}T${timeOfDay(transaction.occurred_at)}:00+07:00`,
      });
      onClose();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan. Coba lagi.");
    }
  }

  return (
    <div className="space-y-4 pb-2">
      <Field
        label="Nominal"
        inputMode="numeric"
        prefix="Rp"
        value={amountText}
        onChange={(event) => setAmountText(event.target.value)}
        error={fields.amount}
        hint={amount !== null ? formatRupiah(amount) : "Bisa tulis 35rb atau 35.000."}
      />

      <div className="space-y-2">
        <p className="text-[13px] font-medium text-slate-500">Kategori</p>
        <div className="grid grid-cols-2 gap-2">
          {categories.data?.map((category) => {
            const active = category.id === categoryId;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryId(category.id)}
                aria-pressed={active}
                className={[
                  "flex min-h-12 items-center gap-2 rounded-control border px-3 text-left text-[14px]",
                  active ? "border-ink-900 bg-paper-50 font-medium" : "border-sage-300 bg-paper-0",
                ].join(" ")}
              >
                <CategoryIcon name={category.icon} tile={26} size={14} />
                <span className="min-w-0 flex-1 truncate">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Field
        label="Tanggal"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
      />

      <TextArea
        label="Catatan (opsional)"
        maxLength={200}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />

      {error ? (
        <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-[13px] text-danger-600">
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        <Button full loading={update.isPending} onClick={onSave}>
          Simpan perubahan
        </Button>
        <Button variant="ghost" full onClick={onClose}>
          Batal
        </Button>
      </div>
    </div>
  );
}
