import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

interface MenuRowProps {
  title: string;
  description: string;
  icon: string;
  /** Latar tile; Figma: baris pertama lime, sisanya paper-100. */
  tile?: string;
  href?: string;
  onClick?: () => void;
  trailing?: ReactNode;
}

/** Baris menu 66px ala Profil Figma (node 234:39461). */
export function MenuRow({
  title,
  description,
  icon,
  tile = "#edf1ec",
  href,
  onClick,
  trailing,
}: MenuRowProps) {
  const inner = (
    <>
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-[10px]"
        style={{ backgroundColor: tile }}
      >
        <Image src={icon} alt="" width={16} height={16} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-bold tracking-[-0.25px] text-ink-700">
          {title}
        </span>
        <span className="block text-[9.5px] font-medium text-[#64746c]">{description}</span>
      </span>
      {trailing ?? (
        <Image src="/figma/icon/chevron-right-sm.svg" alt="" width={6} height={10} aria-hidden />
      )}
    </>
  );

  const className = "flex h-[66px] w-full items-center gap-3 px-4 text-left";

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {inner}
    </button>
  );
}
