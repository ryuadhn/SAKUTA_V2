const numberFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 35000 -> "Rp35.000". Nominal selalu bilangan bulat rupiah. */
export function formatRupiah(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}Rp${numberFormatter.format(Math.abs(safe))}`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value));
}

/** "35rb", "35.000", "Rp 35.000", "2,5jt" -> nominal rupiah. */
export function parseAmountInput(raw: string): number | null {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/rp\.?/g, "")
    .replace(/\s+/g, "");
  if (!text) return null;

  // Pemisah ribuan berulang: 1.250.000 atau 1,250,000.
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(text)) {
    const grouped = Number(text.replace(/[.,]/g, ""));
    return grouped > 0 && grouped <= MAX_AMOUNT ? grouped : null;
  }

  const match = /^(\d+(?:[.,]\d+)?)(rb|ribu|k|jt|juta)?$/.exec(text);
  if (!match) return null;

  const digits = match[1];
  const unit = match[2];
  let value: number;

  if (unit) {
    const base = Number(digits.replace(/\./g, "").replace(",", "."));
    value = base * (unit === "jt" || unit === "juta" ? 1_000_000 : 1_000);
  } else {
    value = Number(digits.replace(",", "."));
  }

  if (!Number.isFinite(value) || value <= 0 || value > MAX_AMOUNT) return null;
  return Math.round(value);
}

export const QUICK_AMOUNTS = [10_000, 25_000, 50_000, 100_000] as const;

export const MAX_AMOUNT = 999_999_999_999;
