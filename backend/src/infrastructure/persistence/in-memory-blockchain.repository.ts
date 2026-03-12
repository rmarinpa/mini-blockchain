import { Injectable } from '@nestjs/common';
import { Block } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryBlockchainRepository implements IBlockchainRepository {
  private chain: Block[] = [];

  constructor() {
    this.chain.push(Block.createGenesis());
  }

  getChain(): Block[] {
    return [...this.chain];
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  addBlock(block: Block): void {
    this.chain.push(block);
  }

  getLength(): number {
    return this.chain.length;
  }
}
