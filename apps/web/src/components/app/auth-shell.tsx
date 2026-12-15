import Image from "next/image";
import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Kotak catatan di bawah (mis. "Transaksi hanya tersimpan di perangkat ini"). */
  note?: ReactNode;
}

/** Kerangka halaman Masuk/Daftar sesuai Figma (node 234:38904). */
export function AuthShell({ title, subtitle, children, note }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col px-6 pb-6 pt-[58px]">
      <div className="flex items-center gap-1">
        <Image src="/figma/brand/logo-30.svg" alt="" width={30} height={30} aria-hidden />
        <span className="text-[20px] font-extrabold tracking-[-0.8px] text-ink-700">sakuta</span>
      </div>

      <h1 className="mt-[38px] text-[27px] font-extrabold leading-none tracking-[-1.1px] text-ink-700">
        {title}
      </h1>
      <p className="mt-[18px] text-[14px] font-medium leading-[22px] text-slate-600">{subtitle}</p>

      <div className="mt-[30px] flex-1">{children}</div>

      {note ? <div className="mt-6">{note}</div> : null}
    </div>
  );
}

/** Kotak catatan abu-hijau di dasar halaman auth. */
export function AuthNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-20 items-center gap-[10px] rounded-[12px] bg-[#eaf0eb] px-[14px] py-3">
      <Image src="/figma/icon/lock.svg" alt="" width={16} height={16} aria-hidden />
      <p className="flex-1 text-[12px] font-medium leading-[18px] text-[#516258]">{children}</p>
    </div>
  );
}
