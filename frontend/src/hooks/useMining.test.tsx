import { renderHook, act } from '@testing-library/react';
import { useMining } from './useMining';
import { vi } from 'vitest';

describe('useMining', () => {
  let mockEventSource: { onmessage: ((event: { data: string }) => void) | null; onerror: (() => void) | null; close: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockEventSource = {
      onmessage: null,
      onerror: null,
      close: vi.fn(),
    };
    vi.stubGlobal('EventSource', function () { return mockEventSource; });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should start mining and update nonce', () => {
    const { result } = renderHook(() => useMining());

    act(() => result.current.startMining('test-address'));
    expect(result.current.isMining).toBe(true);

    act(() => {
      mockEventSource.onmessage!({ data: JSON.stringify({ type: 'mining', nonce: 42, hash: 'abc' }) });
    });
    expect(result.current.nonce).toBe(42);
    expect(result.current.hash).toBe('abc');
  });

  it('should complete mining on block-mined event', () => {
    const { result } = renderHook(() => useMining());

    act(() => result.current.startMining('test-address'));
    act(() => {
      mockEventSource.onmessage!({
        data: JSON.stringify({ type: 'block-mined', nonce: 100, hash: '00abc', block: { index: 1 } }),
      });
    });

    expect(result.current.isMining).toBe(false);
    expect(result.current.result).toEqual({ index: 1 });
    expect(mockEventSource.close).toHaveBeenCalled();
  });
});
