import { useState, useCallback } from 'react';
import type { Block, ChainValidation } from '../types';
import { blockchainApi } from '../services/api';

export function useBlockchain() {
  const [chain, setChain] = useState<Block[]>([]);
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState<ChainValidation | null>(null);

  const fetchChain = useCallback(async () => {
    setLoading(true);
    try {
      const data = await blockchainApi.getChain();
      setChain(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const validateChain = useCallback(async () => {
    const result = await blockchainApi.validate();
    setValidation(result);
    return result;
  }, []);

  return { chain, loading, fetchChain, validation, validateChain };
}
