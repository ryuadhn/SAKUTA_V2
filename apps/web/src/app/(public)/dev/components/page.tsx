"use client";

import { Plus, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Donut } from "@/components/ui/donut";
import { Empty } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { TextArea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { formatRupiah } from "@/lib/money";

export default function ComponentsPage() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(true);
  const [segment, setSegment] = useState<"all" | "expense" | "income">("all");

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-5 py-10">
      <header className="space-y-1">
        <Link href="/" className="text-[13px] font-medium text-green-600">
          ← Kembali
        </Link>
        <h1 className="text-[26px] font-semibold">Inventaris komponen</h1>
        <p className="text-[15px] text-slate-500">
          Halaman bantu untuk memeriksa setiap keadaan primitif UI.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Tombol</h2>
        <div className="flex flex-wrap gap-2">
          <Button>Simpan</Button>
          <Button variant="secondary">Batal</Button>
          <Button variant="ghost">Lewati</Button>
          <Button variant="danger">Hapus</Button>
          <Button loading>Memuat</Button>
          <Button disabled>Nonaktif</Button>
          <Button icon={<Plus className="size-4" aria-hidden />}>Tambah</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Chip & segmented</h2>
        <div className="flex flex-wrap gap-2">
          <Chip active={active} onClick={() => setActive((value) => !value)}>
            Aktif
          </Chip>
          <Chip>Pasif</Chip>
        </div>
        <Segmented
          value={segment}
          onChange={setSegment}
          options={[
            { value: "all", label: "Semua" },
            { value: "expense", label: "Keluar" },
            { value: "income", label: "Masuk" },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Progress</h2>
        <ProgressBar percent={35} state="aman" label="Aman" />
        <ProgressBar percent={85} state="hampir" label="Hampir" />
        <ProgressBar percent={120} state="lewat" label="Lewat" />
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Form</h2>
        <Field label="Nominal" prefix="Rp" placeholder="0" hint={formatRupiah(35000)} />
        <Field label="Email" error="Format email belum benar." defaultValue="salah@" />
        <TextArea label="Catatan" placeholder="Opsional" hint="0/200" />
        <Toggle checked={active} onChange={setActive} label="Pengingat" description="Contoh toggle." />
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Data</h2>
        <Donut
          slices={[
            { label: "Makanan", value: 600_000, color: "#176B5B" },
            { label: "Transportasi", value: 300_000, color: "#ABC3B6" },
            { label: "Hiburan", value: 100_000, color: "#D7FF52" },
          ]}
          centerLabel="Terpakai"
          centerValue={formatRupiah(1_000_000)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <p className="text-[13px] text-slate-500">Kartu isi</p>
            <p className="tabular text-[20px] font-semibold">{formatRupiah(2_500_000)}</p>
          </Card>
          <Skeleton className="h-20 w-full" />
        </div>
        <Empty
          icon={<Wallet className="size-5" aria-hidden />}
          title="Belum ada transaksi"
          description="Keadaan kosong selalu punya jalan keluar."
          action={<Button size="sm">Catat sekarang</Button>}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Sheet</h2>
        <Button onClick={() => setOpen(true)}>Buka sheet</Button>
        <Sheet open={open} onClose={() => setOpen(false)} title="Contoh sheet">
          <p className="text-[15px] text-slate-500">
            Sheet menangkap fokus, menutup dengan Escape, dan mengembalikan fokus.
          </p>
          <Button full className="mt-4" onClick={() => setOpen(false)}>
            Tutup
          </Button>
        </Sheet>
      </section>
    </div>
  );
}
