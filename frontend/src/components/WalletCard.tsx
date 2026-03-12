import { truncateHash } from '../utils/format';

interface Props {
  address: string;
  publicKey: string;
  balance: number;
}

export function WalletCard({ address, publicKey, balance }: Props) {
  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sky-400 font-semibold text-sm">Wallet</span>
        <span className="text-green-500 font-mono text-sm">{balance} coins</span>
      </div>
      <div className="space-y-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 w-16">Address:</span>
          <span className="font-mono text-slate-400">{truncateHash(address, 12)}</span>
          <button
            onClick={() => copyToClipboard(address)}
            className="text-sky-400 hover:text-sky-300 text-xs"
          >
            Copy
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 w-16">PubKey:</span>
          <span className="font-mono text-slate-400 truncate max-w-[200px]">{publicKey.slice(27, 67)}...</span>
          <button
            onClick={() => copyToClipboard(publicKey)}
            className="text-sky-400 hover:text-sky-300 text-xs"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
