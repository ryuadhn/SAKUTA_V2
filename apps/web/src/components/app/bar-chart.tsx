import type { DailyPoint } from "@/lib/api/types";
import { formatRupiah } from "@/lib/money";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

interface BarChartProps {
  points: DailyPoint[];
}

export function BarChart({ points }: BarChartProps) {
  const max = Math.max(...points.map((point) => point.expense), 1);
  const total = points.reduce((sum, point) => sum + point.expense, 0);
  const average = points.length > 0 ? Math.round(total / points.length) : 0;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[14px] font-bold tracking-[-0.25px] text-ink-700">Pengeluaran 7 hari</p>
          <p className="text-[11px] text-slate-500">Rata-rata {formatRupiah(average)}/hari</p>
        </div>
        <span className="rounded-[7px] bg-lime-400 px-[7px] py-[5px] text-[10px] font-bold text-ink-900">
          7 hari
        </span>
      </div>

      <div
        role="img"
        aria-label="Grafik pengeluaran tujuh hari terakhir"
        className="flex h-[58px] items-end gap-2 pt-2"
      >
        {points.map((point) => {
          const height = Math.max(Math.round((point.expense / max) * 52), 4);
          const isToday = point.date === today;
          return (
            <div key={point.date} className="flex flex-1 items-end justify-center">
              <div
                title={`${dayLabel(point.date)}: ${formatRupiah(point.expense)}`}
                style={{ height: `${height}px` }}
                className={[
                  "w-full rounded-t-[5px] transition-[height] duration-300",
                  isToday ? "bg-lime-400" : "bg-sage-300",
                ].join(" ")}
              />
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 pt-1">
        {points.map((point) => {
          const isToday = point.date === today;
          return (
            <span
              key={point.date}
              className={[
                "flex-1 text-center text-[11px]",
                isToday ? "font-bold text-green-600" : "font-medium text-slate-500",
              ].join(" ")}
            >
              {dayLabel(point.date)}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function dayLabel(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return DAY_LABELS[parsed.getUTCDay()];
}
