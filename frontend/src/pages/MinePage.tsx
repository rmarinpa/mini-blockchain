import { useEffect, useState } from 'react';
import { useMining } from '../hooks/useMining';
import { MiningPanel } from '../components/MiningPanel';
import { walletApi } from '../services/api';
import type { WalletInfo } from '../types';
import { truncateHash } from '../utils/format';

export function MinePage() {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const { isMining, nonce, hash, result, error, startMining } = useMining();

  useEffect(() => {
    walletApi.getAll().then((data) => {
      setWallets(data);
      if (data.length > 0) setSelectedAddress(data[0].address);
    });
  }, []);

  const handleMine = () => {
    if (selectedAddress) startMining(selectedAddress);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-sky-400">Mine Block</h1>

      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
        <div>
          <label className="text-slate-500 text-xs block mb-1">Miner Wallet</label>
          {wallets.length === 0 ? (
            <p className="text-slate-500 text-sm">No wallets. Create one in the Wallets page first.</p>
          ) : (
            <select
              value={selectedAddress}
              onChange={(e) => setSelectedAddress(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-300 font-mono focus:border-sky-400 focus:outline-none"
            >
              {wallets.map((w) => (
                <option key={w.address} value={w.address}>
                  {truncateHash(w.address, 12)}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={handleMine}
          disabled={isMining || !selectedAddress}
          className="w-full py-3 bg-sky-400 text-slate-900 rounded font-bold text-sm hover:bg-sky-300 transition-colors disabled:opacity-50"
        >
          {isMining ? 'Mining...' : 'Start Mining'}
        </button>
      </div>

      <MiningPanel isMining={isMining} nonce={nonce} hash={hash} />

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded p-3 text-red-400 text-sm">{error}</div>
      )}

      {result && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <h3 className="text-green-400 font-semibold mb-2">Block Mined!</h3>
          <div className="text-sm space-y-1">
            <p><span className="text-slate-500">Index:</span> {result.index}</p>
            <p><span className="text-slate-500">Hash:</span> <span className="font-mono text-slate-400 break-all">{result.hash}</span></p>
            <p><span className="text-slate-500">Nonce:</span> {result.nonce}</p>
            <p><span className="text-slate-500">Transactions:</span> {result.transactions.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
