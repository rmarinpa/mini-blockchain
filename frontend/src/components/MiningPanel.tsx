interface Props {
  isMining: boolean;
  nonce: number;
  hash: string;
}

export function MiningPanel({ isMining, nonce, hash }: Props) {
  if (!isMining) return null;

  return (
    <div className="bg-slate-800 border border-sky-400/50 rounded-lg p-4 shadow-[0_0_30px_rgba(56,189,248,0.1)]">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-3 h-3 rounded-full bg-sky-400 animate-pulse" />
        <span className="text-sky-400 font-semibold text-sm">Mining in progress...</span>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-slate-500 text-xs block mb-1">Nonce</span>
          <span className="font-mono text-2xl text-slate-300 tabular-nums">{nonce.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-500 text-xs block mb-1">Current Hash</span>
          <span className="font-mono text-slate-400 text-xs break-all">{hash || '...'}</span>
        </div>
      </div>
    </div>
  );
}
