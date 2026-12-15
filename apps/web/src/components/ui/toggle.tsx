interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled = false }: ToggleProps) {
  return (
    <label
      className={[
        "flex min-h-14 cursor-pointer items-center gap-3 py-1",
        disabled ? "opacity-60" : "",
      ].join(" ")}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-ink-900">{label}</span>
        {description ? (
          <span className="block text-[13px] text-slate-500">{description}</span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={[
          "relative h-7 w-12 shrink-0 rounded-full transition-colors",
          checked ? "bg-green-600" : "bg-sage-300",
        ].join(" ")}
      >
        <span
          aria-hidden
          className={[
            "absolute top-1 size-5 rounded-full bg-paper-0 transition-[left]",
            checked ? "left-6" : "left-1",
          ].join(" ")}
        />
      </button>
    </label>
  );
}
