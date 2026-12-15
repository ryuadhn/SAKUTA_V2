"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthField, usePasswordField } from "@/components/app/auth-field";
import { AuthShell } from "@/components/app/auth-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { ApiError } from "@/lib/api/client";

export default function DaftarPage() {
  const { register, status } = useAuth();
  const router = useRouter();
  const password = usePasswordField();
  const confirm = usePasswordField();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [repeat, setRepeat] = useState("");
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

    if (!displayName.trim()) {
      setFields({ display_name: "Nama tidak boleh kosong." });
      return;
    }
    if (!email.trim()) {
      setFields({ email: "Email tidak boleh kosong." });
      return;
    }
    if (secret.length < 8) {
      setFields({ password: "Kata sandi minimal 8 karakter." });
      return;
    }
    if (secret !== repeat) {
      setFields({ confirm: "Kata sandi belum sama." });
      return;
    }

    setLoading(true);
    try {
      await register(displayName.trim(), email.trim(), secret);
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
    <AuthShell title="Buat akun" subtitle="Mulai mencatat dari nol, tanpa ribet.">
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <AuthField
          label="Nama"
          name="display_name"
          autoComplete="given-name"
          placeholder="Nama panggilanmu"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          error={fields.display_name}
        />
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

        <div>
          <AuthField
            label="Kata sandi"
            name="password"
            type={password.type}
            autoComplete="new-password"
            placeholder="Buat kata sandi"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            error={fields.password}
            trailing={password.trailing}
          />
          <p className="mt-2 text-[12px] font-medium text-slate-600">Gunakan minimal 8 karakter.</p>
        </div>

        <AuthField
          label="Konfirmasi kata sandi"
          name="confirm"
          type={confirm.type}
          autoComplete="new-password"
          placeholder="Ulangi kata sandi"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          error={fields.confirm}
          trailing={confirm.trailing}
        />

        {error ? (
          <p role="alert" className="rounded-[13px] bg-danger-50 px-4 py-2 text-[13px] text-danger-600">
            {error}
          </p>
        ) : null}

        <Button type="submit" full loading={loading} className="h-[54px] rounded-[15px] text-[16px]">
          Buat akun
        </Button>
      </form>

      <p className="mt-[26px] text-center text-[13px] font-medium leading-5 text-slate-600">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="text-[14px] font-bold text-green-600">
          Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
