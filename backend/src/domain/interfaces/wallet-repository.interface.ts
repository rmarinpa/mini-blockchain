import { Wallet } from '../entities/wallet.entity';
export interface IWalletRepository {
  save(wallet: Wallet): void;
  findByAddress(address: string): Wallet | null;
  findAll(): Wallet[];
}
