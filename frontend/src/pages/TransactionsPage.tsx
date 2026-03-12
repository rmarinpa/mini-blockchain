import { useEffect } from 'react';
import { useMempool } from '../hooks/useMempool';
import { TransactionForm } from '../components/TransactionForm';
import { MempoolTable } from '../components/MempoolTable';

export function TransactionsPage() {
  const { mempool, fetchMempool } = useMempool();

  useEffect(() => {
    fetchMempool();
  }, [fetchMempool]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <TransactionForm onSuccess={fetchMempool} />
      <div>
        <h3 className="text-sky-400 font-semibold mb-4">Mempool ({mempool.length} pending)</h3>
        <MempoolTable transactions={mempool} />
        <button
          onClick={fetchMempool}
          className="mt-4 px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
