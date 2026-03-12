import { Injectable } from '@nestjs/common';
import { Transaction } from '../../domain/entities';
import { ITransactionRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryTransactionRepository implements ITransactionRepository {
  private mempool: Transaction[] = [];

  addToMempool(transaction: Transaction): void {
    this.mempool.push(transaction);
  }

  getMempool(): Transaction[] {
    return [...this.mempool];
  }

  clearMempool(): void {
    this.mempool = [];
  }
}
