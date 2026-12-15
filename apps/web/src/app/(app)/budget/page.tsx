"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Amount } from "@/components/app/amount";
import { CategoryIcon } from "@/components/app/category-icon";
import { EyeToggle } from "@/components/app/eye-toggle";
import { MonthSwitcher } from "@/components/app/month-switcher";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useBudgets, useDeleteBudget } from "@/features/budgets/hooks";
import { useCategories } from "@/features/categories/hooks";
import type { BudgetItem } from "@/lib/api/types";
import { formatRupiah } from "@/lib/money";
import { currentMonth, monthLabel, todayIso } from "@/lib/period";

import { BudgetFormSheet } from "./budget-sheet";

/** Warna isi bar per kategori, urut sesuai Figma (sage makin gelap). */
const SEGMENT_FILL = ["#d7ff52", "#8ac7af", "#5e9e8c", "#3f7b6d"];

const ROW_FILL: Record<string, string> = {
  aman: "#70b099",
  hampir: "#d9822b",
  lewat: "#b42318",
};

export default function BudgetPage() {
  const [month, setMonth] = useState(currentMonth());
  const [editing, setEditing] = useState<BudgetItem | null>(null);
  const [creating, setCreating] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tambah") === "1",
  );

  const budgets = useBudgets(month);
  const categories = useCategories("expense");
  const remove = useDeleteBudget(month);

  const data = budgets.data;
  const totalPercent =
    data && data.total_amount > 0 ? (data.total_spent / data.total_amount) * 100 : 0;
  const remaining = Math.max((data?.total_amount ?? 0) - (data?.total_spent ?? 0), 0);
  const items = data?.items ?? [];
  const budgetedIds = new Set(items.map((item) => item.category_id));
  const available = categories.data?.filter((category) => !budgetedIds.has(category.id)) ?? [];

  const daysLeft = daysRemaining(month);
  const perDay = daysLeft > 0 ? Math.round(remaining / daysLeft) : remaining;

  return (
    <div className="pb-4">
      <div className="px-5 pt-5">
        <PageHeader
          large
          title="Budget bulanan"
          subtitle={`${monthLabel(month)} · pengeluaran tercatat`}
          action={<MonthSwitcher month={month} onChange={setMonth} compact />}
        />
      </div>

      {budgets.isPending ? (
        <div className="mt-3 space-y-3 px-5">
          <Skeleton className="h-[184px] w-full rounded-[24px]" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : budgets.isError ? (
        <div className="px-5 pt-3">
          <Empty
            title="Budget gagal dimuat"
            description="Periksa koneksi lalu coba lagi."
            action={
              <Button variant="secondary" size="sm" onClick={() => budgets.refetch()}>
                Coba lagi
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <section
            aria-label="Sisa budget bulan ini"
            className="relative mx-5 mt-3 overflow-hidden rounded-[24px] bg-ink-900 p-5"
          >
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

            <div className="relative z-10 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold leading-4 tracking-[1.1px] text-sage-500">
                  SISA BUDGET {shortUpper(month)}
                </p>
                <EyeToggle />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="tabular text-[30px] font-extrabold leading-tight tracking-[-1px] text-paper-0">
                    <Amount value={remaining} />
                  </p>
                  <p className="mt-1 text-[11.5px] font-medium leading-4 text-sage-500">
                    Total budget <Amount value={data?.total_amount ?? 0} />
                  </p>
                </div>

                <div className="relative flex size-[66px] shrink-0 flex-col items-center justify-center">
                  <Image
                    src="/figma/brand/clock-ring.svg"
                    alt=""
                    width={65}
                    height={56}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 m-auto"
                  />
                  <p className="tabular relative text-center text-[18px] font-extrabold leading-none tracking-[-0.5px] text-paper-0">
                    {Math.round(totalPercent)}%
                  </p>
                  <p className="relative mt-0.5 text-center text-[9.5px] font-semibold leading-none text-sage-500">
                    terpakai
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex h-[7px] w-full gap-[2px] overflow-hidden rounded-[3.5px] bg-[#1c443a]">
                  {items.slice(0, 4).map((item, index) => (
                    <span
                      key={item.category_id}
                      style={{
                        width: `${Math.max(Math.min(item.percent, 100), 3)}%`,
                        backgroundColor:
                          item.state === "lewat"
                            ? "#b42318"
                            : item.state === "hampir"
                              ? "#d9822b"
                              : SEGMENT_FILL[index] ?? "#3f7b6d",
                      }}
                      className="h-full"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                  {items.slice(0, 3).map((item, index) => (
                    <span key={item.category_id} className="flex items-center gap-[5px]">
                      <span
                        aria-hidden
                        className="size-[5px] shrink-0 rounded-[2.5px]"
                        style={{ backgroundColor: SEGMENT_FILL[index] ?? "#3f7b6d" }}
                      />
                      <span className="whitespace-nowrap text-[10px] font-semibold text-sage-500">
                        {shortCategory(item.category_name)}
                      </span>
                    </span>
                  ))}
                  {items.length > 3 ? (
                    <span className="text-[10px] font-semibold text-sage-500">
                      +{items.length - 3} lainnya
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="h-px w-full bg-[#1b4438]" />
              <p className="tabular text-[11px] font-semibold leading-4 text-[#c9e9dc]">
                {daysLeft > 0 ? `${daysLeft} hari lagi · ` : ""}acuan <Amount value={perDay} />/hari
              </p>
            </div>
          </section>

          <div className="mt-4 flex items-center gap-2 px-5">
            <p className="text-[15px] font-bold leading-5 tracking-[-0.3px] text-ink-700">
              Budget per kategori
            </p>
            <span className="h-px flex-1" />
            <p className="text-[11px] font-semibold leading-4 text-slate-600">
              {items.length} kategori
            </p>
          </div>

          {items.length > 0 ? (
            <div className="mx-5 mt-2 overflow-hidden rounded-[18px] border border-line bg-paper-0">
              {items.map((item, index) => (
                <div key={item.category_id}>
                  {index > 0 ? <div className="h-px w-full bg-[#f0f4ef]" /> : null}
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="flex w-full flex-col items-start gap-2 px-[14px] pb-4 pt-[14px] text-left"
                  >
                    <span className="flex w-full items-center gap-2">
                      <CategoryIcon
                        name={item.category_icon}
                        color={undefined}
                        tile={32}
                      />
                      <span className="flex w-[122px] shrink-0 flex-col justify-center gap-[2px]">
                        <span className="text-[14px] font-bold leading-5 tracking-[-0.25px] text-ink-700">
                          {item.category_name}
                        </span>
                        {item.state !== "aman" ? (
                          <span
                            className="text-[10px] font-semibold"
                            style={{
                              color: item.state === "lewat" ? "#b42318" : "#a96a12",
                            }}
                          >
                            {item.state === "lewat" ? "Lewat batas" : "Mendekati batas"}
                          </span>
                        ) : null}
                      </span>
                      <span className="tabular flex h-9 flex-1 flex-col items-end justify-center">
                        <span className="w-full text-right text-[14px] font-extrabold leading-5 tracking-[-0.5px] text-ink-700">
                          Sisa <Amount value={Math.max(item.remaining, 0)} />
                        </span>
                      </span>
                      <Image
                        src="/figma/icon/chevron-right.svg"
                        alt=""
                        width={9}
                        height={14}
                        aria-hidden
                      />
                    </span>
                    <span className="h-[6px] w-full overflow-hidden rounded-[3px] bg-paper-100">
                      <span
                        className="block h-full rounded-[3px]"
                        style={{
                          width: `${Math.min(item.percent, 100)}%`,
                          backgroundColor: ROW_FILL[item.state] ?? "#70b099",
                        }}
                      />
                    </span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 pt-2">
              <Empty
                title="Belum ada budget"
                description="Tetapkan batas per kategori supaya pengeluaran lebih terkendali."
              />
            </div>
          )}

          <div className="px-5 pt-4">
            <button
              type="button"
              onClick={() => (available.length > 0 ? setCreating(true) : setEditing(items[0] ?? null))}
              className="flex h-[46px] w-full items-center justify-center gap-2 rounded-control bg-paper-0 text-[14px] font-bold tracking-[-0.2px] text-ink-700 shadow-card"
            >
              <Image src="/figma/icon/pencil.svg" alt="" width={16} height={16} aria-hidden />
              Ubah budget
            </button>
          </div>
        </>
      )}

      <BudgetFormSheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        month={month}
        item={editing}
        onDelete={async () => {
          if (!editing) return;
          await remove.mutateAsync(editing.category_id).catch(() => undefined);
          setEditing(null);
        }}
      />

      <Sheet open={creating} onClose={() => setCreating(false)} title="Pilih kategori">
        <div className="space-y-2 pb-2">
          {available.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing({
                  category_id: category.id,
                  category_name: category.name,
                  category_icon: category.icon,
                  category_color: category.color,
                  amount: 0,
                  spent: 0,
                  remaining: 0,
                  percent: 0,
                  state: "aman",
                });
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-control px-3 text-left text-[14px] hover:bg-paper-50"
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

/** "OKT 2026" untuk label hero. */
function shortUpper(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const label = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, monthNumber - 1, 1)),
  );
  return `${label} ${year}`.toUpperCase();
}

/** Nama kategori dipendekkan agar 4 legenda muat dalam 306px. */
function shortCategory(name: string): string {
  return name.length > 9 ? name.slice(0, 8) : name;
}

/** Sisa hari dalam bulan berjalan (WIB); 0 kalau bulan sudah lewat. */
function daysRemaining(month: string): number {
  const today = todayIso();
  if (month < today.slice(0, 7)) return 0;
  if (month > today.slice(0, 7)) {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  }
  const [year, monthNumber, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate() - day;
}
