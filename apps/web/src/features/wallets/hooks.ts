"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createTransfer,
  createWallet,
  deleteWallet,
  fetchTransfers,
  fetchWallets,
  updateWallet,
  type TransferCreateInput,
  type WalletCreateInput,
  type WalletUpdateInput,
} from "./api";

export function useWallets() {
  return useQuery({
    queryKey: ["wallets"],
    queryFn: fetchWallets,
  });
}

export function useTransfers() {
  return useQuery({
    queryKey: ["wallet-transfers"],
    queryFn: fetchTransfers,
  });
}

export function useCreateWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: WalletCreateInput) => createWallet(body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["wallets"] }),
  });
}

export function useUpdateWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: WalletUpdateInput }) => updateWallet(id, body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["wallets"] }),
  });
}

export function useDeleteWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWallet(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["wallets"] }),
  });
}

export function useCreateTransfer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: TransferCreateInput) => createTransfer(body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["wallets"] });
      void client.invalidateQueries({ queryKey: ["wallet-transfers"] });
    },
  });
}
