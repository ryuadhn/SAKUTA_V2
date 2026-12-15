"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  back?: boolean;
  action?: ReactNode;
  /** Judul besar tanpa tombol kembali (mis. Riwayat, Laporan). */
  large?: boolean;
}

export function PageHeader({ title, subtitle, back = false, action, large = false }: PageHeaderProps) {
  const router = useRouter();

  if (large) {
    return (
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold tracking-[-0.6px] text-ink-700">{title}</h1>
          {subtitle ? <p className="text-[11.5px] text-slate-600">{subtitle}</p> : null}
        </div>
        {action}
      </header>
    );
  }

  return (
    <header className="flex items-center gap-3">
      {back ? (
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Kembali"
          className="relative size-10 shrink-0"
        >
          <Image src="/figma/icon/back.svg" alt="" width={40} height={40} aria-hidden />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        <h1 className="text-[18px] font-bold tracking-[-0.5px] text-ink-700">{title}</h1>
        {subtitle ? <p className="text-[11.5px] text-slate-600">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}
