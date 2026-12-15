"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { BarChart } from "@/components/app/bar-chart";
import { Amount } from "@/components/app/amount";
import { KartuSaldo } from "@/components/app/kartu-saldo";
import { TransactionRow } from "@/components/app/transaction-row";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";
import { useSummary } from "@/features/reports/hooks";
import { currentMonth, greeting, monthLabel } from "@/lib/period";

export default function HomePage() {
  const { user } = useAuth();
  const [month] = useState(currentMonth());
  const summary = useSummary(month);

  const data = summary.data;
  const percent = data?.budget.percent ?? 0;
  const remainingPercent = Math.max(100 - percent, 0);

  return (
    <div className="px-5 pb-28 pt-5">
      <header className="flex items-start gap-3">
        <Image src="/figma/brand/logo.svg" alt="" width={39} height={36} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[21px] font-extrabold leading-none tracking-[-0.9px] text-ink-700">
            sakuta
          </p>
          <p className="mt-[5px] text-[13px] font-medium text-slate-600">
            {greeting()}, {user?.display_name ?? "kamu"}
          </p>
        </div>
        <Link
          href="/profil"
          aria-label="Buka profil"
          className="flex size-11 items-center justify-center rounded-full bg-lime-400 text-[15px] font-extrabold text-ink-700"
        >
          {(user?.display_name ?? "S").slice(0, 1).toUpperCase()}
        </Link>
      </header>

      <div className="mt-6">
        {summary.isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-[148px] w-full rounded-[24px]" />
            <Skeleton className="h-[96px] w-full" />
            <Skeleton className="h-[136px] w-full" />
          </div>
        ) : summary.isError ? (
          <Empty
            title="Belum bisa memuat catatan"
            description="Periksa koneksi lalu coba lagi."
            action={
              <Button variant="secondary" size="sm" onClick={() => summary.refetch()}>
                Coba lagi
              </Button>
            }
          />
        ) : (
          <div className="space-y-[14px]">
            <KartuSaldo
              balance={data?.balance ?? 0}
              income={data?.income ?? 0}
              expense={data?.expense ?? 0}
            />

            <p className="text-[15px] font-bold tracking-[-0.3px] text-ink-700">Akses cepat</p>

            <div className="flex gap-[10px]">
              <Link
                href="/riwayat"
                className="relative h-[96px] w-[170px] shrink-0 overflow-hidden rounded-card bg-ink-900"
              >
                <span className="absolute left-4 top-[33px] flex size-[30px] items-center justify-center rounded-[13px] bg-lime-400">
                  <Image src="/figma/icon/list.svg" alt="" width={14} height={14} aria-hidden />
                </span>
                <span className="absolute left-14 top-7 text-[15px] font-bold tracking-[-0.3px] text-paper-0">
                  Riwayat
                </span>
                <span className="absolute left-14 top-[51px] text-[11px] font-medium text-sage-500">
                  Semua transaksi
                </span>
              </Link>

              <div className="flex w-[170px] flex-col gap-2">
                <QuickTile
                  href="/budget"
                  icon="/figma/icon/clock.svg"
                  iconSize={16}
                  title="Budget"
                  subtitle={
                    data && data.budget.total > 0 ? `Sisa ${Math.round(remainingPercent)}%` : "Belum diatur"
                  }
                />
                <QuickTile
                  href="/laporan"
                  icon="/figma/icon/chart.svg"
                  iconSize={22}
                  title="Laporan"
                  subtitle={monthLabel(month).split(" ")[0]}
                />
              </div>
            </div>

            <div className="rounded-card bg-paper-0 px-[17px] py-[13px] shadow-card">
              <BarChart points={data?.daily ?? []} />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <QuickTile
                href="/dompet"
                icon="/figma/icon/wallet.svg"
                iconSize={15}
                title="Dompet"
                subtitle="Saldo & transfer"
              />
              <QuickTile
                href="/target"
                icon="/figma/icon/bag.svg"
                iconSize={15}
                title="Target"
                subtitle="Tabungan"
              />
            </div>

            <div className="rounded-card bg-paper-0 px-[17px] py-[13px] shadow-card">
              <div className="flex items-center gap-[10px]">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold tracking-[-0.25px] text-ink-700">
                    Budget bulanan
                  </p>
                  <p className="text-[11px] text-slate-500">
                    <Amount value={data?.budget.spent ?? 0} /> dari{" "}
                    <Amount value={data?.budget.total ?? 0} />
                  </p>
                </div>
                <p className="tabular w-[60px] text-right text-[16px] font-extrabold tracking-[-0.5px] text-ink-700">
                  {percent.toFixed(1).replace(".", ",")}%
                </p>
              </div>
              <div className="mt-2">
                <ProgressBar percent={percent} tone="lime" />
              </div>
            </div>

            <div className="space-y-[9px]">
              <p className="text-[15px] font-bold tracking-[-0.3px] text-ink-700">Transaksi terbaru</p>
              <p className="text-[11px] text-slate-500">Hari ini</p>

              {data && data.recent.length > 0 ? (
                <div className="divide-y divide-line overflow-hidden rounded-[16px] bg-paper-0 shadow-card">
                  {data.recent.slice(0, 3).map((transaction) => (
                    <TransactionRow key={transaction.id} transaction={transaction} />
                  ))}
                </div>
              ) : (
                <Empty
                  title="Belum ada transaksi bulan ini"
                  description="Mulai dari pengeluaran kecil hari ini."
                  action={
                    <Link
                      href="/transaksi/baru"
                      className="inline-flex h-11 items-center gap-2 rounded-control bg-ink-900 px-4 text-sm font-bold text-paper-0"
                    >
                      Catat sekarang
                    </Link>
                  }
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuickTileProps {
  href: string;
  icon: string;
  iconSize: number;
  title: string;
  subtitle: string;
}

function QuickTile({ href, icon, iconSize, title, subtitle }: QuickTileProps) {
  return (
    <Link
      href={href}
      className="flex h-11 flex-1 items-center gap-[9px] rounded-control bg-paper-0 px-[15px] shadow-card"
    >
      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-[8px] bg-paper-100">
        <Image src={icon} alt="" width={iconSize} height={iconSize} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold leading-[18px] tracking-[-0.2px] text-ink-700">
          {title}
        </span>
        <span className="block truncate text-[10.5px] font-medium leading-[14px] text-slate-500">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
