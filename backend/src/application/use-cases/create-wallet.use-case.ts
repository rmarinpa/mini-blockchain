import { Wallet } from '../../domain/entities';
import { IWalletRepository } from '../../domain/interfaces';
import { WalletResponseDto } from '../dtos/wallet-response.dto';

export class CreateWalletUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  execute(): WalletResponseDto {
    const wallet = new Wallet();
    this.walletRepository.save(wallet);

    return {
      address: wallet.address,
      publicKey: wallet.publicKey,
      privateKey: wallet.privateKey,
    };
  }
}
