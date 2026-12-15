"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Sheet "Mau nambah apa?" persis Figma (node 2663:370):
 * tiga opsi 72px radius 18, Batal 48px, panel radius atas 28.
 */
const OPTIONS = [
  {
    title: "Catat lewat chat",
    description: "Ketik biasa, SAKUTA yang paham",
    icon: "/figma/icon/chat-tile.svg",
    tile: "#eaf7c4",
    badge: "Paling cepat",
    href: "/transaksi/chat",
  },
  {
    title: "Tambah transaksi",
    description: "Catat pemasukan atau pengeluaran",
    icon: "/figma/icon/plus-circle-tile.svg",
    tile: "#f1f5f2",
    href: "/transaksi/baru",
  },
  {
    title: "Tambah budget",
    description: "Atur batas belanja per kategori",
    icon: "/figma/icon/budget-tile.svg",
    tile: "#f1f5f2",
    href: "/budget?tambah=1",
  },
] as const;

export function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-ink-900/40"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mau nambah apa?"
        onClick={(event) => event.stopPropagation()}
        className="safe-bottom w-full max-w-[390px] rounded-t-[28px] bg-paper-0 px-5 pt-3 pb-7 shadow-[0_-6px_24px_#0a1f1a29]"
      >
        <div className="flex h-6 items-center justify-center">
          <span aria-hidden className="h-1 w-10 rounded-[2px] bg-[#dde7e3]" />
        </div>
        <p className="mt-2 text-[20px] font-bold leading-[1.4] text-ink-700">Mau nambah apa?</p>
        <p className="text-[13px] leading-[1.4] text-[#62726a]">
          Pilih jenis catatan yang mau dibuat.
        </p>

        <div className="mt-2 space-y-2">
          {OPTIONS.map((option) => (
            <button
              key={option.title}
              type="button"
              onClick={() => {
                onClose();
                router.push(option.href);
              }}
              className="flex min-h-[72px] w-full items-center gap-3 rounded-[18px] border border-[#dde7e3] bg-paper-0 px-3.5 py-3 text-left"
            >
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-[14px]"
                style={{ backgroundColor: option.tile }}
              >
                <Image src={option.icon} alt="" width={22} height={22} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="whitespace-nowrap text-[14.5px] font-bold leading-snug tracking-[-0.2px] text-ink-700">
                    {option.title}
                  </span>
                  {"badge" in option ? (
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-lime-400 px-2.5 py-0.5 text-[10px] font-bold leading-tight text-ink-900">
                      {option.badge}
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[#62726a]">
                  {option.description}
                </span>
              </span>
              <Image
                src="/figma/icon/chevron-right-18.svg"
                alt=""
                width={18}
                height={18}
                aria-hidden
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 flex h-12 w-full items-center justify-center rounded-[24px] border border-[#dde7e3] text-[14px] font-semibold leading-[1.4] text-[#62726a]"
        >
          Batal
        </button>
      </div>
    </div>
  );
}
