"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { useMonthly } from "@/features/reports/hooks";
import { useTransactionPages } from "@/features/transactions/hooks";
import { addMonths, currentMonth, formatDate, monthLabel } from "@/lib/period";

/** Rincian per kategori, node Figma 2507:472. */
export function RincianView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const month = searchParams.get("month") ?? currentMonth();
  const categoryId = searchParams.get("category");

  const monthly = useMonthly(month);

  const data = monthly.data;
  const slice =
    data?.categories.find((item) => item.category_id === categoryId) ?? data?.categories[0] ?? null;
  const pages = useTransactionPages({
    from: `${month}-01T00:00:00+07:00`,
    to: `${addMonths(month, 1)}-01T00:00:00+07:00`,
    type: "expense",
    categoryId: slice?.category_id,
    limit: 20,
  });
  const percent = data && data.expense > 0 && slice ? (slice.amount / data.expense) * 100 : 0;
  const items = pages.data?.pages.flatMap((page) => page.items) ?? [];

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
            Rincian {slice?.name ?? "pengeluaran"}
          </h1>
          <p className="mt-0.5 text-[11px] leading-none text-[#62726a]">
            {monthLabel(month)} · laporan bulanan
          </p>
        </div>
      </header>

      {monthly.isPending ? (
        <div className="space-y-3 px-5 pt-4">
          <Skeleton className="h-[132px] w-full rounded-[22px]" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : monthly.isError ? (
        <div className="px-5 pt-4">
          <Empty title="Rincian gagal dimuat" description="Periksa koneksi lalu coba lagi." />
        </div>
      ) : !slice ? (
        <div className="px-5 pt-4">
          <Empty
            title="Belum ada pengeluaran"
            description={`Tidak ada pengeluaran tercatat di ${monthLabel(month)}.`}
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
            aria-label={`Total pengeluaran ${slice.name}`}
            className="relative mx-5 mt-2 h-[132px] overflow-hidden rounded-[22px] bg-ink-900"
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

            <div className="absolute left-[22px] top-[18px] flex items-center gap-[6px]">
              <p className="text-[9.5px] font-bold tracking-[1.1px] text-[#8fa39a]">
                TOTAL PENGELUARAN
              </p>
              <EyeToggle className="-my-1" />
            </div>
            <p className="tabular absolute left-5 top-[36px] text-[32px] font-extrabold leading-none tracking-[-1.4px] text-paper-0">
              <Amount value={slice.amount} />
            </p>
            <div className="absolute left-[22px] top-[84px] h-2 w-[306px] overflow-hidden rounded-[4px] bg-[#1e4a3e]">
              <span
                className="block h-full rounded-[4px] bg-lime-400"
                style={{ width: `${Math.min(percent, 100)}%` }}
              />
            </div>
            <p className="absolute left-[22px] top-[102px] text-[10px] font-semibold text-[#c9e9dc]">
              {Math.round(percent)}% dari total pengeluaran bulan ini
            </p>
          </section>

          <p className="mt-6 px-5 text-[14px] font-bold tracking-[-0.3px] text-ink-700">
            Transaksi kategori {slice.name}
          </p>

          <div className="mx-5 mt-2 overflow-hidden rounded-[18px] border border-line bg-paper-0">
            {pages.isPending ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-center text-[12px] text-[#64746c]">
                Belum ada transaksi di kategori ini.
              </p>
            ) : (
              items.map((item, index) => (
                <div key={item.id}>
                  {index > 0 ? <div className="h-px w-full bg-[#eff3ee]" /> : null}
                  <Link
                    href={`/transaksi/${item.id}`}
                    className="flex h-[62px] items-center gap-[11px] px-4"
                  >
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-[4px]"
                      style={{ backgroundColor: item.category.color }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-bold tracking-[-0.2px] text-ink-700">
                        {item.note ?? item.category.name}
                      </span>
                      <span className="block text-[9px] font-medium text-[#64746c]">
                        {formatDate(item.occurred_at)}
                      </span>
                    </span>
                    <span className="tabular w-[90px] shrink-0 text-right text-[12px] font-bold tracking-[-0.3px] text-ink-700">
                      −<Amount value={item.amount} />
                    </span>
                    <Image
                      src="/figma/icon/chevron-right-sm.svg"
                      alt=""
                      width={5}
                      height={10}
                      aria-hidden
                    />
                  </Link>
                </div>
              ))
            )}
          </div>

          <div className="mx-5 mt-4 flex h-14 items-center rounded-[14px] bg-[#edf1ec] px-[15px]">
            <p className="text-[9.5px] font-medium leading-[1.3] text-[#516258]">
              {slice.count} transaksi di kategori ini, totalnya sama dengan{" "}
              <Amount value={slice.amount} /> di ringkasan laporan.
            </p>
          </div>
        </>
      )}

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
