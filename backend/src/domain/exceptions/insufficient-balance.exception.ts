import { DomainException } from './domain.exception';
export class InsufficientBalanceException extends DomainException {
  constructor(address: string, balance: number, amount: number) {
    super(`Insufficient balance for ${address}: has ${balance}, needs ${amount}`);
  }
}
