import { Injectable } from '@nestjs/common';
import { Wallet } from '../../domain/entities';
import { IWalletRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryWalletRepository implements IWalletRepository {
  private wallets: Map<string, Wallet> = new Map();

  save(wallet: Wallet): void {
    this.wallets.set(wallet.address, wallet);
  }

  findByAddress(address: string): Wallet | null {
    return this.wallets.get(address) || null;
  }

  findAll(): Wallet[] {
    return Array.from(this.wallets.values());
  }
}
