// backend/src/domain/entities/transaction.entity.ts
import { createHash, sign, verify } from 'crypto';

export class Transaction {
  public timestamp: number;
  public signature: string | null = null;
  private publicKey: string | null = null;

  constructor(
    public fromAddress: string | null,
    public toAddress: string,
    public amount: number,
  ) {
    this.timestamp = Date.now();
  }

  calculateHash(): string {
    return createHash('sha256')
      .update(`${this.fromAddress}${this.toAddress}${this.amount}${this.timestamp}`)
      .digest('hex');
  }

  sign(privateKey: string, publicKeyPem: string): void {
    const hash = this.calculateHash();
    const signature = sign('sha256', Buffer.from(hash), privateKey);
    this.signature = signature.toString('hex');
    this.publicKey = publicKeyPem;
  }

  isValid(): boolean {
    if (this.fromAddress === null) return true;
    if (!this.signature || !this.publicKey) return false;
    try {
      const hash = this.calculateHash();
      return verify('sha256', Buffer.from(hash), this.publicKey, Buffer.from(this.signature, 'hex'));
    } catch {
      return false;
    }
  }

  toJSON() {
    return {
      fromAddress: this.fromAddress,
      toAddress: this.toAddress,
      amount: this.amount,
      timestamp: this.timestamp,
      signature: this.signature,
    };
  }
}
