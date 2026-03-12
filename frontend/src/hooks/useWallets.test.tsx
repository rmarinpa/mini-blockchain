import { renderHook, act } from '@testing-library/react';
import { useWallets } from './useWallets';
import { walletApi } from '../services/api';
import { vi } from 'vitest';

vi.mock('../services/api', () => ({
  walletApi: {
    getAll: vi.fn(),
    getBalance: vi.fn(),
    create: vi.fn(),
  },
}));

describe('useWallets', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should fetch wallets and balances', async () => {
    const mockWallets = [{ address: 'addr1', publicKey: 'pk1' }];
    (walletApi.getAll as ReturnType<typeof vi.fn>).mockResolvedValue(mockWallets);
    (walletApi.getBalance as ReturnType<typeof vi.fn>).mockResolvedValue({ address: 'addr1', balance: 50 });

    const { result } = renderHook(() => useWallets());
    await act(() => result.current.fetchWallets());

    expect(result.current.wallets).toEqual(mockWallets);
    expect(result.current.balances).toEqual({ addr1: 50 });
  });

  it('should create a wallet', async () => {
    const newWallet = { address: 'new-addr', publicKey: 'pk', privateKey: 'sk' };
    (walletApi.create as ReturnType<typeof vi.fn>).mockResolvedValue(newWallet);
    (walletApi.getAll as ReturnType<typeof vi.fn>).mockResolvedValue([newWallet]);
    (walletApi.getBalance as ReturnType<typeof vi.fn>).mockResolvedValue({ address: 'new-addr', balance: 0 });

    const { result } = renderHook(() => useWallets());
    await act(() => result.current.createWallet());

    expect(result.current.newWallet).toEqual(newWallet);
  });
});
