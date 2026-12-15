"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { MonthSwitcher } from "@/components/app/month-switcher";
import { PageHeader } from "@/components/app/page-header";
import { TransactionRow } from "@/components/app/transaction-row";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/features/categories/hooks";
import { useSummary } from "@/features/reports/hooks";
import { useTransactionPages } from "@/features/transactions/hooks";
import { downloadTransactionsCsv } from "@/lib/export-csv";
import { addMonths, currentMonth, monthLabel } from "@/lib/period";

import type { TransactionType } from "@/lib/api/types";

type Filter = "all" | TransactionType;

const CHIPS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "income", label: "Masuk" },
  { value: "expense", label: "Keluar" },
];

export default function RiwayatPage() {
  const [month, setMonth] = useState(currentMonth());
  const [type, setType] = useState<Filter>("all");
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const categories = useCategories();
  const summary = useSummary(month);
  const pages = useTransactionPages({
    from: `${month}-01T00:00:00+07:00`,
    to: `${addMonths(month, 1)}-01T00:00:00+07:00`,
    type: type === "all" ? undefined : type,
    categoryId,
    limit: 20,
  });

  const items = useMemo(() => {
    const all = pages.data?.pages.flatMap((page) => page.items) ?? [];
    const query = search.trim().toLowerCase();
    if (!query) return all;
    return all.filter(
      (item) =>
        (item.note ?? "").toLowerCase().includes(query) ||
        item.category.name.toLowerCase().includes(query),
    );
  }, [pages.data, search]);

  return (
    <div className="pb-4">
      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <PageHeader
          large
          title="Riwayat transaksi"
          subtitle={`${monthLabel(month)} · ${categoryId ? "satu kategori" : "semua kategori"}`}
        />
        <MonthSwitcher month={month} onChange={setMonth} compact />
      </div>

      <div className="mx-5 mt-4 flex h-11 items-center gap-[10px] rounded-control bg-paper-0 pl-[15px] pr-[10px] shadow-card">
        <Image src="/figma/icon/search.svg" alt="" width={16} height={16} aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari transaksi"
          aria-label="Cari transaksi"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink-700 outline-none placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={() => downloadTransactionsCsv(items, `sakuta-riwayat-${month}.csv`)}
          disabled={items.length === 0}
          aria-label="Ekspor CSV"
          className="flex h-6 items-center rounded-[8px] bg-[#eef2ed] px-[10px] text-[11px] font-semibold text-ink-700 disabled:opacity-40"
        >
          CSV
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="flex h-6 items-center rounded-[8px] bg-[#eef2ed] px-[11px] text-[11px] font-semibold text-ink-700"
        >
          Filter
          {categoryId ? (
            <span className="ml-1 size-1.5 rounded-full bg-green-600" aria-hidden />
          ) : null}
        </button>
      </div>

      <div className="relative mx-5 mt-[10px] flex divide-x divide-[#eff3ee] rounded-[16px] bg-paper-0 py-[14px] shadow-card">
        <SummaryCell label="Pemasukan" value={summary.data?.income ?? 0} tone="text-green-600" dot="#d7ff52" />
        <SummaryCell
          label="Pengeluaran"
          value={summary.data?.expense ?? 0}
          tone="text-ink-700"
          dot="#176b5b"
        />
        <EyeToggle className="absolute right-1 top-1" />
      </div>

      <div className="mt-3 flex gap-[6px] px-5">
        {CHIPS.map((chip) => (
          <button
            key={chip.value}
            type="button"
            onClick={() => setType(chip.value)}
            aria-pressed={type === chip.value}
            className={[
              "h-[30px] rounded-full px-[15px] text-[12px] tracking-[-0.2px]",
              type === chip.value
                ? "bg-ink-900 font-bold text-paper-0"
                : "bg-paper-0 font-semibold text-ink-700 shadow-card",
            ].join(" ")}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <p className="mt-[18px] px-5 text-[12px] font-bold tracking-[-0.2px] text-ink-700">
        Transaksi terbaru
      </p>

      <div className="mt-[10px] px-5">
        {pages.isPending ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-[60px] w-full" />
            ))}
          </div>
        ) : pages.isError ? (
          <Empty
            title="Riwayat gagal dimuat"
            description="Coba muat ulang sebentar lagi."
            action={
              <Button variant="secondary" size="sm" onClick={() => pages.refetch()}>
                Coba lagi
              </Button>
            }
          />
        ) : items.length === 0 ? (
          <Empty
            title={search ? "Tidak ada yang cocok" : "Belum ada transaksi"}
            description={
              search
                ? "Coba kata kunci lain atau hapus filter."
                : "Catatan yang kamu buat akan muncul di sini."
            }
          />
        ) : (
          <>
            <div className="divide-y divide-[#eff3ee] overflow-hidden rounded-[16px] bg-paper-0 shadow-card">
              {items.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </div>

            {pages.hasNextPage ? (
              <Button
                variant="secondary"
                full
                loading={pages.isFetchingNextPage}
                onClick={() => pages.fetchNextPage()}
                className="mt-3"
              >
                Muat lebih banyak
              </Button>
            ) : null}
          </>
        )}
      </div>

      <div className="px-5 pt-4">
        <Link
          href="/transaksi/baru"
          className="flex h-[46px] items-center justify-center gap-2 rounded-control bg-paper-0 text-[13px] font-bold tracking-[-0.25px] text-ink-700 shadow-card"
        >
          <span className="flex size-[22px] items-center justify-center rounded-full bg-ink-900">
            <Image src="/figma/nav/plus.svg" alt="" width={12} height={12} aria-hidden />
          </span>
          Tambah transaksi
        </Link>
      </div>

      <Sheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Filter kategori">
        <div className="space-y-2 pb-2">
          <button
            type="button"
            onClick={() => {
              setCategoryId(undefined);
              setFilterOpen(false);
            }}
            className="flex min-h-12 w-full items-center rounded-control px-3 text-left text-[14px] hover:bg-paper-50"
          >
            Semua kategori
          </button>
          {categories.data?.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => {
                setCategoryId(category.id);
                setFilterOpen(false);
              }}
              className={[
                "flex min-h-12 w-full items-center gap-3 rounded-control px-3 text-left text-[14px]",
                category.id === categoryId ? "bg-paper-50 font-bold" : "hover:bg-paper-50",
              ].join(" ")}
            >
              <CategoryIcon name={category.icon} tile={28} size={14} />
              {category.name}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

interface SummaryCellProps {
  label: string;
  value: number;
  dot: string;
  tone: string;
}

function SummaryCell({ label, value, dot, tone }: SummaryCellProps) {
  return (
    <div className="flex-1 pl-[19px]">
      <div className="flex items-center gap-[5px]">
        <span aria-hidden className="size-1 rounded-[2px]" style={{ backgroundColor: dot }} />
        <span className="text-[11px] font-semibold text-[#64746c]">{label}</span>
      </div>
      <p className={["tabular mt-1 text-[15px] font-bold tracking-[-0.3px]", tone].join(" ")}>
        <Amount value={value} />
      </p>
    </div>
  );
}
