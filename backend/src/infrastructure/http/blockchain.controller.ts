import { Controller, Get, Param, Sse, HttpException, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';
import { MessageEvent } from '@nestjs/common';
import { GetBlockchainUseCase } from '../../application/use-cases/get-blockchain.use-case';
import { ValidateChainUseCase } from '../../application/use-cases/validate-chain.use-case';
import { MineBlockUseCase } from '../../application/use-cases/mine-block.use-case';

@Controller('blockchain')
export class BlockchainController {
  private isMining = false;

  constructor(
    private readonly getBlockchainUseCase: GetBlockchainUseCase,
    private readonly validateChainUseCase: ValidateChainUseCase,
    private readonly mineBlockUseCase: MineBlockUseCase,
  ) {}

  @Get()
  getChain() {
    return this.getBlockchainUseCase.execute();
  }

  @Get('validate')
  validateChain() {
    return this.validateChainUseCase.execute();
  }

  @Sse('mine/:address')
  mine(@Param('address') address: string): Observable<MessageEvent> {
    if (this.isMining) {
      throw new HttpException('Mining already in progress', HttpStatus.CONFLICT);
    }

    this.isMining = true;

    return new Observable((subscriber) => {
      const miningObservable = this.mineBlockUseCase.execute(address);

      const subscription = miningObservable.subscribe({
        next: (event) => {
          subscriber.next({ data: event } as MessageEvent);
        },
        complete: () => {
          this.isMining = false;
          subscriber.complete();
        },
        error: (err) => {
          this.isMining = false;
          subscriber.error(err);
        },
      });

      return () => {
        this.isMining = false;
        subscription.unsubscribe();
      };
    });
  }
}
