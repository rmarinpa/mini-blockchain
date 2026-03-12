import { Block } from '../entities/block.entity';
export interface IBlockchainRepository {
  getChain(): Block[];
  getLatestBlock(): Block;
  addBlock(block: Block): void;
  getLength(): number;
}
