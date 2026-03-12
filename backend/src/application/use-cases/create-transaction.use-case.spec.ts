import { CreateTransactionUseCase } from './create-transaction.use-case';
import { IBlockchainRepository, ITransactionRepository, IWalletRepository } from '../../domain/interfaces';
import { Wallet, Block, Transaction } from '../../domain/entities';

describe('CreateTransactionUseCase', () => {
  let useCase: CreateTransactionUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;
  let mockTransactionRepo: jest.Mocked<ITransactionRepository>;
  let mockWalletRepo: jest.Mocked<IWalletRepository>;
  let senderWallet: Wallet;

  beforeEach(() => {
    senderWallet = new Wallet();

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
    mockWalletRepo = {
      save: jest.fn(),
      findByAddress: jest.fn(),
      findAll: jest.fn(),
    };

    useCase = new CreateTransactionUseCase(
      mockBlockchainRepo,
      mockTransactionRepo,
      mockWalletRepo,
    );
  });

  it('should create and add a valid transaction to mempool', () => {
    // Give sender 50 coins via a mined block
    const genesis = Block.createGenesis();
    const reward = new Transaction(null, senderWallet.address, 50);
    const block = new Block(1, [reward], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);
    mockWalletRepo.findByAddress.mockReturnValue(senderWallet);

    useCase.execute({
      fromAddress: senderWallet.address,
      toAddress: 'recipient',
      amount: 10,
      privateKey: senderWallet.privateKey,
    });

    expect(mockTransactionRepo.addToMempool).toHaveBeenCalledTimes(1);
  });

  it('should throw InsufficientBalanceException when balance is too low', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);
    mockWalletRepo.findByAddress.mockReturnValue(senderWallet);

    expect(() =>
      useCase.execute({
        fromAddress: senderWallet.address,
        toAddress: 'recipient',
        amount: 100,
        privateKey: senderWallet.privateKey,
      }),
    ).toThrow('Insufficient balance');
  });
});
