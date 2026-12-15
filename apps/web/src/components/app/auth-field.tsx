"use client";

import Image from "next/image";
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

interface AuthFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  /** Tautan kecil di kanan label, mis. "Lupa kata sandi". */
  labelAction?: ReactNode;
  error?: string;
  /** Elemen di sisi kanan input, mis. tombol tampilkan kata sandi. */
  trailing?: ReactNode;
}

/**
 * Input ala Figma (node 234:38917): tinggi 56, radius 13, border #e2e8e3,
 * label 13px semibold di atas.
 */
export function AuthField({ label, labelAction, error, trailing, className = "", id, ...props }: AuthFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div>
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={inputId} className="text-[13px] font-semibold leading-5 text-ink-700">
            {label}
          </label>
          {labelAction}
        </div>
      ) : null}
      <div
        className={[
          "flex h-14 items-center gap-1 rounded-[13px] border bg-paper-0 pl-[17px] pr-[5px]",
          label ? "mt-2" : "",
          error ? "border-danger-600" : "border-line focus-within:border-green-500",
        ].join(" ")}
      >
        <input
          {...props}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={[
            "h-full min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink-700 outline-none",
            "placeholder:font-medium placeholder:text-slate-500",
            className,
          ].join(" ")}
        />
        {trailing}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-[12px] text-danger-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Tombol mata untuk input kata sandi; area sentuh 44px sesuai Figma. */
export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
      aria-pressed={shown}
      className="flex size-11 shrink-0 items-center justify-center"
    >
      <Image src="/figma/icon/eye.svg" alt="" width={18} height={18} aria-hidden />
    </button>
  );
}

/** Cek kata sandi tampil/sembunyi untuk dipakai halaman. */
export function usePasswordField() {
  const [shown, setShown] = useState(false);
  return {
    type: shown ? ("text" as const) : ("password" as const),
    trailing: <PasswordToggle shown={shown} onToggle={() => setShown((value) => !value)} />,
  };
}
