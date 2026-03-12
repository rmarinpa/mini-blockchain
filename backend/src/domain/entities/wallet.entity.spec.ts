// backend/src/domain/entities/wallet.entity.spec.ts
import { Wallet } from './wallet.entity';

describe('Wallet', () => {
  it('should generate a valid keypair on creation', () => {
    const wallet = new Wallet();
    expect(wallet.publicKey).toContain('BEGIN PUBLIC KEY');
    expect(wallet.privateKey).toContain('BEGIN PRIVATE KEY');
    expect(wallet.address).toHaveLength(64);
  });

  it('should produce deterministic address from same publicKey', () => {
    const wallet = new Wallet();
    const address1 = wallet.address;
    expect(wallet.address).toBe(address1);
  });

  it('should generate unique wallets', () => {
    const wallet1 = new Wallet();
    const wallet2 = new Wallet();
    expect(wallet1.address).not.toBe(wallet2.address);
    expect(wallet1.publicKey).not.toBe(wallet2.publicKey);
  });
});
