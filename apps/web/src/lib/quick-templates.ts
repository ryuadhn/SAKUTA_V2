import type { TransactionType } from "@/lib/api/types";

export interface QuickTemplate {
  id: string;
  label: string;
  type: TransactionType;
  amount: number;
  note: string;
  recurring?: boolean;
}

const STORAGE_KEY = "sakuta:quick-templates:v1";

const DEFAULT_TEMPLATES: QuickTemplate[] = [
  { id: "tpl-kopi", label: "Kopi", type: "expense", amount: 20_000, note: "Kopi" },
  { id: "tpl-makan", label: "Makan", type: "expense", amount: 25_000, note: "Makan siang" },
  { id: "tpl-parkir", label: "Parkir", type: "expense", amount: 2_000, note: "Parkir" },
  { id: "tpl-kos", label: "Kos (Rutin)", type: "expense", amount: 1_500_000, note: "Bayar kos bulanan", recurring: true },
];

export function loadQuickTemplates(): QuickTemplate[] {
  if (typeof window === "undefined") return DEFAULT_TEMPLATES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TEMPLATES;
    const parsed = JSON.parse(raw) as QuickTemplate[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_TEMPLATES;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export function saveQuickTemplate(template: Omit<QuickTemplate, "id">): QuickTemplate[] {
  const current = loadQuickTemplates();
  const next: QuickTemplate[] = [
    { ...template, id: `tpl-${Date.now()}` },
    ...current.filter((t) => t.label.toLowerCase() !== template.label.toLowerCase()),
  ].slice(0, 12);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan kuota penyimpanan penuh
    }
  }
  return next;
}
