import type { Transaction } from '../types';
import { truncateHash } from '../utils/format';

interface Props {
  transactions: Transaction[];
}

export function MempoolTable({ transactions }: Props) {
  if (transactions.length === 0) {
    return <p className="text-slate-500 text-sm">No pending transactions</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 border-b border-slate-700">
            <th className="pb-2 font-medium">From</th>
            <th className="pb-2 font-medium">To</th>
            <th className="pb-2 font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => (
            <tr key={i} className="border-b border-slate-800">
              <td className="py-2 font-mono text-slate-400">
                {tx.fromAddress ? truncateHash(tx.fromAddress) : 'Coinbase'}
              </td>
              <td className="py-2 font-mono text-slate-400">{truncateHash(tx.toAddress)}</td>
              <td className="py-2 text-green-500">{tx.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
