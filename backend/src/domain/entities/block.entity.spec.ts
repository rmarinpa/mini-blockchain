// backend/src/domain/entities/block.entity.spec.ts
import { Block } from './block.entity';
import { Transaction } from './transaction.entity';
import { lastValueFrom, toArray } from 'rxjs';

describe('Block', () => {
  it('should calculate a deterministic hash', () => {
    const block = new Block(1, [], 'prev-hash');
    const hash1 = block.calculateHash();
    const hash2 = block.calculateHash();
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });

  it('should include transactions in hash calculation', () => {
    const tx = new Transaction(null, 'addr', 50);
    const block1 = new Block(1, [tx], 'prev-hash');
    const block2 = new Block(1, [], 'prev-hash');
    block1.timestamp = block2.timestamp;
    expect(block1.calculateHash()).not.toBe(block2.calculateHash());
  });

  it('should mine a block with the required difficulty', async () => {
    const block = new Block(1, [], 'prev-hash');
    const difficulty = 2;
    const prefix = '0'.repeat(difficulty);
    const events = await lastValueFrom(block.mineBlock(difficulty).pipe(toArray()));
    expect(events.length).toBeGreaterThan(0);
    const lastEvent = events[events.length - 1];
    expect(lastEvent.hash.startsWith(prefix)).toBe(true);
    expect(block.hash.startsWith(prefix)).toBe(true);
    expect(block.nonce).toBe(lastEvent.nonce);
  });

  it('should create a genesis block', () => {
    const genesis = Block.createGenesis();
    expect(genesis.index).toBe(0);
    expect(genesis.previousHash).toBe('0');
    expect(genesis.transactions).toEqual([]);
    expect(genesis.hash).toHaveLength(64);
  });
});
