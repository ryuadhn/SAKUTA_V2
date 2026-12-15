"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthField, usePasswordField } from "@/components/app/auth-field";
import { AuthNote, AuthShell } from "@/components/app/auth-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { ApiError } from "@/lib/api/client";

export default function MasukPage() {
  const { login, status } = useAuth();
  const router = useRouter();
  const password = usePasswordField();

  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFields({});

    if (!email.trim() || !secret) {
      setError("Isi email dan kata sandi dulu ya.");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), secret);
      router.replace("/");
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFields(caught.fields);
      } else {
        setError("Tidak bisa terhubung ke server. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Masuk ke Sakuta"
      subtitle="Lanjutkan mencatat pengeluaranmu."
      note={
        <AuthNote>
          Transaksi hanya tersimpan di perangkat ini, bukan di server. Login tidak menyinkronkan
          transaksi antarperangkat.
        </AuthNote>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <AuthField
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Masukkan email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fields.email}
        />

        <div className="mt-6">
          <AuthField
            label="Kata sandi"
            labelAction={
              <Link href="/masuk" className="text-[13px] font-semibold text-green-600">
                Lupa kata sandi
              </Link>
            }
            name="password"
            type={password.type}
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            error={fields.password}
            trailing={password.trailing}
          />
        </div>

        {error ? (
          <p role="alert" className="mt-4 rounded-[13px] bg-danger-50 px-4 py-2 text-[13px] text-danger-600">
            {error}
          </p>
        ) : null}

        <Button type="submit" full loading={loading} className="mt-6 h-[54px] rounded-[15px] text-[16px]">
          Masuk
        </Button>
      </form>

      <p className="mt-[26px] text-center text-[13px] font-medium leading-5 text-slate-600">
        Belum punya akun?{" "}
        <Link href="/daftar" className="text-[14px] font-bold text-green-600">
          Daftar
        </Link>
      </p>
    </AuthShell>
  );
}
