import { useState, useCallback, useRef } from 'react';
import type { MiningEvent, Block } from '../types';

export function useMining() {
  const [isMining, setIsMining] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [hash, setHash] = useState('');
  const [result, setResult] = useState<Block | null>(null);
  const [error, setError] = useState('');
  const eventSourceRef = useRef<EventSource | null>(null);

  const startMining = useCallback((address: string) => {
    setIsMining(true);
    setResult(null);
    setError('');
    setNonce(0);
    setHash('');

    const es = new EventSource(`http://localhost:3001/api/blockchain/mine/${address}`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      const data: MiningEvent = JSON.parse(event.data);

      if (data.type === 'mining') {
        setNonce(data.nonce);
        setHash(data.hash);
      } else if (data.type === 'block-mined') {
        setResult(data.block || null);
        setIsMining(false);
        es.close();
      }
    };

    es.onerror = () => {
      setError('Mining failed or connection lost');
      setIsMining(false);
      es.close();
    };
  }, []);

  const stopMining = useCallback(() => {
    eventSourceRef.current?.close();
    setIsMining(false);
  }, []);

  return { isMining, nonce, hash, result, error, startMining, stopMining };
}
