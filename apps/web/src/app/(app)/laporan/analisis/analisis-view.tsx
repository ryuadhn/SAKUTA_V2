"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { CategoryIcon } from "@/components/app/category-icon";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalysis, useMonthly } from "@/features/reports/hooks";
import { currentMonth, monthLabel } from "@/lib/period";

/** Analisis pengeluaran, node Figma 2507:366. */
const SEGMENT_COLORS = ["#d7ff52", "#8ac7af", "#8fc3b0", "#b9d6cb", "#1e4a3e"];

export function AnalisisView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const month = searchParams.get("month") ?? currentMonth();
  const monthly = useMonthly(month);
  const analysis = useAnalysis(2);

  const data = monthly.data;
  const categories = data?.categories ?? [];
  const top = categories[0] ?? null;
  const total = data?.expense ?? 0;
  const percent = top && total > 0 ? (top.amount / total) * 100 : 0;

  const previous = analysis.data?.months.at(-2);
  const delta =
    previous && previous.expense > 0 && top
      ? Math.round(((total - previous.expense) / previous.expense) * 100)
      : null;

  if (monthly.isPending) {
    return (
      <div className="space-y-3 px-5 pt-4">
        <Skeleton className="h-[156px] w-full rounded-[22px]" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (monthly.isError) {
    return (
      <div className="px-5 pt-4">
        <Empty title="Analisis gagal dimuat" description="Periksa koneksi lalu coba lagi." />
      </div>
    );
  }

  if (!data || data.transaction_count === 0) {
    return (
      <div className="px-5 pt-4">
        <Empty
          title="Belum ada pola yang bisa dibaca"
          description="Catat beberapa transaksi, analisisnya akan muncul."
        />
      </div>
    );
  }

  return (
    <div className="pb-4">
      <header className="flex h-11 items-center gap-3 px-5 pt-2">
        <button
          type="button"
          onClick={() => router.push(`/laporan?month=${month}`)}
          aria-label="Kembali"
          className="size-10 shrink-0"
        >
          <Image src="/figma/icon/back.svg" alt="" width={40} height={40} aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[18px] font-bold leading-none tracking-[-0.5px] text-ink-700">
            Analisis pengeluaran
          </h1>
          <p className="mt-0.5 text-[11px] leading-none text-[#62726a]">{monthLabel(month)}</p>
        </div>
      </header>

      {top ? (
        <section
          aria-label="Kategori terbesar"
          className="relative mx-5 mt-2 h-[156px] overflow-hidden rounded-[22px] bg-ink-900"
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

          <span className="absolute left-5 top-[25px] flex size-8 items-center justify-center rounded-[10px] bg-lime-400">
            <CategoryIcon name={top.icon} size={11} className="brightness-0" />
          </span>
          <p className="absolute left-16 top-[26px] text-[12.5px] font-bold tracking-[-0.2px] text-paper-0">
            {top.name}
          </p>
          <p className="absolute left-16 top-[42px] text-[9px] font-medium text-[#8fa39a]">
            kategori terbesar
          </p>

          <p className="tabular absolute left-5 top-[66px] text-[30px] font-extrabold leading-none tracking-[-1.3px] text-paper-0">
            <Amount value={top.amount} />
          </p>
          <p className="absolute left-[22px] top-[106px] text-[10px] font-semibold text-[#c9e9dc]">
            {Math.round(percent)}% dari total <Amount value={total} />
          </p>
          <EyeToggle className="absolute right-5 top-5 z-10 rounded-full bg-ink-900/60" />

          <div className="absolute left-[22px] top-[124px] h-px w-[306px] bg-[#1b4438]" />
          <div className="absolute left-[22px] top-[132px] flex h-4 w-[306px] items-center gap-4 text-[8.5px] font-semibold text-[#8fa39a]">
            <span>{top.count} transaksi</span>
            <span>rata-rata <Amount value={top.count > 0 ? Math.round(top.amount / top.count) : 0} /></span>
            <span>{categories.length} kategori</span>
          </div>
        </section>
      ) : null}

      <div className="mt-6 flex items-baseline gap-2 px-5">
        <p className="text-[14px] font-bold tracking-[-0.3px] text-ink-700">Komposisi per kategori</p>
        <span className="flex-1" />
        <span className="w-[78px] text-right text-[9px] font-semibold text-[#64746c]">
          dari total
        </span>
      </div>

      <div className="mx-5 mt-2 flex h-[10px] w-[350px] overflow-hidden rounded-[5px]">
        {categories.map((slice, index) => (
          <span
            key={slice.category_id}
            className="h-full"
            style={{
              width: `${Math.max(slice.percent, 1)}%`,
              backgroundColor: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
            }}
          />
        ))}
      </div>

      <div className="mx-5 mt-[14px] overflow-hidden rounded-[18px] border border-line bg-paper-0">
        {categories.map((slice, index) => {
          const fill = SEGMENT_COLORS[index % SEGMENT_COLORS.length];
          return (
            <Link
              key={slice.category_id}
              href={`/laporan/rincian?month=${month}&category=${slice.category_id}`}
              className="block px-4 pb-[11px] pt-[11px]"
              style={index > 0 ? { borderTop: "1px solid #eff3ee" } : undefined}
            >
              <div className="flex h-[22px] items-center gap-[9px]">
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-[4px]"
                  style={{ backgroundColor: fill }}
                />
                <span className="text-[12px] font-bold tracking-[-0.2px] text-ink-700">
                  {slice.name}
                </span>
                <span className="flex-1" />
                <span className="tabular text-[12.5px] font-extrabold tracking-[-0.35px] text-ink-700">
                  <Amount value={slice.amount} />
                </span>
                <span className="tabular w-[34px] text-right text-[9.5px] font-semibold text-[#64746c]">
                  {Math.round(slice.percent)}%
                </span>
              </div>
              <div className="mt-[7px] h-1 w-full overflow-hidden rounded-[2px] bg-[#edf1ec]">
                <span
                  className="block h-full rounded-[2px]"
                  style={{ width: `${Math.min(slice.percent, 100)}%`, backgroundColor: fill }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mx-5 mt-6 flex min-h-[72px] items-center gap-[10px] rounded-[14px] bg-[#edf1ec] px-[15px] py-3">
        <Image src="/figma/icon/info.svg" alt="" width={18} height={18} aria-hidden />
        <p className="w-[254px] text-[9.5px] font-medium leading-[1.35] text-[#516258]">
          {delta === null
            ? "Belum ada pembanding bulan lain untuk kategori ini."
            : `Dibanding bulan lalu, total pengeluaran ${delta >= 0 ? "naik" : "turun"} ${Math.abs(delta)}%.`}
        </p>
      </div>

      <Link
        href={`/laporan?month=${month}`}
        className="mx-5 mt-6 flex h-[50px] items-center justify-center gap-[9px] rounded-[16px] border border-line bg-paper-0"
      >
        <Image
          src="/figma/icon/chevron-right-sm.svg"
          alt=""
          width={5}
          height={10}
          aria-hidden
          className="rotate-180"
        />
        <span className="text-[13px] font-bold tracking-[-0.3px] text-ink-700">
          Kembali ke laporan
        </span>
      </Link>
    </div>
  );
}
