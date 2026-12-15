"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { CategoryDonut } from "@/components/app/category-donut";
import { CategoryIcon } from "@/components/app/category-icon";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { MonthSwitcher } from "@/components/app/month-switcher";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useBudgets } from "@/features/budgets/hooks";
import { useMonthly } from "@/features/reports/hooks";
import { formatRupiah } from "@/lib/money";
import { currentMonth, monthLabel } from "@/lib/period";

/** Warna segmen berurut sesuai Figma: lime → sage terang → sage → sage tua. */
const SEGMENT_COLORS = ["#d7ff52", "#8ac7af", "#5e9e8c", "#b9d6cb"];

export default function LaporanPage() {
  const [month, setMonth] = useState(currentMonth());
  const monthly = useMonthly(month);
  const budgets = useBudgets(month);

  const data = monthly.data;
  const budgetByCategory = new Map(
    (budgets.data?.items ?? []).map((item) => [item.category_id, item]),
  );
  const categories = (data?.categories ?? []).slice(0, 4);
  const top = categories[0];
  const totalExpense = data?.expense ?? 0;
  const income = data?.income ?? 0;

  return (
    <div className="pb-4">
      <header className="flex items-start justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <h1 className="text-[24px] font-extrabold leading-none tracking-[-0.9px] text-ink-700">
            Laporan keuangan
          </h1>
          <p className="mt-[9px] text-[11.5px] font-medium text-slate-600">Ringkasan bulan berjalan</p>
        </div>
        <MonthSwitcher month={month} onChange={setMonth} compact />
      </header>

      {monthly.isPending ? (
        <div className="space-y-3 px-5 pt-4">
          <Skeleton className="h-[152px] w-full rounded-[24px]" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : monthly.isError ? (
        <div className="px-5 pt-4">
          <Empty
            title="Laporan gagal dimuat"
            description="Periksa koneksi lalu coba lagi."
            action={
              <Button variant="secondary" size="sm" onClick={() => monthly.refetch()}>
                Coba lagi
              </Button>
            }
          />
        </div>
      ) : !data || data.transaction_count === 0 ? (
        <div className="px-5 pt-4">
          <Empty
            title="Belum ada data bulan ini"
            description="Catat satu transaksi, laporannya langsung terbentuk."
            action={
              <Link
                href="/transaksi/baru"
                className="inline-flex h-11 items-center rounded-control bg-ink-900 px-4 text-[14px] font-bold text-paper-0"
              >
                Catat transaksi
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <section
            aria-label="Total pengeluaran bulan ini"
            className="relative mx-5 mt-[26px] h-[152px] overflow-hidden rounded-[24px] bg-ink-900"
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

            <div className="absolute left-[22px] top-5 flex items-center gap-[6px]">
              <p className="text-[9.5px] font-bold tracking-[1.1px] text-sage-500">
                TOTAL PENGELUARAN
              </p>
              <EyeToggle className="-my-1" />
            </div>
            <p className="tabular absolute left-5 top-[38px] text-[31px] font-extrabold leading-none tracking-[-1.3px] text-paper-0">
              <Amount value={totalExpense} />
            </p>
            <p className="absolute left-[22px] top-[78px] text-[10.5px] font-semibold text-[#c9e9dc]">
              Pemasukan <Amount value={income} />
            </p>

            <div className="absolute left-[233px] top-[19px]">
              <CategoryDonut
                segments={categories.map((slice, index) => ({
                  label: slice.name,
                  value: slice.amount,
                  color: SEGMENT_COLORS[index] ?? "#b9d6cb",
                }))}
                centerValue={`${Math.round(top?.percent ?? 0)}%`}
                centerLabel={top?.name.toLowerCase() ?? "kategori"}
              />
            </div>

            <div className="absolute left-[22px] top-[117px] h-px w-[306px] bg-[#1b4438]" />
            <p className="absolute left-5 top-[129px] text-[9.5px] font-semibold text-[#c9e9dc]">
              Rata-rata {formatRupiah(data.daily_average)}/hari · {daysInMonth(month)} hari
            </p>
          </section>

          <div className="mt-[34px] flex items-center gap-2 px-5">
            <p className="text-[14px] font-bold tracking-[-0.3px] text-ink-700">
              Pengeluaran per kategori
            </p>
            <span className="h-px flex-1" />
            <Link
              href={`/laporan/rincian?month=${month}`}
              className="text-[9.5px] font-semibold text-slate-600"
            >
              Ketuk untuk rincian
            </Link>
          </div>

          <div className="mx-5 mt-2 overflow-hidden rounded-[18px] border border-line bg-paper-0">
            {data.categories.map((slice, index) => {
              const budget = budgetByCategory.get(slice.category_id);
              const fill = SEGMENT_COLORS[index % SEGMENT_COLORS.length];

              return (
                <Link
                  key={slice.category_id}
                  href={`/laporan/rincian?month=${month}`}
                  className="block px-4 pb-[10px] pt-2"
                  style={index > 0 ? { borderTop: "1px solid #eff3ee" } : undefined}
                >
                  <span className="flex h-7 items-center gap-[10px]">
                    <CategoryIcon name={slice.icon} tile={26} size={12} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold leading-[18px] tracking-[-0.25px] text-ink-700">
                        {slice.name}
                      </span>
                      <span className="block text-[9px] font-medium leading-[13px] text-[#64746c]">
                        {slice.count} transaksi
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-right text-[13px] font-extrabold tracking-[-0.4px] text-ink-700">
                      {formatRupiah(slice.amount)}
                    </span>
                    <span className="tabular w-[30px] shrink-0 text-right text-[9.5px] font-semibold text-[#64746c]">
                      {Math.round(slice.percent)}%
                    </span>
                    <Image
                      src="/figma/icon/chevron-right-sm.svg"
                      alt=""
                      width={5}
                      height={10}
                      aria-hidden
                    />
                  </span>
                  <span className="mt-[6px] flex h-1 w-full overflow-hidden rounded-[2px] bg-[#edf1ec]">
                    <span
                      className="h-full rounded-[2px]"
                      style={{ width: `${Math.min(slice.percent, 100)}%`, backgroundColor: fill }}
                    />
                  </span>
                  {budget ? (
                    <span className="mt-[6px] block text-right text-[9.5px] font-semibold text-[#64746c]">
                      {Math.round(budget.percent)}% dari budget {formatRupiah(budget.amount)}
                      {budget.state === "hampir"
                        ? ", mendekati batas"
                        : budget.state === "lewat"
                          ? ", lewat batas"
                          : ""}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>

          {top ? (
            <div className="mx-5 mt-4 flex min-h-14 items-center gap-[10px] rounded-[14px] bg-paper-100 px-[15px] py-3">
              <Image src="/figma/icon/info.svg" alt="" width={18} height={18} aria-hidden />
              <p className="flex-1 text-[9.5px] font-medium leading-normal text-[#516258]">
                {top.name} menyerap {Math.round(top.percent)}% dari pengeluaran bulan{" "}
                {monthLabel(month)}.
              </p>
            </div>
          ) : null}

          <section
            aria-label="Pengeluaran vs pemasukan"
            className="mx-5 mt-4 rounded-[18px] border border-line bg-paper-0 px-[17px] py-[14px]"
          >
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-bold tracking-[-0.25px] text-ink-700">
                Pengeluaran vs pemasukan
              </p>
              <p className="text-[9.5px] font-semibold text-slate-600">
                {Math.round(data.used_percent_of_income)}% dari pemasukan
              </p>
            </div>
            <div className="mt-[10px] h-[7px] w-full overflow-hidden rounded-full bg-paper-100">
              <div
                className="h-full rounded-full bg-lime-400"
                style={{ width: `${Math.min(data.used_percent_of_income, 100)}%` }}
              />
            </div>
            <div className="mt-[10px] flex items-center gap-3">
              <span className="flex items-center gap-[5px]">
                <span aria-hidden className="size-[5px] rounded-[2.5px] bg-lime-400" />
                <span className="text-[9.5px] font-semibold text-slate-600">
                  Keluar {formatRupiah(totalExpense)}
                </span>
              </span>
              <span className="flex items-center gap-[5px]">
                <span aria-hidden className="size-[5px] rounded-[2.5px] bg-[#8ac7af]" />
                <span className="text-[9.5px] font-semibold text-slate-600">
                  Masuk {formatRupiah(income)}
                </span>
              </span>
            </div>
          </section>

          <div className="px-5 pt-4">
            <Link
              href={`/laporan/analisis?month=${month}`}
              className="flex h-[46px] w-full items-center justify-center gap-2 rounded-control bg-paper-0 text-[14px] font-bold tracking-[-0.2px] text-ink-700 shadow-card"
            >
              Lihat analisis 6 bulan
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function daysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}
