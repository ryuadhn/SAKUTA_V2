"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteTransaction, useTransaction } from "@/features/transactions/hooks";
import { useWallets } from "@/features/wallets/hooks";
import { ApiError } from "@/lib/api/client";
import { formatDate, monthLabel } from "@/lib/period";

import { EditSheet } from "./edit-sheet";

export function TransactionDetail({ id }: { id: string }) {
  const router = useRouter();
  const transaction = useTransaction(id);
  const wallets = useWallets();
  const remove = useDeleteTransaction(id);

  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data = transaction.data;
  const income = data?.type === "income";

  async function onDelete() {
    setError(null);
    try {
      await remove.mutateAsync();
      router.replace("/riwayat");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menghapus. Coba lagi.");
    }
  }

  return (
    <div className="pb-4">
      <div className="px-5 pt-5">
        <PageHeader
          title="Detail transaksi"
          subtitle={data ? monthLabel(data.occurred_at.slice(0, 7)) : "Memuat…"}
          back
        />
      </div>

      {transaction.isPending ? (
        <div className="space-y-3 px-5 pt-4">
          <Skeleton className="h-[152px] w-full rounded-[22px]" />
          <Skeleton className="h-64 w-full rounded-[18px]" />
        </div>
      ) : transaction.isError ? (
        <div className="px-5 pt-4">
          <Empty
            title="Transaksi tidak bisa dibuka"
            description="Mungkin sudah dihapus. Buka dari riwayat ya."
            action={
              <Button variant="secondary" size="sm" onClick={() => router.push("/riwayat")}>
                Ke riwayat
              </Button>
            }
          />
        </div>
      ) : data ? (
        <>
          <section
            aria-label="Ringkasan transaksi"
            className="relative mx-5 mt-4 h-[152px] overflow-hidden rounded-[22px] bg-ink-900"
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

            <div className="absolute left-[23px] top-[26px] flex size-8 items-center justify-center rounded-[10px] bg-[#ae3a3a]">
              <CategoryIcon name={data.category.icon} size={12} className="brightness-0 invert" />
            </div>
            <span className="absolute left-[67px] top-6 flex h-[18px] items-center rounded-[6px] bg-[#f2cbcb] px-[6px] text-[8px] font-bold tracking-[0.7px] text-[#a33333]">
              {data.category.name.toUpperCase()}
            </span>
            <p className="absolute left-[67px] top-[46px] max-w-[200px] truncate text-[12.5px] font-bold tracking-[-0.2px] text-paper-0">
              {data.note ?? data.category.name}
            </p>

            <p className="tabular absolute left-[22px] top-[78px] text-[31px] font-extrabold tracking-[-1.3px] text-paper-0">
              {income ? "+" : "\u2212"}
              <Amount value={data.amount} />
            </p>
            <p className="absolute left-[24px] top-[120px] text-[9.5px] font-semibold text-sage-500">
              {income ? "Pemasukan" : "Pengeluaran"} · tercatat
            </p>
            <EyeToggle className="absolute right-5 top-5 z-10 rounded-full bg-ink-900/60" />
          </section>

          <p className="mt-5 px-5 text-[14px] font-bold tracking-[-0.3px] text-ink-700">Rincian</p>

          <div className="mx-5 mt-2 divide-y divide-[#eff3ee] overflow-hidden rounded-[18px] border border-line bg-paper-0">
            <DetailRow
              label="Nominal"
              value={
                <>
                  {income ? "+" : "\u2212"}
                  <Amount value={data.amount} />
                </>
              }
              strong
            />
            <DetailRow label="Kategori" value={data.category.name} />
            <DetailRow
              label="Cara bayar"
              value={wallets.data?.find((w) => w.id === data.wallet_id)?.name ?? "Tunai"}
            />
            <DetailRow label="Tanggal" value={formatDate(data.occurred_at)} />
            <DetailRow label="Catatan" value={data.note ?? "Tidak ada catatan"} muted={!data.note} />
          </div>

          {error ? (
            <p role="alert" className="mx-5 mt-3 rounded-[12px] bg-danger-50 px-3 py-2 text-[12px] text-danger-600">
              {error}
            </p>
          ) : null}

          <div className="space-y-3 px-5 pt-5">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-[50px] w-full items-center gap-[10px] rounded-[16px] bg-ink-900 pl-[18px] pr-4 text-[13px] font-bold tracking-[-0.3px] text-paper-0"
            >
              Edit transaksi
              <span className="flex-1" />
              <Image src="/figma/icon/arrow-circle-26.svg" alt="" width={26} height={26} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex h-[50px] w-full items-center gap-[10px] rounded-[16px] bg-[#fdecec] pl-[18px] pr-4 text-[13px] font-bold tracking-[-0.3px] text-danger-600"
            >
              Hapus transaksi
              <span className="flex-1" />
              <Image src="/figma/icon/arrow-circle-26.svg" alt="" width={26} height={26} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-[50px] w-full items-center gap-[10px] rounded-[16px] bg-[#eff3f2] pl-[18px] pr-4 text-[13px] font-bold tracking-[-0.3px] text-ink-900"
            >
              Kembali ke transaksi
              <span className="flex-1" />
              <Image src="/figma/icon/arrow-circle-26.svg" alt="" width={26} height={26} aria-hidden />
            </button>
          </div>

          <EditSheet open={editing} onClose={() => setEditing(false)} transaction={data} />
        </>
      ) : null}

      <Sheet open={confirming} onClose={() => setConfirming(false)} title="Hapus transaksi?">
        <p className="text-[14px] leading-6 text-slate-600">
          Catatan ini akan hilang dari riwayat dan laporan. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-5 space-y-2">
          <Button variant="danger" full loading={remove.isPending} onClick={onDelete}>
            Ya, hapus
          </Button>
          <Button variant="ghost" full onClick={() => setConfirming(false)}>
            Batal
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  value: ReactNode;
  strong?: boolean;
  muted?: boolean;
}

function DetailRow({ label, value, strong = false, muted = false }: DetailRowProps) {
  return (
    <div className="flex h-[50px] items-center gap-[10px] px-4">
      <span
        className={[
          "flex-1 text-[11.5px]",
          strong ? "font-bold text-ink-700" : "text-[10.5px] font-semibold text-slate-600",
        ].join(" ")}
      >
        {label}
      </span>
      <span
        className={[
          "w-[160px] shrink-0 text-right",
          strong ? "text-[13px] font-extrabold tracking-[-0.4px] text-ink-700" : "text-[11px] font-semibold tracking-[-0.1px]",
          muted ? "text-[#64746c]" : "text-ink-700",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}
