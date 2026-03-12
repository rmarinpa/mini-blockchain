import { DomainException } from './domain.exception';
export class InvalidBlockException extends DomainException {
  constructor(message: string = 'Invalid block') { super(message); }
}
