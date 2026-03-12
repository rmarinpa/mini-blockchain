import { Observable } from 'rxjs';
import { Block, Transaction } from '../../domain/entities';
import { IBlockchainRepository, ITransactionRepository } from '../../domain/interfaces';

const MINING_REWARD = 50;
const DIFFICULTY = 2;

export interface MiningEvent {
  type: 'mining' | 'block-mined';
  nonce: number;
  hash: string;
  block?: Block;
}

export class MineBlockUseCase {
  constructor(
    private readonly blockchainRepository: IBlockchainRepository,
    private readonly transactionRepository: ITransactionRepository,
  ) {}

  execute(minerAddress: string): Observable<MiningEvent> {
    return new Observable((subscriber) => {
      const coinbaseTx = new Transaction(null, minerAddress, MINING_REWARD);
      const pendingTxs = this.transactionRepository.getMempool();
      const allTransactions = [coinbaseTx, ...pendingTxs];

      const latestBlock = this.blockchainRepository.getLatestBlock();
      const newBlock = new Block(
        this.blockchainRepository.getLength(),
        allTransactions,
        latestBlock.hash,
      );

      const miningObservable = newBlock.mineBlock(DIFFICULTY);

      const subscription = miningObservable.subscribe({
        next: ({ nonce, hash }) => {
          subscriber.next({ type: 'mining', nonce, hash });
        },
        complete: () => {
          this.blockchainRepository.addBlock(newBlock);
          this.transactionRepository.clearMempool();
          subscriber.next({
            type: 'block-mined',
            nonce: newBlock.nonce,
            hash: newBlock.hash,
            block: newBlock,
          });
          subscriber.complete();
        },
        error: (err) => subscriber.error(err),
      });

      return () => subscription.unsubscribe();
    });
  }
}
