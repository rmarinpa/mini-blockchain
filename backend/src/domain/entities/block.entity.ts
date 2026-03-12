// backend/src/domain/entities/block.entity.ts
import { createHash } from 'crypto';
import { Observable } from 'rxjs';
import { Transaction } from './transaction.entity';

export class Block {
  public hash: string;
  public nonce: number = 0;
  public timestamp: number;

  constructor(
    public index: number,
    public transactions: Transaction[],
    public previousHash: string,
  ) {
    this.timestamp = Date.now();
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return createHash('sha256')
      .update(`${this.index}${this.timestamp}${this.previousHash}${JSON.stringify(this.transactions)}${this.nonce}`)
      .digest('hex');
  }

  mineBlock(difficulty: number): Observable<{ nonce: number; hash: string }> {
    const prefix = '0'.repeat(difficulty);
    return new Observable((subscriber) => {
      this.nonce = 0;
      this.hash = this.calculateHash();
      while (!this.hash.startsWith(prefix)) {
        if (subscriber.closed) return;
        this.nonce++;
        this.hash = this.calculateHash();
        subscriber.next({ nonce: this.nonce, hash: this.hash });
      }
      subscriber.next({ nonce: this.nonce, hash: this.hash });
      subscriber.complete();
    });
  }

  static createGenesis(): Block {
    const block = new Block(0, [], '0');
    block.hash = block.calculateHash();
    return block;
  }
}
