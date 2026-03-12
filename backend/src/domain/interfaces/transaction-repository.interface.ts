import { Transaction } from '../entities/transaction.entity';
export interface ITransactionRepository {
  addToMempool(transaction: Transaction): void;
  getMempool(): Transaction[];
  clearMempool(): void;
}
