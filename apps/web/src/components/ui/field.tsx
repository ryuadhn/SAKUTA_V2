import { useId, type InputHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  prefix?: string;
}

export function Field({ label, hint, error, prefix, className = "", id, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-[13px] font-medium text-slate-500">
        {label}
      </label>
      <div
        className={[
          "flex items-center gap-2 rounded-control border bg-paper-0 px-4",
          error ? "border-danger-600" : "border-sage-300 focus-within:border-green-500",
        ].join(" ")}
      >
        {prefix ? <span className="text-[15px] text-slate-500">{prefix}</span> : null}
        <input
          {...props}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            "h-[50px] w-full bg-transparent text-[17px] text-ink-900 outline-none placeholder:text-slate-500/60",
            "tabular",
            className,
          ].join(" ")}
        />
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-[13px] text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-[13px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
