import { Block } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

export class GetBlockchainUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(): Block[] {
    return this.blockchainRepository.getChain();
  }
}
