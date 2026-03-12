import { Module } from '@nestjs/common';
import { BlockchainController } from '../infrastructure/http/blockchain.controller';
import { InMemoryBlockchainRepository } from '../infrastructure/persistence/in-memory-blockchain.repository';
import { InMemoryTransactionRepository } from '../infrastructure/persistence/in-memory-transaction.repository';
import { GetBlockchainUseCase } from '../application/use-cases/get-blockchain.use-case';
import { ValidateChainUseCase } from '../application/use-cases/validate-chain.use-case';
import { MineBlockUseCase } from '../application/use-cases/mine-block.use-case';

@Module({
  controllers: [BlockchainController],
  providers: [
    {
      provide: 'IBlockchainRepository',
      useClass: InMemoryBlockchainRepository,
    },
    {
      provide: 'ITransactionRepository',
      useClass: InMemoryTransactionRepository,
    },
    {
      provide: GetBlockchainUseCase,
      useFactory: (repo) => new GetBlockchainUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
    {
      provide: ValidateChainUseCase,
      useFactory: (repo) => new ValidateChainUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
    {
      provide: MineBlockUseCase,
      useFactory: (blockchainRepo, txRepo) =>
        new MineBlockUseCase(blockchainRepo, txRepo),
      inject: ['IBlockchainRepository', 'ITransactionRepository'],
    },
  ],
  exports: ['IBlockchainRepository', 'ITransactionRepository'],
})
export class BlockchainModule {}
