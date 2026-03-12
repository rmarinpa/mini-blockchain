import axios from 'axios';
import type { Block, WalletInfo, WalletBalance, Transaction, ChainValidation } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

export const blockchainApi = {
  getChain: () => api.get<Block[]>('/blockchain').then((r) => r.data),
  validate: () => api.get<ChainValidation>('/blockchain/validate').then((r) => r.data),
};

export const walletApi = {
  create: () => api.post<WalletInfo>('/wallets').then((r) => r.data),
  getAll: () => api.get<WalletInfo[]>('/wallets').then((r) => r.data),
  getBalance: (address: string) =>
    api.get<WalletBalance>(`/wallets/${address}/balance`).then((r) => r.data),
};

export const transactionApi = {
  create: (data: { fromAddress: string; toAddress: string; amount: number; privateKey: string }) =>
    api.post<Transaction>('/transactions', data).then((r) => r.data),
  getMempool: () => api.get<Transaction[]>('/transactions/mempool').then((r) => r.data),
};
