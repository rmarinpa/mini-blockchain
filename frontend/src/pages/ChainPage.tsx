import { useEffect } from 'react';
import { useBlockchain } from '../hooks/useBlockchain';
import { BlockChain } from '../components/BlockChain';

export function ChainPage() {
  const { chain, loading, fetchChain, validation, validateChain } = useBlockchain();

  useEffect(() => {
    fetchChain();
  }, [fetchChain]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-sky-400">Blockchain</h1>
        <div className="flex gap-2">
          <button
            onClick={fetchChain}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
          >
            Refresh
          </button>
          <button
            onClick={validateChain}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
          >
            Validate
          </button>
        </div>
      </div>

      {validation && (
        <div className={`mb-4 p-3 rounded text-sm ${
          validation.isValid
            ? 'bg-green-500/10 border border-green-500/30 text-green-400'
            : 'bg-red-500/10 border border-red-500/30 text-red-400'
        }`}>
          {validation.isValid
            ? 'Chain is valid'
            : `Chain invalid at block #${validation.invalidBlockIndex}`}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : chain.length === 0 ? (
        <p className="text-slate-500">No blocks yet</p>
      ) : (
        <BlockChain chain={chain} />
      )}
    </div>
  );
}
