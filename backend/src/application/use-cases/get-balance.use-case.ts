import { IBlockchainRepository } from '../../domain/interfaces';

export class GetBalanceUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(address: string): number {
    const chain = this.blockchainRepository.getChain();
    let balance = 0;

    for (const block of chain) {
      for (const tx of block.transactions) {
        if (tx.toAddress === address) balance += tx.amount;
        if (tx.fromAddress === address) balance -= tx.amount;
      }
    }

    return balance;
  }
}
