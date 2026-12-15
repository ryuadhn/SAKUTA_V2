export type TransactionType = "expense" | "income";
export type BudgetState = "aman" | "hampir" | "lewat";

export interface User {
  id: string;
  email: string;
  display_name: string;
}

export interface Prefs {
  reminder_enabled: boolean;
  budget_alert_enabled: boolean;
  monthly_summary_enabled: boolean;
  number_format: string;
}

export interface Me extends User {
  prefs: Prefs;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: User;
}

export interface Category {
  id: string;
  kind: TransactionType;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  is_default: boolean;
}

export interface CategoryBrief {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryBrief;
  wallet_id?: string | null;
  note: string | null;
  occurred_at: string;
  source: "manual" | "chat";
  created_at: string;
}

export interface TransactionPage {
  items: Transaction[];
  next_cursor: string | null;
}

export interface TransactionInput {
  client_id: string;
  type: TransactionType;
  amount: number;
  category_id: string;
  wallet_id?: string | null;
  note?: string | null;
  occurred_at: string;
}

export interface BudgetItem {
  category_id: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  amount: number;
  spent: number;
  remaining: number;
  percent: number;
  state: BudgetState;
}

export interface BudgetList {
  month: string;
  total_amount: number;
  total_spent: number;
  items: BudgetItem[];
}

export interface DailyPoint {
  date: string;
  expense: number;
}

export interface BudgetSnapshot {
  total: number;
  spent: number;
  percent: number;
}

export interface Summary {
  month: string;
  income: number;
  expense: number;
  balance: number;
  budget: BudgetSnapshot;
  daily: DailyPoint[];
  recent: Transaction[];
}

export interface CategorySlice {
  category_id: string;
  name: string;
  color: string;
  icon: string;
  amount: number;
  percent: number;
  count: number;
}

export interface Monthly {
  month: string;
  label: string;
  income: number;
  expense: number;
  balance: number;
  used_percent_of_income: number;
  daily_average: number;
  transaction_count: number;
  categories: CategorySlice[];
}

export interface TrendPoint {
  month: string;
  expense: number;
}

export interface Analysis {
  months: TrendPoint[];
  top_category: CategorySlice | null;
  transaction_count: number;
}

export interface ChatDraft {
  type: TransactionType;
  amount: number;
  category_id: string | null;
  note: string | null;
  occurred_at: string;
  confidence: "tinggi" | "rendah";
}

export interface ChatParseResponse {
  draft: ChatDraft;
  needs_category: boolean;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export type WalletKind = "cash" | "bank" | "ewallet";

export interface Wallet {
  id: string;
  name: string;
  kind: WalletKind;
  balance: number;
  is_default: boolean;
  created_at: string;
}

export interface WalletTransfer {
  id: string;
  from_wallet_id: string;
  to_wallet_id: string;
  amount: number;
  note: string | null;
  occurred_at: string;
}

export interface SavingGoal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  created_at: string;
}
