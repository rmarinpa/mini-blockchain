import { useState } from 'react';
import type { FormEvent } from 'react';
import { transactionApi } from '../services/api';

interface Props {
  onSuccess: () => void;
}

export function TransactionForm({ onSuccess }: Props) {
  const [fromAddress, setFromAddress] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await transactionApi.create({
        fromAddress,
        toAddress,
        amount: Number(amount),
        privateKey,
      });
      setFromAddress('');
      setToAddress('');
      setAmount('');
      setPrivateKey('');
      onSuccess();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Transaction failed');
    } finally {
      setSending(false);
    }
  };

  const inputClass = 'w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-300 font-mono focus:border-sky-400 focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
      <h3 className="text-sky-400 font-semibold">Send Transaction</h3>
      {error && (
        <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded p-2">{error}</p>
      )}
      <input className={inputClass} placeholder="From Address" value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} required />
      <input className={inputClass} placeholder="To Address" value={toAddress} onChange={(e) => setToAddress(e.target.value)} required />
      <input className={inputClass} type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" required />
      <textarea className={`${inputClass} h-20 resize-none`} placeholder="Private Key (PEM)" value={privateKey} onChange={(e) => setPrivateKey(e.target.value)} required />
      <button
        type="submit"
        disabled={sending}
        className="w-full py-2 bg-sky-400 text-slate-900 rounded font-medium text-sm hover:bg-sky-300 transition-colors disabled:opacity-50"
      >
        {sending ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}
