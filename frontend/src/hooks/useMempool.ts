import { useState, useCallback } from 'react';
import type { Transaction } from '../types';
import { transactionApi } from '../services/api';

export function useMempool() {
  const [mempool, setMempool] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMempool = useCallback(async () => {
    setLoading(true);
    try {
      const data = await transactionApi.getMempool();
      setMempool(data);
    } finally {
      setLoading(false);
    }
  }, []);

  return { mempool, loading, fetchMempool };
}
