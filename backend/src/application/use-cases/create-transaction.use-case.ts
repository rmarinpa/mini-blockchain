import { Transaction } from '../../domain/entities';
import { InsufficientBalanceException, InvalidSignatureException } from '../../domain/exceptions';
import { IBlockchainRepository, ITransactionRepository, IWalletRepository } from '../../domain/interfaces';
import { GetBalanceUseCase } from './get-balance.use-case';
import { CreateTransactionInput } from '../dtos/create-transaction.dto';

export class CreateTransactionUseCase {
  private getBalance: GetBalanceUseCase;

  constructor(
    private readonly blockchainRepository: IBlockchainRepository,
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
  ) {
    this.getBalance = new GetBalanceUseCase(blockchainRepository);
  }

  execute(input: CreateTransactionInput): Transaction {
    const balance = this.getBalance.execute(input.fromAddress);
    if (balance < input.amount) {
      throw new InsufficientBalanceException(
        input.fromAddress,
        balance,
        input.amount,
      );
    }

    const wallet = this.walletRepository.findByAddress(input.fromAddress);
    if (!wallet) {
      throw new InvalidSignatureException('Wallet not found for address');
    }

    const tx = new Transaction(input.fromAddress, input.toAddress, input.amount);
    tx.sign(input.privateKey, wallet.publicKey);

    if (!tx.isValid()) {
      throw new InvalidSignatureException();
    }

    this.transactionRepository.addToMempool(tx);
    return tx;
  }
}
