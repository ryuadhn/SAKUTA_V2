"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { useCategories } from "@/features/categories/hooks";
import { useConfirmChat, useParseChat } from "@/features/chat/hooks";
import { ApiError } from "@/lib/api/client";
import type { ChatDraft } from "@/lib/api/types";
import { formatRupiah } from "@/lib/money";
import { dayLabel, dayMonth, todayIso } from "@/lib/period";

interface Example {
  title: string;
  text: string;
  note: string;
  tile: string;
  icon: string;
}

const EXAMPLES: Example[] = [
  { title: "Makan siang", text: "makan siang 35rb", note: "35rb · Makanan", tile: "#ffe3cc", icon: "/figma/icon/utensils-tile.svg" },
  { title: "Bensin", text: "bensin 50rb", note: "50rb · Transportasi", tile: "#ddebff", icon: "/figma/icon/car-tile.svg" },
  { title: "Kopi", text: "kopi 18rb", note: "18rb · Makanan", tile: "#ffe3cc", icon: "/figma/icon/coffee-tile.svg" },
  { title: "Ojek", text: "ojek 25rb", note: "25rb · Transportasi", tile: "#ddebff", icon: "/figma/icon/bike-tile.svg" },
];

interface Pending {
  draft: ChatDraft;
  message: string;
  needsCategory: boolean;
}

export function ChatView() {
  const router = useRouter();
  const parse = useParseChat();
  const confirm = useConfirmChat();
  const input = useRef<HTMLInputElement>(null);

  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const kinds = pending?.draft.type ?? "expense";
  const categories = useCategories(kinds);
  const activeCategory =
    categories.data?.find((category) => category.id === (categoryId ?? pending?.draft.category_id)) ??
    null;

  async function send(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setError(null);
    setPending(null);
    setText("");
    try {
      const result = await parse.mutateAsync(trimmed);
      setPending({
        draft: result.draft,
        message: result.message,
        needsCategory: result.needs_category,
      });
      setCategoryId(result.draft.category_id);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal membaca. Coba lagi.");
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await send(text);
  }

  async function onConfirm() {
    if (!pending) return;
    setError(null);
    try {
      const transaction = await confirm.mutateAsync({
        client_id: clientId(),
        type: pending.draft.type,
        amount: pending.draft.amount,
        category_id: categoryId ?? "",
        note: pending.draft.note,
        occurred_at: pending.draft.occurred_at,
      });
      router.replace(`/transaksi/berhasil?id=${transaction.id}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan. Coba lagi.");
    }
  }

  const today = todayIso();

  return (
    <div className="pb-28">
      <header className="flex items-center px-5 pt-5">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label="Kembali"
          className="size-10 shrink-0"
        >
          <Image src="/figma/icon/back.svg" alt="" width={40} height={40} aria-hidden />
        </button>
        <div className="ml-3 min-w-0 flex-1">
          <h1 className="text-[18px] font-bold leading-tight tracking-[-0.5px] text-ink-700">
            Catat cepat
          </h1>
          <p className="text-[11.5px] leading-4 text-[#586c72]">
            Ketik seperti biasa, Sakuta mencatat
          </p>
        </div>
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-ink-900">
          <Image src="/figma/brand/logo-mark.svg" alt="" width={18} height={18} aria-hidden className="brightness-0 invert" />
          <span
            aria-hidden
            className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-paper-50 bg-lime-400"
          />
        </span>
      </header>

      <div className="mt-5 flex justify-center">
        <span className="flex h-[26px] items-center rounded-[13px] border border-line bg-paper-0 px-[18px] text-[11.5px] font-medium text-[#586c72]">
          {dayLabel(today)}, {dayMonth(today)}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2.5 px-5">
        <span
          aria-hidden
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-lime-400"
        >
          <Image src="/figma/brand/logo-mark.svg" alt="" width={16} height={16} aria-hidden />
        </span>
        <p className="max-w-[270px] rounded-[18px] border border-line bg-paper-0 px-4 py-3 text-[13.5px] leading-[19px] text-ink-700 shadow-[0_4px_8px_#0f211c12]">
          Halo! Cukup ketik nominal dan keterangannya, misalnya makan siang 35rb.
        </p>
      </div>

      {pending || error ? (
        <div className="mt-4 px-5">
          {error ? (
            <p
              role="alert"
              className="rounded-[18px] bg-danger-50 px-4 py-3 text-[13px] text-danger-600"
            >
              {error}
            </p>
          ) : null}

          {pending ? (
            <div className="rounded-[18px] border border-line bg-paper-0 p-4 shadow-[0_4px_8px_#0f211c12]">
              <p className="text-[13px] leading-[18px] text-[#586c72]">{pending.message}</p>
              <p className="tabular mt-2 text-[26px] font-extrabold leading-8 tracking-[-0.9px] text-ink-700">
                {pending.draft.type === "income" ? "+" : "\u2212"}
                {formatRupiah(pending.draft.amount)}
              </p>

              {pending.needsCategory ? (
                <div className="mt-3">
                  <p className="text-[12px] font-semibold text-[#586c72]">Pilih kategori</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {categories.data?.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setCategoryId(category.id)}
                        aria-pressed={category.id === categoryId}
                        className={[
                          "flex min-h-11 items-center gap-2 rounded-[12px] border px-3 text-left text-[13px]",
                          category.id === categoryId
                            ? "border-ink-900 font-bold"
                            : "border-line",
                        ].join(" ")}
                      >
                        <CategoryIcon name={category.icon} tile={24} size={13} />
                        <span className="truncate">{category.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-[12px] text-[#586c72]">
                  Kategori: {activeCategory?.name ?? "belum dipilih"}
                </p>
              )}

              <button
                type="button"
                onClick={onConfirm}
                disabled={!categoryId || confirm.isPending}
                className="mt-3 flex h-[46px] w-full items-center justify-center rounded-[16px] bg-ink-900 text-[13.5px] font-bold text-paper-0 disabled:opacity-60"
              >
                {confirm.isPending ? "Menyimpan…" : "Simpan transaksi"}
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="mt-1 h-10 w-full text-[12.5px] font-semibold text-[#586c72]"
              >
                Batal
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="mt-[26px] px-5 text-[13px] leading-4 text-[#586c72]">Coba salah satu contoh</p>

      <div className="mt-3 grid grid-cols-2 gap-3 px-5">
        {EXAMPLES.map((example) => (
          <button
            key={example.title}
            type="button"
            onClick={() => {
              setText(example.text);
              input.current?.focus();
            }}
            className="h-[118px] rounded-[18px] border border-line bg-paper-0 p-[17px] text-left shadow-[0_4px_8px_#0f211c12]"
          >
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-[12px]"
              style={{ backgroundColor: example.tile }}
            >
              <Image src={example.icon} alt="" width={20} height={20} aria-hidden />
            </span>
            <span className="mt-3 block">
              <span className="block text-[14px] font-bold leading-[18px] tracking-[-0.3px] text-ink-700">
                {example.title}
              </span>
              <span className="block text-[12px] leading-[15px] text-[#586c72]">
                {example.note}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mx-5 mt-5 flex min-h-14 items-center gap-2.5 rounded-[14px] bg-[#edfccc] px-4 py-3">
        <Image src="/figma/icon/bulb-sm.svg" alt="" width={18} height={18} aria-hidden className="shrink-0" />
        <p className="flex-1 text-[12.5px] leading-[18px] text-ink-700">
          Angka boleh 35rb atau 35000. Kalau kategorinya belum jelas, aku tanya dulu.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[390px] px-5 pb-[26px]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-14 flex-1 items-center gap-2 rounded-[28px] border border-line bg-paper-0 pl-5 pr-4 shadow-[0_4px_8px_#0f211c12]">
            <input
              ref={input}
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={200}
              placeholder="Contoh: ojek 25rb"
              aria-label="Kalimat transaksi"
              className="min-w-0 flex-1 bg-transparent text-[14px] leading-[18px] text-ink-700 outline-none placeholder:text-[#8d9d96]"
            />
          </div>
          <button
            type="submit"
            aria-label="Kirim"
            disabled={parse.isPending}
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ink-900 text-lime-400 shadow-fab disabled:opacity-60"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M5 12H19M19 12L13 6M19 12L13 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

function clientId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `chat-${Date.now()}`;
}
