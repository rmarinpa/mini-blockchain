import { ValidateChainUseCase } from './validate-chain.use-case';
import { IBlockchainRepository } from '../../domain/interfaces';
import { Block } from '../../domain/entities';

describe('ValidateChainUseCase', () => {
  let useCase: ValidateChainUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    useCase = new ValidateChainUseCase(mockBlockchainRepo);
  });

  it('should validate a correct chain', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);

    const result = useCase.execute();
    expect(result.isValid).toBe(true);
  });

  it('should detect a tampered block hash', () => {
    const genesis = Block.createGenesis();
    const block1 = new Block(1, [], genesis.hash);
    block1.hash = block1.calculateHash();
    // tamper
    block1.hash = 'tampered-hash';
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block1]);

    const result = useCase.execute();
    expect(result.isValid).toBe(false);
    expect(result.invalidBlockIndex).toBe(1);
  });

  it('should detect broken previousHash link', () => {
    const genesis = Block.createGenesis();
    const block1 = new Block(1, [], 'wrong-previous-hash');
    block1.hash = block1.calculateHash();
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block1]);

    const result = useCase.execute();
    expect(result.isValid).toBe(false);
    expect(result.invalidBlockIndex).toBe(1);
  });
});
