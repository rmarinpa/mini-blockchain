import { renderHook, act } from '@testing-library/react';
import { useBlockchain } from './useBlockchain';
import { blockchainApi } from '../services/api';
import { vi } from 'vitest';

vi.mock('../services/api', () => ({
  blockchainApi: {
    getChain: vi.fn(),
    validate: vi.fn(),
  },
}));

describe('useBlockchain', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should fetch chain', async () => {
    const mockChain = [{ index: 0, hash: 'abc', previousHash: '0', nonce: 0, timestamp: 0, transactions: [] }];
    (blockchainApi.getChain as ReturnType<typeof vi.fn>).mockResolvedValue(mockChain);

    const { result } = renderHook(() => useBlockchain());
    await act(() => result.current.fetchChain());

    expect(result.current.chain).toEqual(mockChain);
    expect(result.current.loading).toBe(false);
  });

  it('should validate chain', async () => {
    (blockchainApi.validate as ReturnType<typeof vi.fn>).mockResolvedValue({ isValid: true });

    const { result } = renderHook(() => useBlockchain());
    await act(() => result.current.validateChain());

    expect(result.current.validation).toEqual({ isValid: true });
  });
});
