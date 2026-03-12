import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { IHasher } from '../../domain/interfaces';

@Injectable()
export class Sha256HasherService implements IHasher {
  hash(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }
}
