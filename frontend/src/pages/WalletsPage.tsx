import { useEffect } from 'react';
import { useWallets } from '../hooks/useWallets';
import { WalletCard } from '../components/WalletCard';

export function WalletsPage() {
  const { wallets, balances, loading, fetchWallets, createWallet, newWallet, dismissNewWallet } = useWallets();

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-sky-400">Wallets</h1>
        <button
          onClick={createWallet}
          className="px-4 py-2 bg-sky-400 text-slate-900 rounded font-medium text-sm hover:bg-sky-300 transition-colors"
        >
          Create Wallet
        </button>
      </div>

      {newWallet && (
        <div className="mb-6 bg-slate-800 border border-sky-400 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sky-400 font-semibold">New Wallet Created</h3>
            <button onClick={dismissNewWallet} className="text-slate-500 hover:text-slate-300">✕</button>
          </div>
          <p className="text-red-400 text-xs mb-3">
            Save your private key now. It will NOT be shown again.
          </p>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-500">Address: </span>
              <span className="font-mono text-slate-300 break-all">{newWallet.address}</span>
            </div>
            <div>
              <span className="text-slate-500">Private Key: </span>
              <span className="font-mono text-slate-300 break-all">{newWallet.privateKey}</span>
            </div>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(newWallet.privateKey || '')}
            className="mt-3 px-3 py-1 bg-slate-700 text-sky-400 rounded text-xs hover:bg-slate-600"
          >
            Copy Private Key
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : wallets.length === 0 ? (
        <p className="text-slate-500">No wallets yet. Create one to get started.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {wallets.map((w) => (
            <WalletCard
              key={w.address}
              address={w.address}
              publicKey={w.publicKey}
              balance={balances[w.address] || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
