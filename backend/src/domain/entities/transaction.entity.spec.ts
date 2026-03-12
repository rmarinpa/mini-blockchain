// backend/src/domain/entities/transaction.entity.spec.ts
import { Transaction } from './transaction.entity';
import { createHash, generateKeyPairSync } from 'crypto';

describe('Transaction', () => {
  let publicKey: string;
  let privateKey: string;

  beforeAll(() => {
    const keyPair = generateKeyPairSync('ec', {
      namedCurve: 'secp256k1',
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    publicKey = keyPair.publicKey;
    privateKey = keyPair.privateKey;
  });

  const getAddress = (pubKey: string): string =>
    createHash('sha256').update(pubKey).digest('hex');

  it('should calculate a deterministic hash', () => {
    const tx = new Transaction('addr1', 'addr2', 10);
    const hash1 = tx.calculateHash();
    const hash2 = tx.calculateHash();
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });

  it('should sign and verify a valid transaction', () => {
    const fromAddress = getAddress(publicKey);
    const tx = new Transaction(fromAddress, 'recipient', 25);
    tx.sign(privateKey, publicKey);
    expect(tx.isValid()).toBe(true);
  });

  it('should reject a tampered transaction', () => {
    const fromAddress = getAddress(publicKey);
    const tx = new Transaction(fromAddress, 'recipient', 25);
    tx.sign(privateKey, publicKey);
    tx.amount = 100;
    expect(tx.isValid()).toBe(false);
  });

  it('should consider coinbase transactions valid', () => {
    const tx = new Transaction(null, 'miner-address', 50);
    expect(tx.isValid()).toBe(true);
  });

  it('should reject unsigned non-coinbase transactions', () => {
    const tx = new Transaction('addr1', 'addr2', 10);
    expect(tx.isValid()).toBe(false);
  });
});
