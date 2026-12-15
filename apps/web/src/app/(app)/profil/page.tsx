"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { MenuRow } from "@/components/app/menu-row";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";
import { useChangePassword, useProfile, useUpdateName } from "@/features/me/hooks";
import { ApiError } from "@/lib/api/client";

export default function ProfilPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const profile = useProfile();
  const rename = useUpdateName();
  const password = useChangePassword();

  const [name, setName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [about, setAbout] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const displayName = profile.data?.display_name ?? user?.display_name ?? "Sakuta";
  const email = profile.data?.email ?? user?.email ?? "";

  async function saveName() {
    if (!name.trim()) return;
    await rename.mutateAsync(name.trim()).catch(() => undefined);
    setEditingName(false);
  }

  async function savePassword() {
    setMessage(null);
    try {
      await password.mutateAsync({ current, next });
      setChangingPassword(false);
      setCurrent("");
      setNext("");
      setMessage("Kata sandi sudah diganti.");
    } catch (caught) {
      setMessage(caught instanceof ApiError ? caught.message : "Gagal mengganti kata sandi.");
    }
  }

  async function onLogout() {
    await logout();
    router.replace("/masuk");
  }

  return (
    <div className="pb-4">
      <div className="px-5 pt-5">
        <PageHeader large title="Profil" subtitle="Pengaturan dan preferensi" />
      </div>

      <section aria-label="Identitas" className="relative mx-5 mt-[26px] h-[82px] overflow-hidden rounded-[20px] bg-ink-900">
        <Image
          src="/figma/brand/flower-soft.svg"
          alt=""
          width={180}
          height={180}
          aria-hidden
          className="pointer-events-none absolute left-[255px] top-[-80px]"
        />
        <Image
          src="/figma/brand/flower-big.svg"
          alt=""
          width={128}
          height={128}
          aria-hidden
          className="pointer-events-none absolute left-[281px] top-[-54px]"
        />
        <Image
          src="/figma/brand/flower-core.svg"
          alt=""
          width={33}
          height={33}
          aria-hidden
          className="pointer-events-none absolute left-[328px] top-[-7px]"
        />

        <span
          aria-hidden
          className="absolute left-[18px] top-[19px] flex size-11 items-center justify-center rounded-[14px] bg-lime-400 text-[19px] font-extrabold text-ink-900"
        >
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <div className="absolute left-[74px] top-6 w-[150px]">
          {profile.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-2.5 w-36" />
            </div>
          ) : (
            <>
              <p className="truncate text-[15px] font-bold tracking-[-0.4px] text-paper-0">
                {displayName}
              </p>
              <p className="truncate text-[10px] font-medium text-sage-500">{email}</p>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setName(displayName);
            setEditingName(true);
          }}
          aria-label="Edit profil"
          className="absolute left-[296px] top-[27px] flex size-[30px] items-center justify-center rounded-[10px] bg-[#173e33]"
        >
          <Image src="/figma/icon/pencil-dark.svg" alt="" width={15} height={15} aria-hidden />
        </button>
      </section>

      <p className="mt-4 px-6 text-[10px] font-bold tracking-[0.7px] text-slate-600">
        Akun dan dukungan
      </p>

      <div className="mx-5 mt-[10px] divide-y divide-[#eff3ee] overflow-hidden rounded-[18px] border border-line bg-paper-0">
        <MenuRow
          title="Edit profil"
          description="Nama, foto, dan email"
          icon="/figma/icon/pencil.svg"
          tile="#d7ff52"
          onClick={() => {
            setName(displayName);
            setEditingName(true);
          }}
        />
        <MenuRow
          title="Kelola kategori"
          description="Tambah, ubah, atau arsipkan"
          icon="/figma/icon/tag.svg"
          href="/profil/kategori"
        />
        <MenuRow
          title="Dompet & transfer"
          description="Tunai, bank, dan e-wallet"
          icon="/figma/icon/wallet.svg"
          href="/dompet"
        />
        <MenuRow
          title="Target tabungan"
          description="Rencana dana dan progres"
          icon="/figma/icon/bag.svg"
          href="/target"
        />
        <MenuRow
          title="Pengaturan"
          description="Preferensi dan tampilan"
          icon="/figma/icon/settings.svg"
          onClick={() => setChangingPassword(true)}
        />
        <MenuRow
          title="Bantuan"
          description="Panduan pakai dan kontak"
          icon="/figma/icon/help.svg"
          href="https://github.com"
        />
        <MenuRow
          title="Tentang aplikasi"
          description="Versi 0.1.0"
          icon="/figma/icon/info.svg"
          onClick={() => setAbout(true)}
        />
      </div>

      <div className="px-5 pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#f7e6d2] text-[12.5px] font-bold tracking-[-0.25px] text-[#7a5f28]"
        >
          <Image src="/figma/icon/arrow-in.svg" alt="" width={16} height={16} aria-hidden />
          Keluar dari akun
        </button>
      </div>

      {message ? (
        <p role="status" className="mx-5 mt-3 rounded-[12px] bg-paper-0 px-3 py-2 text-[12px] text-slate-600">
          {message}
        </p>
      ) : null}

      <Sheet open={editingName} onClose={() => setEditingName(false)} title="Edit profil">
        <div className="space-y-4 pb-2">
          <Field
            label="Nama tampilan"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
          />
          <Button full loading={rename.isPending} onClick={saveName}>
            Simpan nama
          </Button>
        </div>
      </Sheet>

      <Sheet open={changingPassword} onClose={() => setChangingPassword(false)} title="Ganti kata sandi">
        <div className="space-y-4 pb-2">
          <Field
            label="Kata sandi sekarang"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
          />
          <Field
            label="Kata sandi baru"
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            hint="Minimal 8 karakter."
          />
          <Button full loading={password.isPending} onClick={savePassword}>
            Simpan kata sandi
          </Button>
        </div>
      </Sheet>

      <Sheet open={about} onClose={() => setAbout(false)} title="Tentang Sakuta">
        <div className="space-y-2 pb-2 text-[13px] leading-6 text-slate-600">
          <p>Sakuta versi 0.1.0.</p>
          <p>
            Pencatat keuangan pribadi untuk pengguna Indonesia. Nominal selalu bilangan bulat
            rupiah, waktu disimpan dalam UTC dan ditampilkan dalam WIB.
          </p>
        </div>
      </Sheet>
    </div>
  );
}
