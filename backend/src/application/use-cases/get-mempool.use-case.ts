import { Transaction } from '../../domain/entities';
import { ITransactionRepository } from '../../domain/interfaces';

export class GetMempoolUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
  ) {}

  execute(): Transaction[] {
    return this.transactionRepository.getMempool();
  }
}
