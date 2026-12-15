"use client";

import Image from "next/image";
import Link from "next/link";

/**
 * Geometri dari Figma (node 2030:1279): pill 346x35.25 mulai x=22,
 * tab 46px pada x 22/86/214/278, FAB 48px pada x 149 y -6.
 * Highlight tab aktif 39x25 radius 10 bg #dce9e2.
 */
const TABS = [
  { href: "/", label: "Home", x: 0, activeIcon: "home", idleIcon: "home-idle", size: 22 },
  { href: "/budget", label: "Budget", x: 64, activeIcon: "budget-active", idleIcon: "budget", size: 17 },
  { href: "/laporan", label: "Laporan", x: 192, activeIcon: "laporan-active", idleIcon: "laporan", size: 24 },
  { href: "/profil", label: "Profil", x: 256, activeIcon: "profil-active", idleIcon: "profil", size: 22 },
] as const;

interface BottomNavProps {
  active: string;
  onAdd?: () => void;
}

export function BottomNav({ active, onAdd }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[390px]"
    >
      <div className="safe-bottom pointer-events-auto mx-[22px] mb-3">
        <div className="relative h-[35.25px] rounded-[25px] bg-paper-0">
          {TABS.map((tab) => {
            const isActive = active === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={tab.label}
                className="absolute top-0 flex h-full w-[46px] items-center justify-center"
                style={{ left: tab.x }}
              >
                <span
                  className={[
                    "flex h-[25px] w-[39px] items-center justify-center rounded-[10px]",
                    isActive ? "bg-[#dce9e2]" : "",
                  ].join(" ")}
                >
                  <Image
                    src={`/figma/nav/${isActive ? tab.activeIcon : tab.idleIcon}.svg`}
                    alt=""
                    width={tab.size}
                    height={tab.size}
                    aria-hidden
                  />
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={onAdd}
            aria-label="Tambah transaksi atau budget"
            aria-haspopup="dialog"
            className="absolute top-[-6px] flex size-12 items-center justify-center rounded-[24px] bg-ink-900 shadow-fab transition-transform active:scale-95"
            style={{ left: 127 }}
          >
            <Image src="/figma/nav/plus.svg" alt="" width={22} height={22} aria-hidden />
          </button>
        </div>
      </div>
    </nav>
  );
}
