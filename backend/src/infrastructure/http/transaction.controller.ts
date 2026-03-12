import { Controller, Get, Post, Body } from '@nestjs/common';
import { CreateTransactionUseCase } from '../../application/use-cases/create-transaction.use-case';
import { GetMempoolUseCase } from '../../application/use-cases/get-mempool.use-case';
import { CreateTransactionRequestDto } from './dtos/create-transaction-request.dto';

@Controller('transactions')
export class TransactionController {
  constructor(
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly getMempoolUseCase: GetMempoolUseCase,
  ) {}

  @Post()
  create(@Body() dto: CreateTransactionRequestDto) {
    return this.createTransactionUseCase.execute(dto);
  }

  @Get('mempool')
  getMempool() {
    return this.getMempoolUseCase.execute();
  }
}
