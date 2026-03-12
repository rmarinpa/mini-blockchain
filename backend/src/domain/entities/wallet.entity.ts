// backend/src/domain/entities/wallet.entity.ts
import { createHash, generateKeyPairSync } from 'crypto';

export class Wallet {
  public publicKey: string;
  public privateKey: string;
  public address: string;

  constructor() {
    const keyPair = generateKeyPairSync('ec', {
      namedCurve: 'secp256k1',
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    this.publicKey = keyPair.publicKey;
    this.privateKey = keyPair.privateKey;
    this.address = createHash('sha256').update(this.publicKey).digest('hex');
  }
}
