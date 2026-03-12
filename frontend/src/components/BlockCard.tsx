import { useState } from 'react';
import type { Block } from '../types';
import { truncateHash, formatDate } from '../utils/format';

interface Props {
  block: Block;
  isLatest: boolean;
}

export function BlockCard({ block, isLatest }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className={`min-w-[200px] rounded-lg p-4 cursor-pointer transition-all border ${
        isLatest
          ? 'border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
          : 'border-slate-700'
      } bg-slate-800 hover:border-sky-400/50`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sky-400 font-semibold text-sm">
          {block.index === 0 ? 'Genesis' : `Block #${block.index}`}
        </span>
        {isLatest && (
          <span className="text-green-500 text-xs">● latest</span>
        )}
      </div>
      <p className="text-slate-500 text-xs font-mono">
        {truncateHash(block.hash)}
      </p>
      <p className="text-slate-500 text-xs mt-1">
        {block.transactions.length} tx · nonce {block.nonce}
      </p>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-700 text-xs space-y-1">
          <p><span className="text-slate-500">Hash:</span> <span className="font-mono text-slate-400 break-all">{block.hash}</span></p>
          <p><span className="text-slate-500">Prev:</span> <span className="font-mono text-slate-400 break-all">{block.previousHash}</span></p>
          <p><span className="text-slate-500">Time:</span> {formatDate(block.timestamp)}</p>
          {block.transactions.map((tx, i) => (
            <div key={i} className="bg-slate-900 rounded p-2 mt-1">
              <p>{tx.fromAddress ? truncateHash(tx.fromAddress) : 'Coinbase'} → {truncateHash(tx.toAddress)} · {tx.amount} coins</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
