import type { Transaction } from "@/lib/api/types";
import { formatDate } from "@/lib/period";

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildTransactionsCsv(items: Transaction[]): string {
  const header = ["Tanggal", "Jenis", "Kategori", "Nominal (IDR)", "Catatan"];
  const rows = items.map((item) => [
    formatDate(item.occurred_at),
    item.type === "income" ? "Pemasukan" : "Pengeluaran",
    item.category.name,
    String(item.amount),
    item.note ?? "",
  ]);
  const lines = [header, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadTransactionsCsv(items: Transaction[], filename: string): void {
  const csv = buildTransactionsCsv(items);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
