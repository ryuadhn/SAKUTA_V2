import { apiFetch } from "@/lib/api/client";
import type { Wallet, WalletKind, WalletTransfer } from "@/lib/api/types";

export interface WalletCreateInput {
  name: string;
  kind: WalletKind;
  balance: number;
  is_default?: boolean;
}

export interface WalletUpdateInput {
  name?: string;
  kind?: WalletKind;
  is_default?: boolean;
}

export interface TransferCreateInput {
  from_wallet_id: string;
  to_wallet_id: string;
  amount: number;
  note?: string;
}

export function fetchWallets(): Promise<Wallet[]> {
  return apiFetch<Wallet[]>("/wallets");
}

export function createWallet(body: WalletCreateInput): Promise<Wallet> {
  return apiFetch<Wallet>("/wallets", { method: "POST", body: JSON.stringify(body) });
}

export function updateWallet(id: string, body: WalletUpdateInput): Promise<Wallet> {
  return apiFetch<Wallet>(`/wallets/${id}`, { method: "PATCH", body: JSON.stringify(body) });
}

export function deleteWallet(id: string): Promise<void> {
  return apiFetch<void>(`/wallets/${id}`, { method: "DELETE" });
}

export function fetchTransfers(): Promise<WalletTransfer[]> {
  return apiFetch<WalletTransfer[]>("/wallets/transfers");
}

export function createTransfer(body: TransferCreateInput): Promise<WalletTransfer> {
  return apiFetch<WalletTransfer>("/wallets/transfers", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
