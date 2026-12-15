type State = "aman" | "hampir" | "lewat";

const FILL: Record<State, string> = {
  aman: "bg-green-600",
  hampir: "bg-warn-600",
  lewat: "bg-danger-600",
};

interface ProgressBarProps {
  percent: number;
  state?: State;
  /** Figma: track hijau gelap, isi lime. Dipakai di kartu budget. */
  tone?: "lime" | "solid";
  label?: string;
}

export function ProgressBar({ percent, state = "aman", tone = "lime", label }: ProgressBarProps) {
  const width = Math.min(Math.max(percent, 0), 100);

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label={label ?? "Pemakaian budget"}
      className={[
        "h-2 w-full overflow-hidden rounded-full",
        tone === "lime" ? "bg-green-600" : "bg-paper-100",
      ].join(" ")}
    >
      <div
        className={[
          "h-full rounded-full transition-[width] duration-300",
          tone === "lime" ? "bg-lime-400" : FILL[state],
        ].join(" ")}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
