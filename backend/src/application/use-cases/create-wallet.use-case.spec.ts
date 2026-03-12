import { CreateWalletUseCase } from './create-wallet.use-case';
import { IWalletRepository } from '../../domain/interfaces';

describe('CreateWalletUseCase', () => {
  let useCase: CreateWalletUseCase;
  let mockWalletRepo: jest.Mocked<IWalletRepository>;

  beforeEach(() => {
    mockWalletRepo = {
      save: jest.fn(),
      findByAddress: jest.fn(),
      findAll: jest.fn(),
    };
    useCase = new CreateWalletUseCase(mockWalletRepo);
  });

  it('should create a wallet and save it', () => {
    const result = useCase.execute();

    expect(result.address).toHaveLength(64);
    expect(result.publicKey).toContain('BEGIN PUBLIC KEY');
    expect(result.privateKey).toContain('BEGIN PRIVATE KEY');
    expect(mockWalletRepo.save).toHaveBeenCalledTimes(1);
  });
});
