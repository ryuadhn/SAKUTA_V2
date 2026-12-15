interface Segment {
  label: string;
  value: number;
  color: string;
}

interface CategoryDonutProps {
  segments: Segment[];
  centerValue: string;
  centerLabel: string;
}

const SIZE = 78;
const RADIUS = 33;
const STROKE = 8;
const CIRC = 2 * Math.PI * RADIUS;

/** Cincin tipis ala hero Laporan (Figma node 2507:212). */
export function CategoryDonut({ segments, centerValue, centerLabel }: CategoryDonutProps) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;

  const arcs = segments.reduce<{ segment: Segment; dash: number; offset: number }[]>(
    (list, segment) => {
      const previous = list[list.length - 1];
      const offset = previous ? previous.offset + previous.dash : 0;
      return [...list, { segment, dash: (segment.value / total) * CIRC, offset }];
    },
    [],
  );

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`Komposisi pengeluaran: ${segments
          .map((segment) => `${segment.label} ${Math.round((segment.value / total) * 100)}%`)
          .join(", ")}`}
        className="-rotate-90"
        width={SIZE}
        height={SIZE}
      >
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="#1e4a3e" strokeWidth={STROKE} />
        {arcs.map(({ segment, dash, offset }) => (
          <circle
            key={segment.label}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={segment.color}
            strokeWidth={STROKE}
            strokeDasharray={`${Math.max(dash - 2, 0.5)} ${CIRC}`}
            strokeDashoffset={-offset}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[17px] font-extrabold leading-none tracking-[-0.6px] text-paper-0">
          {centerValue}
        </span>
        <span className="mt-[3px] text-[8px] font-semibold text-sage-500">{centerLabel}</span>
      </div>
    </div>
  );
}
