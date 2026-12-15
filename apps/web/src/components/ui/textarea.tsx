import { useId, type TextareaHTMLAttributes } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextArea({ label, hint, error, className = "", id, ...props }: TextAreaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-[13px] font-medium text-slate-500">
        {label}
      </label>
      <textarea
        {...props}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          "min-h-[92px] w-full resize-none rounded-control border bg-paper-0 px-4 py-3 text-[15px] text-ink-900 outline-none",
          error ? "border-danger-600" : "border-sage-300 focus:border-green-500",
          className,
        ].join(" ")}
      />
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="text-[13px] text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-[13px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
