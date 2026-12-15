"use client";

import Image from "next/image";

import { useHideBalances } from "@/lib/hide-balances";

/** Tombol mata untuk menyembunyikan nominal di kartu hero. */
export function EyeToggle({ className = "" }: { className?: string }) {
  const { hidden, toggle } = useHideBalances();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={hidden}
      aria-label={hidden ? "Tampilkan nominal" : "Sembunyikan nominal"}
      className={["flex size-8 items-center justify-center rounded-full", className].join(" ")}
    >
      <Image
        src={hidden ? "/figma/icon/eye-off-lime.svg" : "/figma/icon/eye-lime.svg"}
        alt=""
        width={22}
        height={22}
        aria-hidden
      />
    </button>
  );
}
