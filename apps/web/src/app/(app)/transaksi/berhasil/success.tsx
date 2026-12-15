"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useSummary } from "@/features/reports/hooks";
import { useTransaction } from "@/features/transactions/hooks";
import { dayKey, currentMonth, formatDate, formatTime } from "@/lib/period";

export function SuccessView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const transaction = useTransaction(id);
  const summary = useSummary(
    transaction.data ? dayKey(transaction.data.occurred_at).slice(0, 7) : currentMonth(),
  );

  if (!id) {
    return (
      <div className="px-5 pt-8">
        <Empty
          title="Transaksi tidak ditemukan"
          description="Buka lagi dari riwayat ya."
          action={
            <Link href="/riwayat" className="text-[13px] font-semibold text-green-600 underline">
              Ke riwayat
            </Link>
          }
        />
      </div>
    );
  }

  if (transaction.isPending) {
    return (
      <div className="space-y-4 px-5 pt-8">
        <Skeleton className="h-[195px] w-full rounded-[24px]" />
        <Skeleton className="h-56 w-full rounded-[18px]" />
      </div>
    );
  }

  const data = transaction.data;
  const balance = summary.data?.balance ?? 0;

  return (
    <div className="px-5 pb-6 pt-5">
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[18px] font-bold tracking-[-0.5px] text-ink-700">Transaksi tercatat</h1>
          <p className="text-[11px] text-slate-600">
            {data?.type === "income" ? "Pemasukan" : "Pengeluaran"} hari ini sudah masuk ke Laporan
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.replace("/")}
          aria-label="Tutup"
          className="flex size-[30px] shrink-0 items-center justify-center"
        >
          <Image src="/figma/icon/x.svg" alt="" width={30} height={30} aria-hidden />
        </button>
      </header>

      <section
        aria-label="Transaksi tersimpan"
        className="relative mt-4 h-[195px] overflow-hidden rounded-[24px] bg-ink-900"
      >
        <Image
          src="/figma/brand/halo.svg"
          alt=""
          width={220}
          height={220}
          aria-hidden
          className="pointer-events-none absolute left-[224px] top-[-113px]"
        />
        <Image
          src="/figma/brand/halo-220.svg"
          alt=""
          width={124}
          height={124}
          aria-hidden
          className="pointer-events-none absolute left-[258px] top-[-38px]"
        />
        <Image
          src="/figma/brand/badge-check.svg"
          alt=""
          width={48}
          height={48}
          aria-hidden
          className="pointer-events-none absolute left-[272px] top-6"
        />

        <div className="absolute left-6 top-[34px] flex items-center gap-3">
          <p className="text-[26px] font-extrabold tracking-[-0.9px] text-paper-0">Tersimpan</p>
          <EyeToggle className="-my-1" />
        </div>
        <p className="absolute left-6 top-[77px] text-[12.5px] font-medium text-[#8fc9b4]">
          Saldo kamu sudah diperbarui
        </p>

        <div className="absolute left-[25px] top-[125px] h-[2px] w-[302px] bg-[#1e4a3e]" />
        <div className="absolute left-[25px] top-[145px] flex w-[302px] gap-5">
          <Summary label="KATEGORI" value={data?.category.name ?? "—"} />
          <Summary label="TANGGAL" value={data ? shortDate(data.occurred_at) : "—"} />
          <Summary label="SALDO BARU" value={<Amount value={balance} />} />
        </div>
      </section>

      {data ? (
        <>
          <div className="mt-4 rounded-[18px] border border-line bg-paper-0 px-[17px] py-[14px]">
            <div className="flex items-start gap-3">
              <CategoryIcon name={data.category.icon} color={data.category.color} tile={32} size={16} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold tracking-[-0.25px] text-ink-700">
                  {data.category.name}
                </p>
                <p className="text-[10px] font-medium text-[#64746c]">
                  {data.type === "income" ? "Pemasukan" : "Pengeluaran"}
                </p>
              </div>
              <span className="shrink-0 rounded-[6px] bg-[#eaf0eb] px-[6px] py-[3px] text-[8px] font-bold tracking-[0.7px] text-[#516258]">
                TERCATAT
              </span>
            </div>

            <p className="tabular mt-4 text-[29px] font-extrabold leading-none tracking-[-1.1px] text-ink-700">
              {data.type === "income" ? "+" : "\u2212"}
              <Amount value={data.amount} />
            </p>
            <p className="mt-[10px] truncate text-[11px] font-medium text-slate-600">
              {data.note ?? "Tanpa catatan"} · {formatTime(data.occurred_at)}
            </p>

            <div className="mt-3 divide-y divide-[#eff3ee] border-t border-[#eff3ee]">
              <Row label="Kategori" value={data.category.name} />
              <Row label="Tanggal" value={formatDate(data.occurred_at)} />
              <Row label="Saldo baru" value={<Amount value={balance} />} />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Link
              href="/riwayat"
              className="flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[16px] bg-ink-900 text-[14.5px] font-bold tracking-[-0.3px] text-paper-0"
            >
              Lihat di riwayat
              <Image src="/figma/icon/arrow-circle.svg" alt="" width={18} height={18} aria-hidden />
            </Link>
            <Link
              href="/transaksi/baru"
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[16px] bg-paper-0 text-[13px] font-bold tracking-[-0.25px] text-ink-700 shadow-card"
            >
              <Image src="/figma/icon/plus-circle-sm.svg" alt="" width={18} height={18} aria-hidden />
              Catat transaksi lagi
            </Link>
          </div>
        </>
      ) : (
        <p className="mt-5 text-[12px] text-slate-600">Detail transaksi belum bisa dimuat.</p>
      )}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="w-[88px]">
      <p className="text-[8.5px] font-bold tracking-[0.9px] text-sage-500">{label}</p>
      <p className="mt-[5px] truncate text-[12.5px] font-bold tracking-[-0.2px] text-paper-0">
        {value}
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-h-[38px] items-center gap-3">
      <span className="flex-1 text-[11px] font-medium text-slate-600">{label}</span>
      <span className="text-right text-[11.5px] font-bold tracking-[-0.2px] text-ink-700">
        {value}
      </span>
    </div>
  );
}

/** "27 Okt 2026" untuk ringkasan hero. */
function shortDate(iso: string): string {
  const key = dayKey(iso);
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
