import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { BlockchainModule } from './modules/blockchain.module';
import { WalletModule } from './modules/wallet.module';
import { TransactionModule } from './modules/transaction.module';
import { DomainExceptionFilter } from './infrastructure/http/filters/domain-exception.filter';

@Module({
  imports: [BlockchainModule, WalletModule, TransactionModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
  ],
})
export class AppModule {}
