import Link from "next/link";

import { formatRupiah } from "@/lib/money";
import { dayKey, dayLabel } from "@/lib/period";

import { CategoryIcon } from "./category-icon";

interface TransactionRowProps {
  transaction: {
    id: string;
    type: "expense" | "income";
    amount: number;
    note: string | null;
    occurred_at: string;
    category: { name: string; icon: string; color: string };
  };
}

/** Riwayat Figma (node 234:39019): tile bulat 32, warna per jenis, glif putih. */
const TILE_FILL = { expense: "#ae3a3a", income: "#176b5b" } as const;

export function TransactionRow({ transaction }: TransactionRowProps) {
  const income = transaction.type === "income";
  const when = dayLabel(dayKey(transaction.occurred_at));

  return (
    <Link
      href={`/transaksi/${transaction.id}`}
      className="flex h-[60px] items-center gap-[11px] px-4 transition-colors hover:bg-paper-50"
    >
      <CategoryIcon
        name={transaction.category.icon}
        color={TILE_FILL[transaction.type]}
        tile={32}
        round
        glyphClassName="brightness-0 invert"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-bold leading-[18px] tracking-[-0.25px] text-ink-700">
          {transaction.note ?? transaction.category.name}
        </span>
        <span className="block truncate text-[10.5px] font-medium leading-4 text-[#64746c]">
          {transaction.category.name} · {when}
        </span>
      </span>
      <span
        className={[
          "tabular shrink-0 text-right text-[13px] font-bold tracking-[-0.3px]",
          income ? "text-green-600" : "text-ink-700",
        ].join(" ")}
      >
        {income ? "+" : "\u2212"}
        {formatRupiah(transaction.amount)}
      </span>
    </Link>
  );
}
