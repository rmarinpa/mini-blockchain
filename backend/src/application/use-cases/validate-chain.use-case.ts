import { IBlockchainRepository } from '../../domain/interfaces';

export interface ChainValidationResult {
  isValid: boolean;
  invalidBlockIndex?: number;
}

export class ValidateChainUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(): ChainValidationResult {
    const chain = this.blockchainRepository.getChain();

    for (let i = 1; i < chain.length; i++) {
      const current = chain[i];
      const previous = chain[i - 1];

      if (current.hash !== current.calculateHash()) {
        return { isValid: false, invalidBlockIndex: i };
      }

      if (current.previousHash !== previous.hash) {
        return { isValid: false, invalidBlockIndex: i };
      }
    }

    return { isValid: true };
  }
}
