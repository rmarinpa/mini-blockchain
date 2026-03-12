import { Module } from '@nestjs/common';
import { TransactionController } from '../infrastructure/http/transaction.controller';
import { CreateTransactionUseCase } from '../application/use-cases/create-transaction.use-case';
import { GetMempoolUseCase } from '../application/use-cases/get-mempool.use-case';
import { BlockchainModule } from './blockchain.module';
import { WalletModule } from './wallet.module';

@Module({
  imports: [BlockchainModule, WalletModule],
  controllers: [TransactionController],
  providers: [
    {
      provide: CreateTransactionUseCase,
      useFactory: (blockchainRepo, txRepo, walletRepo) =>
        new CreateTransactionUseCase(blockchainRepo, txRepo, walletRepo),
      inject: ['IBlockchainRepository', 'ITransactionRepository', 'IWalletRepository'],
    },
    {
      provide: GetMempoolUseCase,
      useFactory: (repo) => new GetMempoolUseCase(repo),
      inject: ['ITransactionRepository'],
    },
  ],
})
export class TransactionModule {}
