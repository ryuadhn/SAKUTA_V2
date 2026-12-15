import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink-900 text-paper-0 active:bg-ink-900/90 disabled:bg-ink-900/60",
  secondary: "bg-paper-0 text-ink-700 shadow-card active:bg-paper-50",
  ghost: "text-ink-700 active:bg-paper-100",
  danger: "bg-danger-50 text-danger-600 active:bg-danger-50/80",
};

const SIZES: Record<Size, string> = {
  md: "h-[46px] px-5 text-[15px] font-bold tracking-[-0.2px]",
  sm: "h-10 px-4 text-[13px] font-semibold",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  full?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  full = false,
  loading = false,
  icon,
  className = "",
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-control transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-70",
        VARIANTS[variant],
        SIZES[size],
        full ? "w-full" : "",
        className,
      ].join(" ")}
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
