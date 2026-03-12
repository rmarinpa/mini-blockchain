import { Controller, Get, Post, Param, Inject } from '@nestjs/common';
import { CreateWalletUseCase } from '../../application/use-cases/create-wallet.use-case';
import { GetBalanceUseCase } from '../../application/use-cases/get-balance.use-case';
import { IWalletRepository } from '../../domain/interfaces';

@Controller('wallets')
export class WalletController {
  constructor(
    private readonly createWalletUseCase: CreateWalletUseCase,
    private readonly getBalanceUseCase: GetBalanceUseCase,
    @Inject('IWalletRepository')
    private readonly walletRepository: IWalletRepository,
  ) {}

  @Post()
  create() {
    return this.createWalletUseCase.execute();
  }

  @Get()
  findAll() {
    return this.walletRepository.findAll().map((w) => ({
      address: w.address,
      publicKey: w.publicKey,
    }));
  }

  @Get(':address/balance')
  getBalance(@Param('address') address: string) {
    return { address, balance: this.getBalanceUseCase.execute(address) };
  }
}
