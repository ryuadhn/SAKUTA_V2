import { ChevronLeft, ChevronRight } from "lucide-react";

import { addMonths, currentMonth, monthLabel, shortMonthLabel } from "@/lib/period";

interface MonthSwitcherProps {
  month: string;
  onChange: (month: string) => void;
  /** Pill "Okt 2026 ▾" ala Figma (node 234:38379), bukan panah kiri-kanan. */
  compact?: boolean;
}

export function MonthSwitcher({ month, onChange, compact = false }: MonthSwitcherProps) {
  if (compact) return <CompactSwitcher month={month} onChange={onChange} />;

  const isCurrent = month === currentMonth();

  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={() => onChange(addMonths(month, -1))}
        aria-label="Bulan sebelumnya"
        className="flex size-11 items-center justify-center rounded-full text-slate-500 hover:bg-paper-0"
      >
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <p aria-live="polite" className="text-[15px] font-medium text-ink-900">
        {monthLabel(month)}
      </p>
      <button
        type="button"
        onClick={() => onChange(addMonths(month, 1))}
        aria-label="Bulan berikutnya"
        disabled={isCurrent}
        className="flex size-11 items-center justify-center rounded-full text-slate-500 hover:bg-paper-0 disabled:opacity-30"
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}

/** Rentang pilihan: 12 bulan ke belakang sampai bulan ini. */
const MONTHS_BACK = 12;

function CompactSwitcher({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  const current = currentMonth();
  const options = Array.from({ length: MONTHS_BACK }, (_, index) =>
    addMonths(current, -(MONTHS_BACK - 1 - index)),
  );

  return (
    <div className="relative flex h-11 w-[104px] items-center justify-center rounded-control border border-line bg-paper-0">
      <span aria-hidden className="text-[12px] font-semibold tracking-[-0.9px] text-ink-700">
        {shortMonthLabel(month)} {month.slice(0, 4)} &#9662;
      </span>
      <select
        aria-label="Pilih bulan"
        value={month}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {monthLabel(option)}
          </option>
        ))}
      </select>
    </div>
  );
}
