"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { PageHeader } from "@/components/app/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/features/categories/hooks";
import { useCreateTransaction } from "@/features/transactions/hooks";
import { useWallets } from "@/features/wallets/hooks";
import { ApiError } from "@/lib/api/client";
import type { TransactionType } from "@/lib/api/types";
import { formatNumber, parseAmountInput } from "@/lib/money";
import { todayIso } from "@/lib/period";
import {
  loadQuickTemplates,
  saveQuickTemplate,
  type QuickTemplate,
} from "@/lib/quick-templates";
import { enqueueOfflineTransaction } from "@/lib/offline-queue";

const QUICK = [10_000, 50_000, 100_000] as const;
const QUICK_LABEL: Record<number, string> = {
  10_000: "10rb",
  50_000: "50rb",
  100_000: "100rb",
};

function nowTime(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

/** "27 Oktober 2026 · Hari ini" untuk baris Tanggal. */
function dateLabel(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
  return date === todayIso() ? `${formatted} · Hari ini` : formatted;
}

export function TransactionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") === "income" ? "income" : "expense";

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountText, setAmountText] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayIso());
  const [walletId, setWalletId] = useState<string>("");
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templates, setTemplates] = useState<QuickTemplate[]>(() => loadQuickTemplates());
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const dateInput = useRef<HTMLInputElement>(null);
  const [clientId] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `client-${Date.now()}`,
  );

  const categories = useCategories(type);
  const wallets = useWallets();
  const create = useCreateTransaction();

  const amount = useMemo(() => parseAmountInput(amountText), [amountText]);
  const activeCategory = categories.data?.find((category) => category.id === categoryId) ?? null;

  function switchType(next: TransactionType) {
    if (next === type) return;
    setType(next);
    setCategoryId(null);
  }

  function applyTemplate(tpl: QuickTemplate) {
    if (tpl.type !== type) {
      setType(tpl.type);
      setCategoryId(null);
    }
    setAmountText(String(tpl.amount));
    setNote(tpl.note);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFields({});

    const nextFields: Record<string, string> = {};
    if (amount === null) nextFields.amount = "Isi nominal lebih dari 0.";
    if (!categoryId) nextFields.category_id = "Pilih kategori dulu.";
    if (!date) nextFields.occurred_at = "Pilih tanggal.";
    if (Object.keys(nextFields).length > 0) {
      setFields(nextFields);
      setError("Ada isian yang belum lengkap.");
      return;
    }

    const payload = {
      client_id: clientId,
      type,
      amount: amount as number,
      category_id: categoryId as string,
      wallet_id: walletId || null,
      note: note.trim() ? note.trim() : null,
      occurred_at: `${date}T${nowTime()}:00+07:00`,
    };

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      enqueueOfflineTransaction(payload);
      window.dispatchEvent(new Event("sakuta:offline-queue"));
      router.replace("/riwayat");
      return;
    }

    try {
      const transaction = await create.mutateAsync(payload);
      if (saveAsTemplate && note.trim()) {
        setTemplates(
          saveQuickTemplate({
            label: note.trim().slice(0, 18),
            type,
            amount: amount as number,
            note: note.trim(),
          }),
        );
      }
      router.replace(`/transaksi/berhasil?id=${transaction.id}`);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFields(caught.fields);
      } else {
        enqueueOfflineTransaction(payload);
        window.dispatchEvent(new Event("sakuta:offline-queue"));
        router.replace("/riwayat");
      }
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="pb-4">
      <div className="px-5 pt-5">
        <PageHeader
          title="Tambah transaksi"
          subtitle={type === "expense" ? "Catat pengeluaran hari ini" : "Catat pemasukan hari ini"}
          back
        />
      </div>

      <div className="mt-3 px-5">
        <div
          role="group"
          aria-label="Jenis transaksi"
          className="flex h-10 rounded-[14px] bg-[#ebefea] p-1"
        >
          {(["expense", "income"] as const).map((value) => {
            const active = type === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => switchType(value)}
                aria-pressed={active}
                className={[
                  "flex-1 rounded-[11px] text-[13px] tracking-[-0.2px]",
                  active ? "bg-[#10211d] font-bold text-paper-0" : "font-semibold text-slate-600",
                ].join(" ")}
              >
                {value === "expense" ? "Pengeluaran" : "Pemasukan"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2.5 flex gap-2 overflow-x-auto px-5 pb-0.5 no-scrollbar" aria-label="Template cepat">
        {templates.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => applyTemplate(tpl)}
            className="shrink-0 rounded-full border border-line bg-paper-0 px-3 py-1 text-[11px] font-semibold text-ink-700 transition hover:bg-paper-100"
          >
            {tpl.label}
          </button>
        ))}
      </div>

      <div className="mx-5 mt-3 relative h-[158px] overflow-hidden rounded-[22px] bg-ink-900">
        <Image
          src="/figma/brand/flower-outer.svg"
          alt=""
          width={240}
          height={240}
          aria-hidden
          className="pointer-events-none absolute left-[215px] top-[-92px]"
        />
        <Image
          src="/figma/brand/flower-mid.svg"
          alt=""
          width={171}
          height={171}
          aria-hidden
          className="pointer-events-none absolute left-[250px] top-[-57px]"
        />
        <Image
          src="/figma/brand/flower-core.svg"
          alt=""
          width={44}
          height={44}
          aria-hidden
          className="pointer-events-none absolute left-[313px] top-[6px]"
        />

        <label htmlFor="nominal" className="absolute left-5 top-[18px] text-[9.5px] font-bold tracking-[1.2px] text-[#79bda6]">
          NOMINAL
        </label>
        <span aria-hidden className="absolute left-[18px] top-10 text-[16px] font-semibold text-[#8fd3b8]">
          Rp
        </span>
        <input
          id="nominal"
          name="amount"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={amountText}
          onChange={(event) => setAmountText(event.target.value)}
          aria-invalid={fields.amount ? true : undefined}
          aria-describedby={fields.amount ? "nominal-error" : undefined}
          className="tabular absolute left-[44px] top-[30px] w-[270px] bg-transparent text-[44px] font-extrabold leading-none tracking-[-1.8px] text-paper-0 outline-none placeholder:text-paper-0/40"
        />
        {fields.amount ? (
          <p id="nominal-error" role="alert" className="absolute left-5 top-[84px] text-[10px] text-[#ffb4ab]">
            {fields.amount}
          </p>
        ) : null}

        <div className="absolute left-5 top-[100px] h-px w-[310px] bg-[#1e4a3e]" />
        <div className="absolute left-5 top-[114px] flex h-7 w-[310px] items-center gap-2">
          {QUICK.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setAmountText(String(value))}
              className="flex h-7 items-center rounded-[9px] border border-[#26533f] bg-[#132f27] px-[7px] text-[11.5px] font-semibold text-[#c9e9dc]"
            >
              {QUICK_LABEL[value]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 px-5">
        <p className="text-[14px] font-bold tracking-[-0.3px] text-ink-700">Kategori</p>
        <span className="h-px flex-1" />
        <p className="text-[11.5px] font-bold text-green-600">
          {activeCategory ? activeCategory.name : "Belum dipilih"}
        </p>
      </div>

      <div className="mt-2 px-5">
        {categories.isPending ? (
          <div className="grid grid-cols-2 gap-[10px]">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-[58px] w-full rounded-[16px]" />
            ))}
          </div>
        ) : categories.isError ? (
          <p role="alert" className="rounded-[12px] bg-danger-50 px-3 py-2 text-[12px] text-danger-600">
            Kategori gagal dimuat.{" "}
            <button type="button" onClick={() => categories.refetch()} className="underline">
              Coba lagi
            </button>
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-[10px]">
            {categories.data?.map((category) => {
              const active = category.id === categoryId;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategoryId(category.id)}
                  aria-pressed={active}
                  className={[
                    "flex h-[58px] items-center gap-2 rounded-[16px] border bg-paper-0 pl-[14px] text-left",
                    active
                      ? "border-[#10211d]"
                      : fields.category_id
                        ? "border-danger-600"
                        : "border-transparent",
                  ].join(" ")}
                >
                  <CategoryIcon name={category.icon} tile={26} size={16} />
                  <span className="truncate text-[13px] font-bold tracking-[-0.3px] text-ink-700">
                    {category.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {fields.category_id ? (
          <p role="alert" className="mt-1 text-[12px] text-danger-600">
            {fields.category_id}
          </p>
        ) : null}
      </div>

      <div className="mx-5 mt-4 divide-y divide-[#eff3ef] rounded-[16px] border border-line bg-paper-0">
        <button
          type="button"
          onClick={() => dateInput.current?.showPicker?.() ?? dateInput.current?.focus()}
          className="flex h-[54px] w-full items-center gap-3 px-[17px] text-left"
        >
          <span className="w-[70px] shrink-0 text-[11.5px] font-semibold text-slate-600">Tanggal</span>
          <span className="flex-1 truncate text-[12.5px] font-semibold tracking-[-0.2px] text-ink-700">
            {dateLabel(date)}
          </span>
          <Image src="/figma/icon/chevron-right.svg" alt="" width={8} height={12} aria-hidden />
        </button>
        <input
          ref={dateInput}
          type="date"
          name="date"
          value={date}
          max={todayIso()}
          onChange={(event) => setDate(event.target.value)}
          aria-label="Tanggal transaksi"
          className="pointer-events-none absolute size-0 opacity-0"
          tabIndex={-1}
        />

        {(wallets.data ?? []).length > 0 ? (
          <div className="flex h-[54px] items-center gap-3 px-[17px]">
            <label htmlFor="dompet" className="w-[70px] shrink-0 text-[11.5px] font-semibold text-slate-600">
              Dompet
            </label>
            <select
              id="dompet"
              value={walletId}
              onChange={(event) => setWalletId(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[12.5px] font-semibold tracking-[-0.2px] text-ink-700 outline-none"
            >
              <option value="">Tunai (tanpa dompet)</option>
              {(wallets.data ?? []).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="flex h-[54px] items-center gap-3 px-[17px]">
          <label htmlFor="catatan" className="w-[70px] shrink-0 text-[11.5px] font-semibold text-slate-600">
            Catatan
          </label>
          <input
            id="catatan"
            name="note"
            maxLength={200}
            placeholder="Boleh dikosongkan"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[12.5px] font-semibold tracking-[-0.2px] text-ink-700 outline-none placeholder:font-semibold placeholder:text-[#64746c]"
          />
        </div>

        <label className="flex h-[44px] cursor-pointer items-center gap-2.5 px-[17px]">
          <input
            type="checkbox"
            checked={saveAsTemplate}
            onChange={(e) => setSaveAsTemplate(e.target.checked)}
            className="size-4 accent-ink-900"
          />
          <span className="text-[11.5px] font-medium text-slate-600">
            Simpan sebagai template cepat
          </span>
        </label>
      </div>

      <div className="mx-5 mt-[10px] flex min-h-11 items-center gap-[9px] rounded-[12px] bg-[#eaf0eb] px-3 py-2">
        <Image src="/figma/icon/info.svg" alt="" width={15} height={15} aria-hidden />
        <p className="flex-1 text-[11px] font-medium leading-normal text-[#516258]">
          Pilih nominal cepat atau ketik angka (maks. 9.999.999).
        </p>
      </div>

      {error ? (
        <p role="alert" className="mx-5 mt-3 rounded-[12px] bg-danger-50 px-3 py-2 text-[12px] text-danger-600">
          {error}
        </p>
      ) : null}

      <div className="px-5 pt-4">
        <button
          type="submit"
          disabled={create.isPending}
          aria-busy={create.isPending || undefined}
          className="flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[16px] bg-ink-900 text-[14.5px] font-bold tracking-[-0.3px] text-paper-0 disabled:opacity-70"
        >
          {create.isPending ? "Menyimpan…" : "Simpan transaksi"}
          {create.isPending ? null : (
            <Image src="/figma/icon/arrow-circle.svg" alt="" width={18} height={18} aria-hidden />
          )}
        </button>
        {amount !== null ? (
          <p className="tabular mt-2 text-center text-[11px] font-medium text-slate-600">
            Rp{formatNumber(amount)}
          </p>
        ) : null}
      </div>
    </form>
  );
}
