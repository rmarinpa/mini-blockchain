import { DomainException } from './domain.exception';
export class InvalidChainException extends DomainException {
  constructor(blockIndex: number) {
    super(`Chain is invalid at block index ${blockIndex}`);
  }
}
