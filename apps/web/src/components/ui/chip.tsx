import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Chip({ active = false, className = "", type = "button", ...props }: ChipProps) {
  return (
    <button
      {...props}
      type={type}
      aria-pressed={active}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm transition-colors",
        active
          ? "bg-ink-900 text-paper-0"
          : "border border-sage-300 bg-paper-0 text-ink-900 hover:bg-paper-50",
        className,
      ].join(" ")}
    />
  );
}
