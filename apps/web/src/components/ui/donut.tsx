interface Slice {
  label: string;
  value: number;
  color: string;
}

interface DonutProps {
  slices: Slice[];
  centerLabel: string;
  centerValue: string;
}

const RADIUS = 58;
const STROKE = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function Donut({ slices, centerLabel, centerValue }: DonutProps) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const summary = slices
    .map((slice) => `${slice.label} ${Math.round((slice.value / (total || 1)) * 100)}%`)
    .join(", ");

  const arcs = slices.reduce<{ slice: (typeof slices)[number]; dash: number; offset: number }[]>(
    (acc, slice) => {
      const previous = acc[acc.length - 1];
      const offset = previous ? previous.offset + previous.dash : 0;
      const dash = (slice.value / (total || 1)) * CIRCUMFERENCE;
      return [...acc, { slice, dash, offset }];
    },
    [],
  );

  return (
    <div className="relative flex size-40 items-center justify-center">
      <svg
        viewBox="0 0 160 160"
        role="img"
        aria-label={total > 0 ? `Komposisi pengeluaran: ${summary}` : "Belum ada pengeluaran"}
        className="size-40 -rotate-90"
      >
        <circle cx="80" cy="80" r={RADIUS} fill="none" stroke="var(--sakuta-paper-50)" strokeWidth={STROKE} />
        {arcs.map(({ slice, dash, offset }) => (
          <circle
            key={slice.label}
            cx="80"
            cy="80"
            r={RADIUS}
            fill="none"
            stroke={slice.color}
            strokeWidth={STROKE}
            strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-[11px] uppercase tracking-wide text-slate-500">{centerLabel}</span>
        <span className="tabular text-[17px] font-semibold text-ink-900">{centerValue}</span>
      </div>
    </div>
  );
}
