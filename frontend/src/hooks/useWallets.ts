import { useState, useCallback } from 'react';
import type { WalletInfo } from '../types';
import { walletApi } from '../services/api';

export function useWallets() {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [newWallet, setNewWallet] = useState<WalletInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWallets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await walletApi.getAll();
      setWallets(data);
      const balanceResults = await Promise.all(
        data.map((w) => walletApi.getBalance(w.address)),
      );
      const balanceMap: Record<string, number> = {};
      balanceResults.forEach((b) => (balanceMap[b.address] = b.balance));
      setBalances(balanceMap);
    } finally {
      setLoading(false);
    }
  }, []);

  const createWallet = useCallback(async () => {
    const wallet = await walletApi.create();
    setNewWallet(wallet);
    await fetchWallets();
    return wallet;
  }, [fetchWallets]);

  const dismissNewWallet = useCallback(() => setNewWallet(null), []);

  return { wallets, balances, loading, fetchWallets, createWallet, newWallet, dismissNewWallet };
}
