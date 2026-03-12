import { Module } from '@nestjs/common';
import { WalletController } from '../infrastructure/http/wallet.controller';
import { InMemoryWalletRepository } from '../infrastructure/persistence/in-memory-wallet.repository';
import { CreateWalletUseCase } from '../application/use-cases/create-wallet.use-case';
import { GetBalanceUseCase } from '../application/use-cases/get-balance.use-case';
import { BlockchainModule } from './blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [WalletController],
  providers: [
    {
      provide: 'IWalletRepository',
      useClass: InMemoryWalletRepository,
    },
    {
      provide: CreateWalletUseCase,
      useFactory: (repo) => new CreateWalletUseCase(repo),
      inject: ['IWalletRepository'],
    },
    {
      provide: GetBalanceUseCase,
      useFactory: (repo) => new GetBalanceUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
  ],
  exports: ['IWalletRepository'],
})
export class WalletModule {}
