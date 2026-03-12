import { GetBalanceUseCase } from './get-balance.use-case';
import { Block } from '../../domain/entities';
import { Transaction } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

describe('GetBalanceUseCase', () => {
  let useCase: GetBalanceUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    useCase = new GetBalanceUseCase(mockBlockchainRepo);
  });

  it('should return 0 for address with no transactions', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);

    expect(useCase.execute('unknown-addr')).toBe(0);
  });

  it('should sum mining rewards', () => {
    const genesis = Block.createGenesis();
    const tx = new Transaction(null, 'miner', 50);
    const block = new Block(1, [tx], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);

    expect(useCase.execute('miner')).toBe(50);
  });

  it('should subtract sent amounts', () => {
    const genesis = Block.createGenesis();
    const reward = new Transaction(null, 'miner', 50);
    const send = new Transaction('miner', 'other', 20);
    const block = new Block(1, [reward, send], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);

    expect(useCase.execute('miner')).toBe(30);
    expect(useCase.execute('other')).toBe(20);
  });
});
