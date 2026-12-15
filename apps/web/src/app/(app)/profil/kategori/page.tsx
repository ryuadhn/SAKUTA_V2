"use client";

import { useMemo, useState } from "react";

import { CategoryIcon } from "@/components/app/category-icon";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useArchiveCategory,
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from "@/features/categories/hooks";
import { ApiError } from "@/lib/api/client";
import type { Category, TransactionType } from "@/lib/api/types";

const ICONS = [
  { key: "utensils", label: "Makan" },
  { key: "bus", label: "Transport" },
  { key: "shopping-bag", label: "Belanja" },
  { key: "gamepad", label: "Hiburan" },
  { key: "wallet", label: "Dompet" },
  { key: "hand-coins", label: "Pemasukan" },
  { key: "tag", label: "Lainnya" },
] as const;

const COLORS = ["#106050", "#0E6B57", "#586C72", "#7A5F28", "#B54708", "#B42318"];

export default function KategoriPage() {
  const [kind, setKind] = useState<TransactionType>("expense");
  const categories = useCategories();
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const archiveMut = useArchiveCategory();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<string>("tag");
  const [color, setColor] = useState<string>(COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  const items = useMemo(
    () => (categories.data ?? []).filter((item) => item.kind === kind),
    [categories.data, kind],
  );

  function openNew() {
    setEditing(null);
    setName("");
    setIcon(kind === "income" ? "hand-coins" : "tag");
    setColor(COLORS[0]);
    setError(null);
    setOpen(true);
  }

  function openEdit(item: Category) {
    setEditing(item);
    setName(item.name);
    setIcon(item.icon);
    setColor(item.color);
    setError(null);
    setOpen(true);
  }

  async function onSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Nama kategori wajib diisi.");
      return;
    }
    setError(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, body: { name: trimmed, icon, color } });
      } else {
        await createMut.mutateAsync({ kind, name: trimmed, icon, color });
      }
      setOpen(false);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Gagal menyimpan kategori.");
    }
  }

  async function onArchive() {
    if (!editing) return;
    setError(null);
    try {
      await archiveMut.mutateAsync(editing.id);
      setOpen(false);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Kategori bawaan tidak bisa dihapus.");
    }
  }

  return (
    <div className="pb-6">
      <div className="px-5 pt-5">
        <PageHeader title="Kelola kategori" subtitle="Tambah atau ubah kategori" back />
      </div>

      <div className="mx-5 mt-4 flex rounded-[14px] bg-paper-100 p-1">
        {(["expense", "income"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setKind(tab)}
            className={`flex-1 rounded-[10px] py-2 text-[12px] font-bold transition ${
              kind === tab ? "bg-ink-900 text-lime-400" : "text-slate-600"
            }`}
          >
            {tab === "expense" ? "Pengeluaran" : "Pemasukan"}
          </button>
        ))}
      </div>

      <div className="px-5 pt-4">
        {categories.isPending ? (
          <div className="space-y-2.5">
            <Skeleton className="h-14 w-full rounded-[16px]" />
            <Skeleton className="h-14 w-full rounded-[16px]" />
            <Skeleton className="h-14 w-full rounded-[16px]" />
          </div>
        ) : categories.isError ? (
          <Empty
            title="Kategori gagal dimuat"
            description="Periksa koneksi lalu coba lagi."
            action={
              <Button variant="secondary" size="sm" onClick={() => categories.refetch()}>
                Coba lagi
              </Button>
            }
          />
        ) : items.length === 0 ? (
          <Empty
            title="Belum ada kategori"
            description="Tambahkan kategori pertamamu untuk jenis transaksi ini."
            action={<Button size="sm" onClick={openNew}>Tambah kategori</Button>}
          />
        ) : (
          <div className="divide-y divide-[#eff3ee] overflow-hidden rounded-[18px] border border-line bg-paper-0">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openEdit(item)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-paper-50"
              >
                <CategoryIcon name={item.icon} tile={38} round />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold tracking-[-0.2px] text-ink-700">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {item.is_default ? "Kategori bawaan" : "Kategori kustom"}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-green-600">Ubah</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4">
          <Button full onClick={openNew}>
            Tambah kategori baru
          </Button>
        </div>
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title={editing ? "Ubah kategori" : "Kategori baru"}>
        <div className="space-y-4 pb-2">
          <Field
            label="Nama kategori"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Misal: Kopi & Snack"
            maxLength={40}
          />

          <div>
            <p className="mb-2 text-[11.5px] font-semibold text-slate-600">Pilih ikon</p>
            <div className="grid grid-cols-4 gap-2">
              {ICONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setIcon(opt.key)}
                  className={`flex flex-col items-center gap-1 rounded-[12px] border p-2 text-[10.5px] font-medium ${
                    icon === opt.key ? "border-ink-900 bg-paper-100 text-ink-700" : "border-line text-slate-600"
                  }`}
                >
                  <CategoryIcon name={opt.key} tile={30} round />
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11.5px] font-semibold text-slate-600">Warna aksen</p>
            <div className="flex gap-2.5">
              {COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Warna ${hex}`}
                  onClick={() => setColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`size-7 rounded-full ${color === hex ? "ring-2 ring-ink-900 ring-offset-2" : ""}`}
                />
              ))}
            </div>
          </div>

          {error ? <p className="text-[12px] text-danger-600">{error}</p> : null}

          <div className="flex gap-2 pt-1">
            {editing && !editing.is_default ? (
              <Button variant="secondary" loading={archiveMut.isPending} onClick={onArchive}>
                Arsipkan
              </Button>
            ) : null}
            <Button full loading={createMut.isPending || updateMut.isPending} onClick={onSave}>
              Simpan
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
