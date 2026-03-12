import { MineBlockUseCase } from './mine-block.use-case';
import { IBlockchainRepository, ITransactionRepository } from '../../domain/interfaces';
import { Block, Transaction } from '../../domain/entities';
import { lastValueFrom, toArray } from 'rxjs';

describe('MineBlockUseCase', () => {
  let useCase: MineBlockUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;
  let mockTransactionRepo: jest.Mocked<ITransactionRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    mockTransactionRepo = {
      addToMempool: jest.fn(),
      getMempool: jest.fn().mockReturnValue([]),
      clearMempool: jest.fn(),
    };

    const genesis = Block.createGenesis();
    mockBlockchainRepo.getLatestBlock.mockReturnValue(genesis);
    mockBlockchainRepo.getLength.mockReturnValue(1);

    useCase = new MineBlockUseCase(mockBlockchainRepo, mockTransactionRepo);
  });

  it('should mine a block with coinbase transaction', async () => {
    const events = await lastValueFrom(
      useCase.execute('miner-address').pipe(toArray()),
    );

    const lastEvent = events[events.length - 1];
    expect(lastEvent.type).toBe('block-mined');
    expect(lastEvent.block).toBeDefined();
    expect(lastEvent.block!.transactions[0].fromAddress).toBeNull();
    expect(lastEvent.block!.transactions[0].toAddress).toBe('miner-address');
    expect(lastEvent.block!.transactions[0].amount).toBe(50);
    expect(mockBlockchainRepo.addBlock).toHaveBeenCalledTimes(1);
    expect(mockTransactionRepo.clearMempool).toHaveBeenCalledTimes(1);
  });

  it('should include mempool transactions', async () => {
    const pendingTx = new Transaction('addr1', 'addr2', 10);
    mockTransactionRepo.getMempool.mockReturnValue([pendingTx]);

    const events = await lastValueFrom(
      useCase.execute('miner-address').pipe(toArray()),
    );

    const lastEvent = events[events.length - 1];
    // coinbase + pending tx
    expect(lastEvent.block!.transactions).toHaveLength(2);
  });
});
