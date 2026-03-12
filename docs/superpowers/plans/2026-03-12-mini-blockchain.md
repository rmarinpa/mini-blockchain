# Mini Blockchain Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an educational blockchain with NestJS backend (Clean Architecture) and React frontend (Dark Modern theme) that demonstrates Bitcoin fundamentals.

**Architecture:** Monorepo with `/backend` (NestJS, Clean Architecture: domain → application → infrastructure) and `/frontend` (React 18 + Vite + Tailwind). Account-based balance model. In-memory storage. Mining with SSE for live nonce streaming.

**Tech Stack:** NestJS, React 18, Vite, TypeScript strict, Tailwind CSS, Jest, Vitest, Playwright, Node.js crypto (secp256k1/SHA-256), RxJS, class-validator, axios

---

## Chunk 1: Project Setup & Domain Layer

### Task 1: Scaffold Monorepo

**Files:**
- Create: `package.json` (root)
- Create: `backend/` (NestJS project via CLI)
- Create: `frontend/` (Vite React project via CLI)

- [ ] **Step 1: Create root package.json**

```json
{
  "name": "mini-blockchain",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run start:dev",
    "dev:frontend": "cd frontend && npm run dev",
    "test": "npm run test:backend && npm run test:frontend",
    "test:backend": "cd backend && npm test",
    "test:frontend": "cd frontend && npm test",
    "test:cov": "cd backend && npm run test:cov && cd ../frontend && npm run test:cov"
  },
  "devDependencies": {
    "concurrently": "^9.1.2"
  }
}
```

- [ ] **Step 2: Install root dependencies**

Run: `cd /Users/chile.domainadmin/projects/mini-blockchain && npm install`

- [ ] **Step 3: Scaffold NestJS backend**

Run: `cd /Users/chile.domainadmin/projects/mini-blockchain && npx @nestjs/cli new backend --package-manager npm --skip-git`

- [ ] **Step 4: Enable strict TypeScript in backend**

Edit `backend/tsconfig.json`: set `"strict": true` under `compilerOptions`.

- [ ] **Step 5: Install backend dependencies**

Run: `cd backend && npm install class-validator class-transformer rxjs && npm install -D @types/node`

- [ ] **Step 6: Scaffold React frontend**

Run: `cd /Users/chile.domainadmin/projects/mini-blockchain && npm create vite@latest frontend -- --template react-ts`

- [ ] **Step 7: Install frontend dependencies**

Run: `cd frontend && npm install && npm install react-router-dom axios && npm install -D tailwindcss @tailwindcss/vite @types/react @types/react-dom vitest @testing-library/react @testing-library/jest-dom jsdom`

- [ ] **Step 8: Configure Tailwind CSS with Vite**

Edit `frontend/vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
});
```

Replace `frontend/src/index.css` with:

```css
@import "tailwindcss";
```

- [ ] **Step 9: Configure Vitest**

Edit `frontend/vite.config.ts` to add test config:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
});
```

Create `frontend/src/test-setup.ts`:

```typescript
import '@testing-library/jest-dom/vitest';
```

Add to `frontend/package.json` scripts: `"test": "vitest run"`, `"test:cov": "vitest run --coverage"`

- [ ] **Step 10: Configure backend port to 3001**

Edit `backend/src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: 'http://localhost:5173' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(3001);
}
bootstrap();
```

- [ ] **Step 11: Clean up default NestJS files**

Delete `backend/src/app.controller.ts`, `backend/src/app.controller.spec.ts`, `backend/src/app.service.ts`. Update `backend/src/app.module.ts` to remove references:

```typescript
import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
```

- [ ] **Step 12: Create domain folder structure**

Run:
```bash
cd backend/src && mkdir -p domain/entities domain/interfaces domain/exceptions application/use-cases application/dtos infrastructure/persistence infrastructure/cryptography infrastructure/http/filters modules
```

- [ ] **Step 13: Commit**

```bash
git add -A && git commit -m "chore: scaffold monorepo with NestJS backend and React frontend"
```

---

### Task 2: Domain Exceptions & Interfaces

**Files:**
- Create: `backend/src/domain/exceptions/domain.exception.ts`
- Create: `backend/src/domain/exceptions/invalid-block.exception.ts`
- Create: `backend/src/domain/exceptions/insufficient-balance.exception.ts`
- Create: `backend/src/domain/exceptions/invalid-signature.exception.ts`
- Create: `backend/src/domain/exceptions/invalid-chain.exception.ts`
- Create: `backend/src/domain/interfaces/blockchain-repository.interface.ts`
- Create: `backend/src/domain/interfaces/wallet-repository.interface.ts`
- Create: `backend/src/domain/interfaces/transaction-repository.interface.ts`
- Create: `backend/src/domain/interfaces/hasher.interface.ts`

- [ ] **Step 1: Create base domain exception**

```typescript
// backend/src/domain/exceptions/domain.exception.ts
export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
```

- [ ] **Step 2: Create all domain exceptions**

```typescript
// backend/src/domain/exceptions/invalid-block.exception.ts
import { DomainException } from './domain.exception';

export class InvalidBlockException extends DomainException {
  constructor(message: string = 'Invalid block') {
    super(message);
  }
}
```

```typescript
// backend/src/domain/exceptions/insufficient-balance.exception.ts
import { DomainException } from './domain.exception';

export class InsufficientBalanceException extends DomainException {
  constructor(address: string, balance: number, amount: number) {
    super(`Insufficient balance for ${address}: has ${balance}, needs ${amount}`);
  }
}
```

```typescript
// backend/src/domain/exceptions/invalid-signature.exception.ts
import { DomainException } from './domain.exception';

export class InvalidSignatureException extends DomainException {
  constructor(message: string = 'Invalid transaction signature') {
    super(message);
  }
}
```

```typescript
// backend/src/domain/exceptions/invalid-chain.exception.ts
import { DomainException } from './domain.exception';

export class InvalidChainException extends DomainException {
  constructor(blockIndex: number) {
    super(`Chain is invalid at block index ${blockIndex}`);
  }
}
```

- [ ] **Step 3: Create repository interfaces**

```typescript
// backend/src/domain/interfaces/blockchain-repository.interface.ts
import { Block } from '../entities/block.entity';

export interface IBlockchainRepository {
  getChain(): Block[];
  getLatestBlock(): Block;
  addBlock(block: Block): void;
  getLength(): number;
}
```

```typescript
// backend/src/domain/interfaces/wallet-repository.interface.ts
import { Wallet } from '../entities/wallet.entity';

export interface IWalletRepository {
  save(wallet: Wallet): void;
  findByAddress(address: string): Wallet | null;
  findAll(): Wallet[];
}
```

```typescript
// backend/src/domain/interfaces/transaction-repository.interface.ts
import { Transaction } from '../entities/transaction.entity';

export interface ITransactionRepository {
  addToMempool(transaction: Transaction): void;
  getMempool(): Transaction[];
  clearMempool(): void;
}
```

```typescript
// backend/src/domain/interfaces/hasher.interface.ts
export interface IHasher {
  hash(data: string): string;
}
```

- [ ] **Step 4: Create index barrel exports**

```typescript
// backend/src/domain/exceptions/index.ts
export { DomainException } from './domain.exception';
export { InvalidBlockException } from './invalid-block.exception';
export { InsufficientBalanceException } from './insufficient-balance.exception';
export { InvalidSignatureException } from './invalid-signature.exception';
export { InvalidChainException } from './invalid-chain.exception';
```

```typescript
// backend/src/domain/interfaces/index.ts
export { IBlockchainRepository } from './blockchain-repository.interface';
export { IWalletRepository } from './wallet-repository.interface';
export { ITransactionRepository } from './transaction-repository.interface';
export { IHasher } from './hasher.interface';
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/domain/exceptions backend/src/domain/interfaces && git commit -m "feat: add domain exceptions and repository interfaces"
```

---

### Task 3: Transaction Entity (TDD)

**Files:**
- Create: `backend/src/domain/entities/transaction.entity.ts`
- Create: `backend/src/domain/entities/transaction.entity.spec.ts`

Transaction is built before Block because Block depends on Transaction.

- [ ] **Step 1: Write failing tests**

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && npx jest src/domain/entities/transaction.entity.spec.ts --verbose`
Expected: FAIL — cannot find module `./transaction.entity`

- [ ] **Step 3: Implement Transaction entity**

```typescript
// backend/src/domain/entities/transaction.entity.ts
import { createHash, sign, verify } from 'crypto';

export class Transaction {
  public timestamp: number;
  public signature: string | null = null;
  private publicKey: string | null = null;

  constructor(
    public fromAddress: string | null,
    public toAddress: string,
    public amount: number,
  ) {
    this.timestamp = Date.now();
  }

  calculateHash(): string {
    return createHash('sha256')
      .update(
        `${this.fromAddress}${this.toAddress}${this.amount}${this.timestamp}`,
      )
      .digest('hex');
  }

  sign(privateKey: string, publicKeyPem: string): void {
    const hash = this.calculateHash();
    const signature = sign('sha256', Buffer.from(hash), privateKey);
    this.signature = signature.toString('hex');
    this.publicKey = publicKeyPem;
  }

  isValid(): boolean {
    if (this.fromAddress === null) return true;
    if (!this.signature || !this.publicKey) return false;

    try {
      const hash = this.calculateHash();
      return verify(
        'sha256',
        Buffer.from(hash),
        this.publicKey,
        Buffer.from(this.signature, 'hex'),
      );
    } catch {
      return false;
    }
  }

  toJSON() {
    return {
      fromAddress: this.fromAddress,
      toAddress: this.toAddress,
      amount: this.amount,
      timestamp: this.timestamp,
      signature: this.signature,
    };
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd backend && npx jest src/domain/entities/transaction.entity.spec.ts --verbose`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add backend/src/domain/entities/transaction.entity.ts backend/src/domain/entities/transaction.entity.spec.ts && git commit -m "feat: add Transaction entity with secp256k1 signing"
```

---

### Task 4: Block Entity (TDD)

**Files:**
- Create: `backend/src/domain/entities/block.entity.ts`
- Create: `backend/src/domain/entities/block.entity.spec.ts`

- [ ] **Step 1: Write failing tests**

```typescript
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

    const events = await lastValueFrom(
      block.mineBlock(difficulty).pipe(toArray()),
    );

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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && npx jest src/domain/entities/block.entity.spec.ts --verbose`
Expected: FAIL — cannot find module `./block.entity`

- [ ] **Step 3: Implement Block entity**

```typescript
// backend/src/domain/entities/block.entity.ts
import { createHash } from 'crypto';
import { Observable } from 'rxjs';
import { Transaction } from './transaction.entity';

export class Block {
  public hash: string;
  public nonce: number = 0;
  public timestamp: number;

  constructor(
    public index: number,
    public transactions: Transaction[],
    public previousHash: string,
  ) {
    this.timestamp = Date.now();
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return createHash('sha256')
      .update(
        `${this.index}${this.timestamp}${this.previousHash}${JSON.stringify(this.transactions)}${this.nonce}`,
      )
      .digest('hex');
  }

  mineBlock(difficulty: number): Observable<{ nonce: number; hash: string }> {
    const prefix = '0'.repeat(difficulty);

    return new Observable((subscriber) => {
      this.nonce = 0;
      this.hash = this.calculateHash();

      while (!this.hash.startsWith(prefix)) {
        if (subscriber.closed) return;
        this.nonce++;
        this.hash = this.calculateHash();
        subscriber.next({ nonce: this.nonce, hash: this.hash });
      }

      subscriber.next({ nonce: this.nonce, hash: this.hash });
      subscriber.complete();
    });
  }

  static createGenesis(): Block {
    const block = new Block(0, [], '0');
    block.hash = block.calculateHash();
    return block;
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd backend && npx jest src/domain/entities/block.entity.spec.ts --verbose`
Expected: All 4 tests PASS

- [ ] **Step 5: Commit**

```bash
git add backend/src/domain/entities/block.entity.ts backend/src/domain/entities/block.entity.spec.ts && git commit -m "feat: add Block entity with SHA-256 hashing and PoW mining"
```

---

### Task 5: Wallet Entity (TDD)

**Files:**
- Create: `backend/src/domain/entities/wallet.entity.ts`
- Create: `backend/src/domain/entities/wallet.entity.spec.ts`

- [ ] **Step 1: Write failing tests**

```typescript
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
    // Address is derived from publicKey, so same wallet = same address
    expect(wallet.address).toBe(address1);
  });

  it('should generate unique wallets', () => {
    const wallet1 = new Wallet();
    const wallet2 = new Wallet();
    expect(wallet1.address).not.toBe(wallet2.address);
    expect(wallet1.publicKey).not.toBe(wallet2.publicKey);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && npx jest src/domain/entities/wallet.entity.spec.ts --verbose`
Expected: FAIL — cannot find module `./wallet.entity`

- [ ] **Step 3: Implement Wallet entity**

```typescript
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
    this.address = createHash('sha256')
      .update(this.publicKey)
      .digest('hex');
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd backend && npx jest src/domain/entities/wallet.entity.spec.ts --verbose`
Expected: All 3 tests PASS

- [ ] **Step 5: Create entities barrel export**

```typescript
// backend/src/domain/entities/index.ts
export { Block } from './block.entity';
export { Transaction } from './transaction.entity';
export { Wallet } from './wallet.entity';
```

- [ ] **Step 6: Commit**

```bash
git add backend/src/domain/entities && git commit -m "feat: add Wallet entity with secp256k1 keypair generation"
```

---

## Chunk 2: Application & Infrastructure (Backend)

### Task 6: Infrastructure Services (Repositories & Hasher)

**Files:**
- Create: `backend/src/infrastructure/cryptography/sha256-hasher.service.ts`
- Create: `backend/src/infrastructure/persistence/in-memory-blockchain.repository.ts`
- Create: `backend/src/infrastructure/persistence/in-memory-wallet.repository.ts`
- Create: `backend/src/infrastructure/persistence/in-memory-transaction.repository.ts`

- [ ] **Step 1: Create SHA-256 hasher service**

```typescript
// backend/src/infrastructure/cryptography/sha256-hasher.service.ts
import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { IHasher } from '../../domain/interfaces';

@Injectable()
export class Sha256HasherService implements IHasher {
  hash(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }
}
```

- [ ] **Step 2: Create in-memory blockchain repository**

```typescript
// backend/src/infrastructure/persistence/in-memory-blockchain.repository.ts
import { Injectable } from '@nestjs/common';
import { Block } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryBlockchainRepository implements IBlockchainRepository {
  private chain: Block[] = [];

  constructor() {
    this.chain.push(Block.createGenesis());
  }

  getChain(): Block[] {
    return [...this.chain];
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  addBlock(block: Block): void {
    this.chain.push(block);
  }

  getLength(): number {
    return this.chain.length;
  }
}
```

- [ ] **Step 3: Create in-memory wallet repository**

```typescript
// backend/src/infrastructure/persistence/in-memory-wallet.repository.ts
import { Injectable } from '@nestjs/common';
import { Wallet } from '../../domain/entities';
import { IWalletRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryWalletRepository implements IWalletRepository {
  private wallets: Map<string, Wallet> = new Map();

  save(wallet: Wallet): void {
    this.wallets.set(wallet.address, wallet);
  }

  findByAddress(address: string): Wallet | null {
    return this.wallets.get(address) || null;
  }

  findAll(): Wallet[] {
    return Array.from(this.wallets.values());
  }
}
```

- [ ] **Step 4: Create in-memory transaction repository**

```typescript
// backend/src/infrastructure/persistence/in-memory-transaction.repository.ts
import { Injectable } from '@nestjs/common';
import { Transaction } from '../../domain/entities';
import { ITransactionRepository } from '../../domain/interfaces';

@Injectable()
export class InMemoryTransactionRepository implements ITransactionRepository {
  private mempool: Transaction[] = [];

  addToMempool(transaction: Transaction): void {
    this.mempool.push(transaction);
  }

  getMempool(): Transaction[] {
    return [...this.mempool];
  }

  clearMempool(): void {
    this.mempool = [];
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/infrastructure && git commit -m "feat: add in-memory repositories and SHA-256 hasher service"
```

---

### Task 7: Simple Use Cases (TDD)

**Files:**
- Create: `backend/src/application/use-cases/get-blockchain.use-case.ts`
- Create: `backend/src/application/use-cases/get-balance.use-case.ts`
- Create: `backend/src/application/use-cases/get-balance.use-case.spec.ts`
- Create: `backend/src/application/use-cases/get-mempool.use-case.ts`

- [ ] **Step 1: Create GetBlockchainUseCase**

```typescript
// backend/src/application/use-cases/get-blockchain.use-case.ts
import { Block } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

export class GetBlockchainUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(): Block[] {
    return this.blockchainRepository.getChain();
  }
}
```

- [ ] **Step 2: Create GetMempoolUseCase**

```typescript
// backend/src/application/use-cases/get-mempool.use-case.ts
import { Transaction } from '../../domain/entities';
import { ITransactionRepository } from '../../domain/interfaces';

export class GetMempoolUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
  ) {}

  execute(): Transaction[] {
    return this.transactionRepository.getMempool();
  }
}
```

- [ ] **Step 3: Write failing GetBalance tests**

```typescript
// backend/src/application/use-cases/get-balance.use-case.spec.ts
import { GetBalanceUseCase } from './get-balance.use-case';
import { Block } from '../../domain/entities';
import { Transaction } from '../../domain/entities';
import { IBlockchainRepository } from '../../domain/interfaces';

describe('GetBalanceUseCase', () => {
  let useCase: GetBalanceUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    useCase = new GetBalanceUseCase(mockBlockchainRepo);
  });

  it('should return 0 for address with no transactions', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);

    expect(useCase.execute('unknown-addr')).toBe(0);
  });

  it('should sum mining rewards', () => {
    const genesis = Block.createGenesis();
    const tx = new Transaction(null, 'miner', 50);
    const block = new Block(1, [tx], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);

    expect(useCase.execute('miner')).toBe(50);
  });

  it('should subtract sent amounts', () => {
    const genesis = Block.createGenesis();
    const reward = new Transaction(null, 'miner', 50);
    const send = new Transaction('miner', 'other', 20);
    const block = new Block(1, [reward, send], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);

    expect(useCase.execute('miner')).toBe(30);
    expect(useCase.execute('other')).toBe(20);
  });
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `cd backend && npx jest src/application/use-cases/get-balance.use-case.spec.ts --verbose`
Expected: FAIL

- [ ] **Step 5: Implement GetBalanceUseCase**

```typescript
// backend/src/application/use-cases/get-balance.use-case.ts
import { IBlockchainRepository } from '../../domain/interfaces';

export class GetBalanceUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(address: string): number {
    const chain = this.blockchainRepository.getChain();
    let balance = 0;

    for (const block of chain) {
      for (const tx of block.transactions) {
        if (tx.toAddress === address) balance += tx.amount;
        if (tx.fromAddress === address) balance -= tx.amount;
      }
    }

    return balance;
  }
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `cd backend && npx jest src/application/use-cases/get-balance.use-case.spec.ts --verbose`
Expected: All 3 tests PASS

- [ ] **Step 7: Commit**

```bash
git add backend/src/application/use-cases && git commit -m "feat: add GetBlockchain, GetMempool, and GetBalance use cases"
```

---

### Task 8: CreateWallet Use Case (TDD)

**Files:**
- Create: `backend/src/application/use-cases/create-wallet.use-case.ts`
- Create: `backend/src/application/use-cases/create-wallet.use-case.spec.ts`
- Create: `backend/src/application/dtos/wallet-response.dto.ts`

- [ ] **Step 1: Create WalletResponseDto**

```typescript
// backend/src/application/dtos/wallet-response.dto.ts
export class WalletResponseDto {
  address: string;
  publicKey: string;
  privateKey?: string;
}
```

- [ ] **Step 2: Write failing tests**

```typescript
// backend/src/application/use-cases/create-wallet.use-case.spec.ts
import { CreateWalletUseCase } from './create-wallet.use-case';
import { IWalletRepository } from '../../domain/interfaces';

describe('CreateWalletUseCase', () => {
  let useCase: CreateWalletUseCase;
  let mockWalletRepo: jest.Mocked<IWalletRepository>;

  beforeEach(() => {
    mockWalletRepo = {
      save: jest.fn(),
      findByAddress: jest.fn(),
      findAll: jest.fn(),
    };
    useCase = new CreateWalletUseCase(mockWalletRepo);
  });

  it('should create a wallet and save it', () => {
    const result = useCase.execute();

    expect(result.address).toHaveLength(64);
    expect(result.publicKey).toContain('BEGIN PUBLIC KEY');
    expect(result.privateKey).toContain('BEGIN PRIVATE KEY');
    expect(mockWalletRepo.save).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `cd backend && npx jest src/application/use-cases/create-wallet.use-case.spec.ts --verbose`
Expected: FAIL

- [ ] **Step 4: Implement CreateWalletUseCase**

```typescript
// backend/src/application/use-cases/create-wallet.use-case.ts
import { Wallet } from '../../domain/entities';
import { IWalletRepository } from '../../domain/interfaces';
import { WalletResponseDto } from '../dtos/wallet-response.dto';

export class CreateWalletUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  execute(): WalletResponseDto {
    const wallet = new Wallet();
    this.walletRepository.save(wallet);

    return {
      address: wallet.address,
      publicKey: wallet.publicKey,
      privateKey: wallet.privateKey,
    };
  }
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd backend && npx jest src/application/use-cases/create-wallet.use-case.spec.ts --verbose`
Expected: All tests PASS

- [ ] **Step 6: Commit**

```bash
git add backend/src/application && git commit -m "feat: add CreateWallet use case"
```

---

### Task 9: CreateTransaction Use Case (TDD)

**Files:**
- Create: `backend/src/application/use-cases/create-transaction.use-case.ts`
- Create: `backend/src/application/use-cases/create-transaction.use-case.spec.ts`
- Create: `backend/src/application/dtos/create-transaction.dto.ts`

- [ ] **Step 1: Create DTO**

```typescript
// backend/src/application/dtos/create-transaction.dto.ts
export class CreateTransactionInput {
  fromAddress: string;
  toAddress: string;
  amount: number;
  privateKey: string;
}
```

- [ ] **Step 2: Write failing tests**

```typescript
// backend/src/application/use-cases/create-transaction.use-case.spec.ts
import { CreateTransactionUseCase } from './create-transaction.use-case';
import { IBlockchainRepository, ITransactionRepository, IWalletRepository } from '../../domain/interfaces';
import { Wallet, Block, Transaction } from '../../domain/entities';

describe('CreateTransactionUseCase', () => {
  let useCase: CreateTransactionUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;
  let mockTransactionRepo: jest.Mocked<ITransactionRepository>;
  let mockWalletRepo: jest.Mocked<IWalletRepository>;
  let senderWallet: Wallet;

  beforeEach(() => {
    senderWallet = new Wallet();

    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    mockTransactionRepo = {
      addToMempool: jest.fn(),
      getMempool: jest.fn().mockReturnValue([]),
      clearMempool: jest.fn(),
    };
    mockWalletRepo = {
      save: jest.fn(),
      findByAddress: jest.fn(),
      findAll: jest.fn(),
    };

    useCase = new CreateTransactionUseCase(
      mockBlockchainRepo,
      mockTransactionRepo,
      mockWalletRepo,
    );
  });

  it('should create and add a valid transaction to mempool', () => {
    // Give sender 50 coins via a mined block
    const genesis = Block.createGenesis();
    const reward = new Transaction(null, senderWallet.address, 50);
    const block = new Block(1, [reward], genesis.hash);
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block]);
    mockWalletRepo.findByAddress.mockReturnValue(senderWallet);

    useCase.execute({
      fromAddress: senderWallet.address,
      toAddress: 'recipient',
      amount: 10,
      privateKey: senderWallet.privateKey,
    });

    expect(mockTransactionRepo.addToMempool).toHaveBeenCalledTimes(1);
  });

  it('should throw InsufficientBalanceException when balance is too low', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);
    mockWalletRepo.findByAddress.mockReturnValue(senderWallet);

    expect(() =>
      useCase.execute({
        fromAddress: senderWallet.address,
        toAddress: 'recipient',
        amount: 100,
        privateKey: senderWallet.privateKey,
      }),
    ).toThrow('Insufficient balance');
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `cd backend && npx jest src/application/use-cases/create-transaction.use-case.spec.ts --verbose`
Expected: FAIL

- [ ] **Step 4: Implement CreateTransactionUseCase**

```typescript
// backend/src/application/use-cases/create-transaction.use-case.ts
import { Transaction } from '../../domain/entities';
import { InsufficientBalanceException, InvalidSignatureException } from '../../domain/exceptions';
import { IBlockchainRepository, ITransactionRepository, IWalletRepository } from '../../domain/interfaces';
import { GetBalanceUseCase } from './get-balance.use-case';
import { CreateTransactionInput } from '../dtos/create-transaction.dto';

export class CreateTransactionUseCase {
  private getBalance: GetBalanceUseCase;

  constructor(
    private readonly blockchainRepository: IBlockchainRepository,
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
  ) {
    this.getBalance = new GetBalanceUseCase(blockchainRepository);
  }

  execute(input: CreateTransactionInput): Transaction {
    const balance = this.getBalance.execute(input.fromAddress);
    if (balance < input.amount) {
      throw new InsufficientBalanceException(
        input.fromAddress,
        balance,
        input.amount,
      );
    }

    const wallet = this.walletRepository.findByAddress(input.fromAddress);
    if (!wallet) {
      throw new InvalidSignatureException('Wallet not found for address');
    }

    const tx = new Transaction(input.fromAddress, input.toAddress, input.amount);
    tx.sign(input.privateKey, wallet.publicKey);

    if (!tx.isValid()) {
      throw new InvalidSignatureException();
    }

    this.transactionRepository.addToMempool(tx);
    return tx;
  }
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd backend && npx jest src/application/use-cases/create-transaction.use-case.spec.ts --verbose`
Expected: All tests PASS

- [ ] **Step 6: Commit**

```bash
git add backend/src/application && git commit -m "feat: add CreateTransaction use case with balance validation"
```

---

### Task 10: MineBlock Use Case (TDD)

**Files:**
- Create: `backend/src/application/use-cases/mine-block.use-case.ts`
- Create: `backend/src/application/use-cases/mine-block.use-case.spec.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// backend/src/application/use-cases/mine-block.use-case.spec.ts
import { MineBlockUseCase } from './mine-block.use-case';
import { IBlockchainRepository, ITransactionRepository } from '../../domain/interfaces';
import { Block, Transaction } from '../../domain/entities';
import { lastValueFrom, toArray } from 'rxjs';

describe('MineBlockUseCase', () => {
  let useCase: MineBlockUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;
  let mockTransactionRepo: jest.Mocked<ITransactionRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    mockTransactionRepo = {
      addToMempool: jest.fn(),
      getMempool: jest.fn().mockReturnValue([]),
      clearMempool: jest.fn(),
    };

    const genesis = Block.createGenesis();
    mockBlockchainRepo.getLatestBlock.mockReturnValue(genesis);
    mockBlockchainRepo.getLength.mockReturnValue(1);

    useCase = new MineBlockUseCase(mockBlockchainRepo, mockTransactionRepo);
  });

  it('should mine a block with coinbase transaction', async () => {
    const events = await lastValueFrom(
      useCase.execute('miner-address').pipe(toArray()),
    );

    const lastEvent = events[events.length - 1];
    expect(lastEvent.type).toBe('block-mined');
    expect(lastEvent.block).toBeDefined();
    expect(lastEvent.block!.transactions[0].fromAddress).toBeNull();
    expect(lastEvent.block!.transactions[0].toAddress).toBe('miner-address');
    expect(lastEvent.block!.transactions[0].amount).toBe(50);
    expect(mockBlockchainRepo.addBlock).toHaveBeenCalledTimes(1);
    expect(mockTransactionRepo.clearMempool).toHaveBeenCalledTimes(1);
  });

  it('should include mempool transactions', async () => {
    const pendingTx = new Transaction('addr1', 'addr2', 10);
    mockTransactionRepo.getMempool.mockReturnValue([pendingTx]);

    const events = await lastValueFrom(
      useCase.execute('miner-address').pipe(toArray()),
    );

    const lastEvent = events[events.length - 1];
    // coinbase + pending tx
    expect(lastEvent.block!.transactions).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && npx jest src/application/use-cases/mine-block.use-case.spec.ts --verbose`
Expected: FAIL

- [ ] **Step 3: Implement MineBlockUseCase**

```typescript
// backend/src/application/use-cases/mine-block.use-case.ts
import { Observable } from 'rxjs';
import { Block, Transaction } from '../../domain/entities';
import { IBlockchainRepository, ITransactionRepository } from '../../domain/interfaces';

const MINING_REWARD = 50;
const DIFFICULTY = 2;

export interface MiningEvent {
  type: 'mining' | 'block-mined';
  nonce: number;
  hash: string;
  block?: Block;
}

export class MineBlockUseCase {
  constructor(
    private readonly blockchainRepository: IBlockchainRepository,
    private readonly transactionRepository: ITransactionRepository,
  ) {}

  execute(minerAddress: string): Observable<MiningEvent> {
    return new Observable((subscriber) => {
      const coinbaseTx = new Transaction(null, minerAddress, MINING_REWARD);
      const pendingTxs = this.transactionRepository.getMempool();
      const allTransactions = [coinbaseTx, ...pendingTxs];

      const latestBlock = this.blockchainRepository.getLatestBlock();
      const newBlock = new Block(
        this.blockchainRepository.getLength(),
        allTransactions,
        latestBlock.hash,
      );

      const miningObservable = newBlock.mineBlock(DIFFICULTY);

      const subscription = miningObservable.subscribe({
        next: ({ nonce, hash }) => {
          subscriber.next({ type: 'mining', nonce, hash });
        },
        complete: () => {
          this.blockchainRepository.addBlock(newBlock);
          this.transactionRepository.clearMempool();
          subscriber.next({
            type: 'block-mined',
            nonce: newBlock.nonce,
            hash: newBlock.hash,
            block: newBlock,
          });
          subscriber.complete();
        },
        error: (err) => subscriber.error(err),
      });

      return () => subscription.unsubscribe();
    });
  }
}
```

- [ ] **Step 4: Run tests, verify pass, commit**

Run: `cd backend && npx jest src/application/use-cases/mine-block.use-case.spec.ts --verbose`

```bash
git add backend/src/application/use-cases/mine-block* && git commit -m "feat: add MineBlock use case with Observable mining progress"
```

---

### Task 11: ValidateChain Use Case (TDD)

**Files:**
- Create: `backend/src/application/use-cases/validate-chain.use-case.ts`
- Create: `backend/src/application/use-cases/validate-chain.use-case.spec.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// backend/src/application/use-cases/validate-chain.use-case.spec.ts
import { ValidateChainUseCase } from './validate-chain.use-case';
import { IBlockchainRepository } from '../../domain/interfaces';
import { Block, Transaction } from '../../domain/entities';

describe('ValidateChainUseCase', () => {
  let useCase: ValidateChainUseCase;
  let mockBlockchainRepo: jest.Mocked<IBlockchainRepository>;

  beforeEach(() => {
    mockBlockchainRepo = {
      getChain: jest.fn(),
      getLatestBlock: jest.fn(),
      addBlock: jest.fn(),
      getLength: jest.fn(),
    };
    useCase = new ValidateChainUseCase(mockBlockchainRepo);
  });

  it('should validate a correct chain', () => {
    const genesis = Block.createGenesis();
    mockBlockchainRepo.getChain.mockReturnValue([genesis]);

    const result = useCase.execute();
    expect(result.isValid).toBe(true);
  });

  it('should detect a tampered block hash', () => {
    const genesis = Block.createGenesis();
    const block1 = new Block(1, [], genesis.hash);
    block1.hash = block1.calculateHash();
    // tamper
    block1.hash = 'tampered-hash';
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block1]);

    const result = useCase.execute();
    expect(result.isValid).toBe(false);
    expect(result.invalidBlockIndex).toBe(1);
  });

  it('should detect broken previousHash link', () => {
    const genesis = Block.createGenesis();
    const block1 = new Block(1, [], 'wrong-previous-hash');
    block1.hash = block1.calculateHash();
    mockBlockchainRepo.getChain.mockReturnValue([genesis, block1]);

    const result = useCase.execute();
    expect(result.isValid).toBe(false);
    expect(result.invalidBlockIndex).toBe(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && npx jest src/application/use-cases/validate-chain.use-case.spec.ts --verbose`
Expected: FAIL — cannot find module `./validate-chain.use-case`

- [ ] **Step 3: Implement ValidateChainUseCase**

```typescript
// backend/src/application/use-cases/validate-chain.use-case.ts
import { IBlockchainRepository } from '../../domain/interfaces';

export interface ChainValidationResult {
  isValid: boolean;
  invalidBlockIndex?: number;
}

export class ValidateChainUseCase {
  constructor(private readonly blockchainRepository: IBlockchainRepository) {}

  execute(): ChainValidationResult {
    const chain = this.blockchainRepository.getChain();

    for (let i = 1; i < chain.length; i++) {
      const current = chain[i];
      const previous = chain[i - 1];

      if (current.hash !== current.calculateHash()) {
        return { isValid: false, invalidBlockIndex: i };
      }

      if (current.previousHash !== previous.hash) {
        return { isValid: false, invalidBlockIndex: i };
      }
    }

    return { isValid: true };
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd backend && npx jest src/application/use-cases/validate-chain.use-case.spec.ts --verbose`
Expected: All 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add backend/src/application/use-cases/validate-chain* && git commit -m "feat: add ValidateChain use case"
```

---

### Task 12: Controllers, Exception Filter & NestJS Modules

**Files:**
- Create: `backend/src/infrastructure/http/dtos/create-transaction-request.dto.ts`
- Create: `backend/src/infrastructure/http/blockchain.controller.ts`
- Create: `backend/src/infrastructure/http/wallet.controller.ts`
- Create: `backend/src/infrastructure/http/transaction.controller.ts`
- Create: `backend/src/infrastructure/http/filters/domain-exception.filter.ts`
- Create: `backend/src/modules/blockchain.module.ts`
- Create: `backend/src/modules/wallet.module.ts`
- Create: `backend/src/modules/transaction.module.ts`
- Modify: `backend/src/app.module.ts`

- [ ] **Step 1: Create infrastructure-level request DTO with class-validator**

```typescript
// backend/src/infrastructure/http/dtos/create-transaction-request.dto.ts
import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreateTransactionRequestDto {
  @IsString()
  @IsNotEmpty()
  fromAddress: string;

  @IsString()
  @IsNotEmpty()
  toAddress: string;

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @IsNotEmpty()
  privateKey: string;
}
```

- [ ] **Step 2: Create domain exception filter**

```typescript
// backend/src/infrastructure/http/filters/domain-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import {
  DomainException,
  InsufficientBalanceException,
  InvalidSignatureException,
  InvalidBlockException,
  InvalidChainException,
} from '../../../domain/exceptions';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;

    if (
      exception instanceof InsufficientBalanceException ||
      exception instanceof InvalidSignatureException
    ) {
      statusCode = HttpStatus.BAD_REQUEST;
    } else if (
      exception instanceof InvalidBlockException ||
      exception instanceof InvalidChainException
    ) {
      statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
    }

    response.status(statusCode).json({
      statusCode,
      message: exception.message,
      error: exception.name,
    });
  }
}
```

- [ ] **Step 3: Create blockchain controller**

```typescript
// backend/src/infrastructure/http/blockchain.controller.ts
import { Controller, Get, Param, Sse, HttpException, HttpStatus } from '@nestjs/common';
import { Observable, map } from 'rxjs';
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
```

- [ ] **Step 4: Create wallet controller**

```typescript
// backend/src/infrastructure/http/wallet.controller.ts
import { Controller, Get, Post, Param } from '@nestjs/common';
import { CreateWalletUseCase } from '../../application/use-cases/create-wallet.use-case';
import { GetBalanceUseCase } from '../../application/use-cases/get-balance.use-case';
import { IWalletRepository } from '../../domain/interfaces';
import { Inject } from '@nestjs/common';

@Controller('wallets')
export class WalletController {
  constructor(
    private readonly createWalletUseCase: CreateWalletUseCase,
    private readonly getBalanceUseCase: GetBalanceUseCase,
    @Inject('IWalletRepository')
    private readonly walletRepository: IWalletRepository,
  ) {}

  @Post()
  create() {
    return this.createWalletUseCase.execute();
  }

  @Get()
  findAll() {
    return this.walletRepository.findAll().map((w) => ({
      address: w.address,
      publicKey: w.publicKey,
    }));
  }

  @Get(':address/balance')
  getBalance(@Param('address') address: string) {
    return { address, balance: this.getBalanceUseCase.execute(address) };
  }
}
```

- [ ] **Step 5: Create transaction controller**

```typescript
// backend/src/infrastructure/http/transaction.controller.ts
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
```

- [ ] **Step 6: Create NestJS modules with DI wiring**

```typescript
// backend/src/modules/blockchain.module.ts
import { Module } from '@nestjs/common';
import { BlockchainController } from '../infrastructure/http/blockchain.controller';
import { InMemoryBlockchainRepository } from '../infrastructure/persistence/in-memory-blockchain.repository';
import { InMemoryTransactionRepository } from '../infrastructure/persistence/in-memory-transaction.repository';
import { GetBlockchainUseCase } from '../application/use-cases/get-blockchain.use-case';
import { ValidateChainUseCase } from '../application/use-cases/validate-chain.use-case';
import { MineBlockUseCase } from '../application/use-cases/mine-block.use-case';

@Module({
  controllers: [BlockchainController],
  providers: [
    {
      provide: 'IBlockchainRepository',
      useClass: InMemoryBlockchainRepository,
    },
    {
      provide: 'ITransactionRepository',
      useClass: InMemoryTransactionRepository,
    },
    {
      provide: GetBlockchainUseCase,
      useFactory: (repo) => new GetBlockchainUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
    {
      provide: ValidateChainUseCase,
      useFactory: (repo) => new ValidateChainUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
    {
      provide: MineBlockUseCase,
      useFactory: (blockchainRepo, txRepo) =>
        new MineBlockUseCase(blockchainRepo, txRepo),
      inject: ['IBlockchainRepository', 'ITransactionRepository'],
    },
  ],
  exports: ['IBlockchainRepository', 'ITransactionRepository'],
})
export class BlockchainModule {}
```

```typescript
// backend/src/modules/wallet.module.ts
import { Module } from '@nestjs/common';
import { WalletController } from '../infrastructure/http/wallet.controller';
import { InMemoryWalletRepository } from '../infrastructure/persistence/in-memory-wallet.repository';
import { CreateWalletUseCase } from '../application/use-cases/create-wallet.use-case';
import { GetBalanceUseCase } from '../application/use-cases/get-balance.use-case';
import { BlockchainModule } from './blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [WalletController],
  providers: [
    {
      provide: 'IWalletRepository',
      useClass: InMemoryWalletRepository,
    },
    {
      provide: CreateWalletUseCase,
      useFactory: (repo) => new CreateWalletUseCase(repo),
      inject: ['IWalletRepository'],
    },
    {
      provide: GetBalanceUseCase,
      useFactory: (repo) => new GetBalanceUseCase(repo),
      inject: ['IBlockchainRepository'],
    },
  ],
  exports: ['IWalletRepository'],
})
export class WalletModule {}
```

```typescript
// backend/src/modules/transaction.module.ts
import { Module } from '@nestjs/common';
import { TransactionController } from '../infrastructure/http/transaction.controller';
import { CreateTransactionUseCase } from '../application/use-cases/create-transaction.use-case';
import { GetMempoolUseCase } from '../application/use-cases/get-mempool.use-case';
import { BlockchainModule } from './blockchain.module';
import { WalletModule } from './wallet.module';

@Module({
  imports: [BlockchainModule, WalletModule],
  controllers: [TransactionController],
  providers: [
    {
      provide: CreateTransactionUseCase,
      useFactory: (blockchainRepo, txRepo, walletRepo) =>
        new CreateTransactionUseCase(blockchainRepo, txRepo, walletRepo),
      inject: ['IBlockchainRepository', 'ITransactionRepository', 'IWalletRepository'],
    },
    {
      provide: GetMempoolUseCase,
      useFactory: (repo) => new GetMempoolUseCase(repo),
      inject: ['ITransactionRepository'],
    },
  ],
})
export class TransactionModule {}
```

- [ ] **Step 7: Update AppModule and register exception filter**

```typescript
// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { BlockchainModule } from './modules/blockchain.module';
import { WalletModule } from './modules/wallet.module';
import { TransactionModule } from './modules/transaction.module';
import { DomainExceptionFilter } from './infrastructure/http/filters/domain-exception.filter';

@Module({
  imports: [BlockchainModule, WalletModule, TransactionModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
  ],
})
export class AppModule {}
```

- [ ] **Step 8: Verify backend starts**

Run: `cd backend && npm run build`
Expected: Compilation succeeds with no errors

- [ ] **Step 9: Run all backend tests**

Run: `cd backend && npm test`
Expected: All tests pass

- [ ] **Step 10: Commit**

```bash
git add backend/src && git commit -m "feat: add controllers, exception filter, and NestJS module wiring"
```

---

## Chunk 3: Frontend

### Task 13: Frontend Scaffolding (Types, API Service, Layout)

**Files:**
- Create: `frontend/src/types/index.ts`
- Create: `frontend/src/services/api.ts`
- Create: `frontend/src/utils/format.ts`
- Create: `frontend/src/components/Navbar.tsx`
- Create: `frontend/src/App.tsx` (replace)

- [ ] **Step 1: Create shared types**

```typescript
// frontend/src/types/index.ts
export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  hash: string;
  nonce: number;
}

export interface Transaction {
  fromAddress: string | null;
  toAddress: string;
  amount: number;
  timestamp: number;
  signature: string | null;
}

export interface WalletInfo {
  address: string;
  publicKey: string;
  privateKey?: string;
}

export interface WalletBalance {
  address: string;
  balance: number;
}

export interface MiningEvent {
  type: 'mining' | 'block-mined';
  nonce: number;
  hash: string;
  block?: Block;
}

export interface ChainValidation {
  isValid: boolean;
  invalidBlockIndex?: number;
}
```

- [ ] **Step 2: Create API service**

```typescript
// frontend/src/services/api.ts
import axios from 'axios';
import { Block, WalletInfo, WalletBalance, Transaction, ChainValidation } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

export const blockchainApi = {
  getChain: () => api.get<Block[]>('/blockchain').then((r) => r.data),
  validate: () => api.get<ChainValidation>('/blockchain/validate').then((r) => r.data),
};

export const walletApi = {
  create: () => api.post<WalletInfo>('/wallets').then((r) => r.data),
  getAll: () => api.get<WalletInfo[]>('/wallets').then((r) => r.data),
  getBalance: (address: string) =>
    api.get<WalletBalance>(`/wallets/${address}/balance`).then((r) => r.data),
};

export const transactionApi = {
  create: (data: { fromAddress: string; toAddress: string; amount: number; privateKey: string }) =>
    api.post<Transaction>('/transactions', data).then((r) => r.data),
  getMempool: () => api.get<Transaction[]>('/transactions/mempool').then((r) => r.data),
};
```

- [ ] **Step 3: Create format utilities**

```typescript
// frontend/src/utils/format.ts
export function truncateHash(hash: string, chars = 8): string {
  return `${hash.slice(0, chars)}...${hash.slice(-chars)}`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}
```

- [ ] **Step 4: Create Navbar component**

```tsx
// frontend/src/components/Navbar.tsx
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Chain' },
  { to: '/mine', label: 'Mine' },
  { to: '/wallets', label: 'Wallets' },
  { to: '/transactions', label: 'Transactions' },
];

export function Navbar() {
  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-8">
        <span className="text-sky-400 font-bold text-lg tracking-wide">
          Mini Blockchain
        </span>
        <div className="flex gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-700 text-sky-400'
                    : 'text-slate-300 hover:text-sky-400 hover:bg-slate-700/50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 5: Replace App.tsx with routing**

```tsx
// frontend/src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ChainPage } from './pages/ChainPage';
import { MinePage } from './pages/MinePage';
import { WalletsPage } from './pages/WalletsPage';
import { TransactionsPage } from './pages/TransactionsPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-900 text-slate-300">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<ChainPage />} />
            <Route path="/mine" element={<MinePage />} />
            <Route path="/wallets" element={<WalletsPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src && git commit -m "feat: add frontend scaffolding with types, API service, navbar, and routing"
```

---

### Task 14: Chain Page (BlockCard, BlockChain, useBlockchain)

**Files:**
- Create: `frontend/src/hooks/useBlockchain.ts`
- Create: `frontend/src/components/BlockCard.tsx`
- Create: `frontend/src/components/BlockChain.tsx`
- Create: `frontend/src/pages/ChainPage.tsx`

- [ ] **Step 1: Create useBlockchain hook**

```typescript
// frontend/src/hooks/useBlockchain.ts
import { useState, useCallback } from 'react';
import { Block, ChainValidation } from '../types';
import { blockchainApi } from '../services/api';

export function useBlockchain() {
  const [chain, setChain] = useState<Block[]>([]);
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState<ChainValidation | null>(null);

  const fetchChain = useCallback(async () => {
    setLoading(true);
    try {
      const data = await blockchainApi.getChain();
      setChain(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const validateChain = useCallback(async () => {
    const result = await blockchainApi.validate();
    setValidation(result);
    return result;
  }, []);

  return { chain, loading, fetchChain, validation, validateChain };
}
```

- [ ] **Step 2: Create BlockCard component**

```tsx
// frontend/src/components/BlockCard.tsx
import { useState } from 'react';
import { Block } from '../types';
import { truncateHash, formatDate } from '../utils/format';

interface Props {
  block: Block;
  isLatest: boolean;
}

export function BlockCard({ block, isLatest }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className={`min-w-[200px] rounded-lg p-4 cursor-pointer transition-all border ${
        isLatest
          ? 'border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
          : 'border-slate-700'
      } bg-slate-800 hover:border-sky-400/50`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sky-400 font-semibold text-sm">
          {block.index === 0 ? 'Genesis' : `Block #${block.index}`}
        </span>
        {isLatest && (
          <span className="text-green-500 text-xs">● latest</span>
        )}
      </div>
      <p className="text-slate-500 text-xs font-mono">
        {truncateHash(block.hash)}
      </p>
      <p className="text-slate-500 text-xs mt-1">
        {block.transactions.length} tx · nonce {block.nonce}
      </p>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-700 text-xs space-y-1">
          <p><span className="text-slate-500">Hash:</span> <span className="font-mono text-slate-400 break-all">{block.hash}</span></p>
          <p><span className="text-slate-500">Prev:</span> <span className="font-mono text-slate-400 break-all">{block.previousHash}</span></p>
          <p><span className="text-slate-500">Time:</span> {formatDate(block.timestamp)}</p>
          {block.transactions.map((tx, i) => (
            <div key={i} className="bg-slate-900 rounded p-2 mt-1">
              <p>{tx.fromAddress ? truncateHash(tx.fromAddress) : 'Coinbase'} → {truncateHash(tx.toAddress)} · {tx.amount} coins</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create BlockChain visualization**

```tsx
// frontend/src/components/BlockChain.tsx
import { Block } from '../types';
import { BlockCard } from './BlockCard';

interface Props {
  chain: Block[];
}

export function BlockChain({ chain }: Props) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-4">
      {chain.map((block, index) => (
        <div key={block.index} className="flex items-center shrink-0">
          {index > 0 && (
            <span className="text-sky-400 text-xl px-2">→</span>
          )}
          <BlockCard block={block} isLatest={index === chain.length - 1} />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create ChainPage**

```tsx
// frontend/src/pages/ChainPage.tsx
import { useEffect } from 'react';
import { useBlockchain } from '../hooks/useBlockchain';
import { BlockChain } from '../components/BlockChain';

export function ChainPage() {
  const { chain, loading, fetchChain, validation, validateChain } = useBlockchain();

  useEffect(() => {
    fetchChain();
  }, [fetchChain]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-sky-400">Blockchain</h1>
        <div className="flex gap-2">
          <button
            onClick={fetchChain}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
          >
            Refresh
          </button>
          <button
            onClick={validateChain}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
          >
            Validate
          </button>
        </div>
      </div>

      {validation && (
        <div className={`mb-4 p-3 rounded text-sm ${
          validation.isValid
            ? 'bg-green-500/10 border border-green-500/30 text-green-400'
            : 'bg-red-500/10 border border-red-500/30 text-red-400'
        }`}>
          {validation.isValid
            ? 'Chain is valid ✓'
            : `Chain invalid at block #${validation.invalidBlockIndex}`}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : chain.length === 0 ? (
        <p className="text-slate-500">No blocks yet</p>
      ) : (
        <BlockChain chain={chain} />
      )}
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src && git commit -m "feat: add Chain page with horizontal block visualization"
```

---

### Task 15: Wallets Page

**Files:**
- Create: `frontend/src/hooks/useWallets.ts`
- Create: `frontend/src/components/WalletCard.tsx`
- Create: `frontend/src/pages/WalletsPage.tsx`

- [ ] **Step 1: Create useWallets hook**

```typescript
// frontend/src/hooks/useWallets.ts
import { useState, useCallback } from 'react';
import { WalletInfo, WalletBalance } from '../types';
import { walletApi } from '../services/api';

export function useWallets() {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [newWallet, setNewWallet] = useState<WalletInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWallets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await walletApi.getAll();
      setWallets(data);
      const balanceResults = await Promise.all(
        data.map((w) => walletApi.getBalance(w.address)),
      );
      const balanceMap: Record<string, number> = {};
      balanceResults.forEach((b) => (balanceMap[b.address] = b.balance));
      setBalances(balanceMap);
    } finally {
      setLoading(false);
    }
  }, []);

  const createWallet = useCallback(async () => {
    const wallet = await walletApi.create();
    setNewWallet(wallet);
    await fetchWallets();
    return wallet;
  }, [fetchWallets]);

  const dismissNewWallet = useCallback(() => setNewWallet(null), []);

  return { wallets, balances, loading, fetchWallets, createWallet, newWallet, dismissNewWallet };
}
```

- [ ] **Step 2: Create WalletCard component**

```tsx
// frontend/src/components/WalletCard.tsx
import { truncateHash } from '../utils/format';

interface Props {
  address: string;
  publicKey: string;
  balance: number;
}

export function WalletCard({ address, publicKey, balance }: Props) {
  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sky-400 font-semibold text-sm">Wallet</span>
        <span className="text-green-500 font-mono text-sm">{balance} coins</span>
      </div>
      <div className="space-y-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 w-16">Address:</span>
          <span className="font-mono text-slate-400">{truncateHash(address, 12)}</span>
          <button
            onClick={() => copyToClipboard(address)}
            className="text-sky-400 hover:text-sky-300 text-xs"
          >
            Copy
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 w-16">PubKey:</span>
          <span className="font-mono text-slate-400 truncate max-w-[200px]">{publicKey.slice(27, 67)}...</span>
          <button
            onClick={() => copyToClipboard(publicKey)}
            className="text-sky-400 hover:text-sky-300 text-xs"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create WalletsPage with new-wallet modal**

```tsx
// frontend/src/pages/WalletsPage.tsx
import { useEffect } from 'react';
import { useWallets } from '../hooks/useWallets';
import { WalletCard } from '../components/WalletCard';

export function WalletsPage() {
  const { wallets, balances, loading, fetchWallets, createWallet, newWallet, dismissNewWallet } = useWallets();

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-sky-400">Wallets</h1>
        <button
          onClick={createWallet}
          className="px-4 py-2 bg-sky-400 text-slate-900 rounded font-medium text-sm hover:bg-sky-300 transition-colors"
        >
          Create Wallet
        </button>
      </div>

      {newWallet && (
        <div className="mb-6 bg-slate-800 border border-sky-400 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sky-400 font-semibold">New Wallet Created</h3>
            <button onClick={dismissNewWallet} className="text-slate-500 hover:text-slate-300">✕</button>
          </div>
          <p className="text-red-400 text-xs mb-3">
            Save your private key now. It will NOT be shown again.
          </p>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-500">Address: </span>
              <span className="font-mono text-slate-300 break-all">{newWallet.address}</span>
            </div>
            <div>
              <span className="text-slate-500">Private Key: </span>
              <span className="font-mono text-slate-300 break-all">{newWallet.privateKey}</span>
            </div>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(newWallet.privateKey || '')}
            className="mt-3 px-3 py-1 bg-slate-700 text-sky-400 rounded text-xs hover:bg-slate-600"
          >
            Copy Private Key
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : wallets.length === 0 ? (
        <p className="text-slate-500">No wallets yet. Create one to get started.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {wallets.map((w) => (
            <WalletCard
              key={w.address}
              address={w.address}
              publicKey={w.publicKey}
              balance={balances[w.address] || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src && git commit -m "feat: add Wallets page with create, list, and balance"
```

---

### Task 16: Transactions Page

**Files:**
- Create: `frontend/src/hooks/useMempool.ts`
- Create: `frontend/src/components/TransactionForm.tsx`
- Create: `frontend/src/components/MempoolTable.tsx`
- Create: `frontend/src/pages/TransactionsPage.tsx`

- [ ] **Step 1: Create useMempool hook**

```typescript
// frontend/src/hooks/useMempool.ts
import { useState, useCallback } from 'react';
import { Transaction } from '../types';
import { transactionApi } from '../services/api';

export function useMempool() {
  const [mempool, setMempool] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMempool = useCallback(async () => {
    setLoading(true);
    try {
      const data = await transactionApi.getMempool();
      setMempool(data);
    } finally {
      setLoading(false);
    }
  }, []);

  return { mempool, loading, fetchMempool };
}
```

- [ ] **Step 2: Create TransactionForm**

```tsx
// frontend/src/components/TransactionForm.tsx
import { useState } from 'react';
import { transactionApi } from '../services/api';

interface Props {
  onSuccess: () => void;
}

export function TransactionForm({ onSuccess }: Props) {
  const [fromAddress, setFromAddress] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await transactionApi.create({
        fromAddress,
        toAddress,
        amount: Number(amount),
        privateKey,
      });
      setFromAddress('');
      setToAddress('');
      setAmount('');
      setPrivateKey('');
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Transaction failed');
    } finally {
      setSending(false);
    }
  };

  const inputClass = 'w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-300 font-mono focus:border-sky-400 focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
      <h3 className="text-sky-400 font-semibold">Send Transaction</h3>
      {error && (
        <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded p-2">{error}</p>
      )}
      <input className={inputClass} placeholder="From Address" value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} required />
      <input className={inputClass} placeholder="To Address" value={toAddress} onChange={(e) => setToAddress(e.target.value)} required />
      <input className={inputClass} type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" required />
      <textarea className={`${inputClass} h-20 resize-none`} placeholder="Private Key (PEM)" value={privateKey} onChange={(e) => setPrivateKey(e.target.value)} required />
      <button
        type="submit"
        disabled={sending}
        className="w-full py-2 bg-sky-400 text-slate-900 rounded font-medium text-sm hover:bg-sky-300 transition-colors disabled:opacity-50"
      >
        {sending ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}
```

- [ ] **Step 3: Create MempoolTable**

```tsx
// frontend/src/components/MempoolTable.tsx
import { Transaction } from '../types';
import { truncateHash } from '../utils/format';

interface Props {
  transactions: Transaction[];
}

export function MempoolTable({ transactions }: Props) {
  if (transactions.length === 0) {
    return <p className="text-slate-500 text-sm">No pending transactions</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 border-b border-slate-700">
            <th className="pb-2 font-medium">From</th>
            <th className="pb-2 font-medium">To</th>
            <th className="pb-2 font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => (
            <tr key={i} className="border-b border-slate-800">
              <td className="py-2 font-mono text-slate-400">
                {tx.fromAddress ? truncateHash(tx.fromAddress) : 'Coinbase'}
              </td>
              <td className="py-2 font-mono text-slate-400">{truncateHash(tx.toAddress)}</td>
              <td className="py-2 text-green-500">{tx.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 4: Create TransactionsPage**

```tsx
// frontend/src/pages/TransactionsPage.tsx
import { useEffect } from 'react';
import { useMempool } from '../hooks/useMempool';
import { TransactionForm } from '../components/TransactionForm';
import { MempoolTable } from '../components/MempoolTable';

export function TransactionsPage() {
  const { mempool, fetchMempool } = useMempool();

  useEffect(() => {
    fetchMempool();
  }, [fetchMempool]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <TransactionForm onSuccess={fetchMempool} />
      <div>
        <h3 className="text-sky-400 font-semibold mb-4">Mempool ({mempool.length} pending)</h3>
        <MempoolTable transactions={mempool} />
        <button
          onClick={fetchMempool}
          className="mt-4 px-4 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-300 hover:border-sky-400 transition-colors"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src && git commit -m "feat: add Transactions page with form and mempool table"
```

---

### Task 17: Mine Page (SSE Integration)

**Files:**
- Create: `frontend/src/hooks/useMining.ts`
- Create: `frontend/src/components/MiningPanel.tsx`
- Create: `frontend/src/pages/MinePage.tsx`

- [ ] **Step 1: Create useMining hook with SSE**

```typescript
// frontend/src/hooks/useMining.ts
import { useState, useCallback, useRef } from 'react';
import { MiningEvent, Block } from '../types';

export function useMining() {
  const [isMining, setIsMining] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [hash, setHash] = useState('');
  const [result, setResult] = useState<Block | null>(null);
  const [error, setError] = useState('');
  const eventSourceRef = useRef<EventSource | null>(null);

  const startMining = useCallback((address: string) => {
    setIsMining(true);
    setResult(null);
    setError('');
    setNonce(0);
    setHash('');

    const es = new EventSource(`http://localhost:3001/api/blockchain/mine/${address}`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      const data: MiningEvent = JSON.parse(event.data);

      if (data.type === 'mining') {
        setNonce(data.nonce);
        setHash(data.hash);
      } else if (data.type === 'block-mined') {
        setResult(data.block || null);
        setIsMining(false);
        es.close();
      }
    };

    es.onerror = () => {
      setError('Mining failed or connection lost');
      setIsMining(false);
      es.close();
    };
  }, []);

  const stopMining = useCallback(() => {
    eventSourceRef.current?.close();
    setIsMining(false);
  }, []);

  return { isMining, nonce, hash, result, error, startMining, stopMining };
}
```

- [ ] **Step 2: Create MiningPanel**

```tsx
// frontend/src/components/MiningPanel.tsx
import { truncateHash } from '../utils/format';

interface Props {
  isMining: boolean;
  nonce: number;
  hash: string;
}

export function MiningPanel({ isMining, nonce, hash }: Props) {
  if (!isMining) return null;

  return (
    <div className="bg-slate-800 border border-sky-400/50 rounded-lg p-4 shadow-[0_0_30px_rgba(56,189,248,0.1)]">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-3 h-3 rounded-full bg-sky-400 animate-pulse" />
        <span className="text-sky-400 font-semibold text-sm">Mining in progress...</span>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-slate-500 text-xs block mb-1">Nonce</span>
          <span className="font-mono text-2xl text-slate-300 tabular-nums">{nonce.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-500 text-xs block mb-1">Current Hash</span>
          <span className="font-mono text-slate-400 text-xs break-all">{hash || '...'}</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create MinePage**

```tsx
// frontend/src/pages/MinePage.tsx
import { useEffect, useState } from 'react';
import { useMining } from '../hooks/useMining';
import { MiningPanel } from '../components/MiningPanel';
import { walletApi } from '../services/api';
import { WalletInfo } from '../types';
import { truncateHash } from '../utils/format';

export function MinePage() {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const { isMining, nonce, hash, result, error, startMining } = useMining();

  useEffect(() => {
    walletApi.getAll().then((data) => {
      setWallets(data);
      if (data.length > 0) setSelectedAddress(data[0].address);
    });
  }, []);

  const handleMine = () => {
    if (selectedAddress) startMining(selectedAddress);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-sky-400">Mine Block</h1>

      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
        <div>
          <label className="text-slate-500 text-xs block mb-1">Miner Wallet</label>
          {wallets.length === 0 ? (
            <p className="text-slate-500 text-sm">No wallets. Create one in the Wallets page first.</p>
          ) : (
            <select
              value={selectedAddress}
              onChange={(e) => setSelectedAddress(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-300 font-mono focus:border-sky-400 focus:outline-none"
            >
              {wallets.map((w) => (
                <option key={w.address} value={w.address}>
                  {truncateHash(w.address, 12)}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={handleMine}
          disabled={isMining || !selectedAddress}
          className="w-full py-3 bg-sky-400 text-slate-900 rounded font-bold text-sm hover:bg-sky-300 transition-colors disabled:opacity-50"
        >
          {isMining ? 'Mining...' : 'Start Mining'}
        </button>
      </div>

      <MiningPanel isMining={isMining} nonce={nonce} hash={hash} />

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded p-3 text-red-400 text-sm">{error}</div>
      )}

      {result && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <h3 className="text-green-400 font-semibold mb-2">Block Mined!</h3>
          <div className="text-sm space-y-1">
            <p><span className="text-slate-500">Index:</span> {result.index}</p>
            <p><span className="text-slate-500">Hash:</span> <span className="font-mono text-slate-400 break-all">{result.hash}</span></p>
            <p><span className="text-slate-500">Nonce:</span> {result.nonce}</p>
            <p><span className="text-slate-500">Transactions:</span> {result.transactions.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Verify frontend compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

- [ ] **Step 5: Commit**

```bash
git add frontend/src && git commit -m "feat: add Mine page with SSE live nonce counter"
```

---

## Chunk 4: Testing & Final Integration

### Task 18: Frontend Hook Tests

**Files:**
- Create: `frontend/src/hooks/useBlockchain.test.tsx`
- Create: `frontend/src/hooks/useMining.test.tsx`
- Create: `frontend/src/hooks/useWallets.test.tsx`

- [ ] **Step 1: Create useBlockchain test**

```tsx
// frontend/src/hooks/useBlockchain.test.tsx
import { renderHook, act } from '@testing-library/react';
import { useBlockchain } from './useBlockchain';
import { blockchainApi } from '../services/api';
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../services/api', () => ({
  blockchainApi: {
    getChain: vi.fn(),
    validate: vi.fn(),
  },
}));

describe('useBlockchain', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should fetch chain', async () => {
    const mockChain = [{ index: 0, hash: 'abc', previousHash: '0', nonce: 0, timestamp: 0, transactions: [] }];
    (blockchainApi.getChain as any).mockResolvedValue(mockChain);

    const { result } = renderHook(() => useBlockchain());
    await act(() => result.current.fetchChain());

    expect(result.current.chain).toEqual(mockChain);
    expect(result.current.loading).toBe(false);
  });

  it('should validate chain', async () => {
    (blockchainApi.validate as any).mockResolvedValue({ isValid: true });

    const { result } = renderHook(() => useBlockchain());
    await act(() => result.current.validateChain());

    expect(result.current.validation).toEqual({ isValid: true });
  });
});
```

- [ ] **Step 2: Create useMining test**

```tsx
// frontend/src/hooks/useMining.test.tsx
import { renderHook, act } from '@testing-library/react';
import { useMining } from './useMining';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('useMining', () => {
  let mockEventSource: any;

  beforeEach(() => {
    mockEventSource = {
      onmessage: null,
      onerror: null,
      close: vi.fn(),
    };
    vi.stubGlobal('EventSource', vi.fn(() => mockEventSource));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should start mining and update nonce', () => {
    const { result } = renderHook(() => useMining());

    act(() => result.current.startMining('test-address'));
    expect(result.current.isMining).toBe(true);

    act(() => {
      mockEventSource.onmessage({ data: JSON.stringify({ type: 'mining', nonce: 42, hash: 'abc' }) });
    });
    expect(result.current.nonce).toBe(42);
    expect(result.current.hash).toBe('abc');
  });

  it('should complete mining on block-mined event', () => {
    const { result } = renderHook(() => useMining());

    act(() => result.current.startMining('test-address'));
    act(() => {
      mockEventSource.onmessage({
        data: JSON.stringify({ type: 'block-mined', nonce: 100, hash: '00abc', block: { index: 1 } }),
      });
    });

    expect(result.current.isMining).toBe(false);
    expect(result.current.result).toEqual({ index: 1 });
    expect(mockEventSource.close).toHaveBeenCalled();
  });
});
```

- [ ] **Step 3: Create useWallets test**

```tsx
// frontend/src/hooks/useWallets.test.tsx
import { renderHook, act } from '@testing-library/react';
import { useWallets } from './useWallets';
import { walletApi } from '../services/api';
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../services/api', () => ({
  walletApi: {
    getAll: vi.fn(),
    getBalance: vi.fn(),
    create: vi.fn(),
  },
}));

describe('useWallets', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should fetch wallets and balances', async () => {
    const mockWallets = [{ address: 'addr1', publicKey: 'pk1' }];
    (walletApi.getAll as any).mockResolvedValue(mockWallets);
    (walletApi.getBalance as any).mockResolvedValue({ address: 'addr1', balance: 50 });

    const { result } = renderHook(() => useWallets());
    await act(() => result.current.fetchWallets());

    expect(result.current.wallets).toEqual(mockWallets);
    expect(result.current.balances).toEqual({ addr1: 50 });
  });

  it('should create a wallet', async () => {
    const newWallet = { address: 'new-addr', publicKey: 'pk', privateKey: 'sk' };
    (walletApi.create as any).mockResolvedValue(newWallet);
    (walletApi.getAll as any).mockResolvedValue([newWallet]);
    (walletApi.getBalance as any).mockResolvedValue({ address: 'new-addr', balance: 0 });

    const { result } = renderHook(() => useWallets());
    await act(() => result.current.createWallet());

    expect(result.current.newWallet).toEqual(newWallet);
  });
});
```

- [ ] **Step 4: Run frontend tests**

Run: `cd frontend && npm test`
Expected: All tests pass

- [ ] **Step 5: Commit**

```bash
git add frontend/src/hooks/*.test.tsx && git commit -m "test: add frontend hook unit tests"
```

---

### Task 19: Playwright Smoke Tests

**Files:**
- Create: `e2e/playwright.config.ts`
- Create: `e2e/smoke.spec.ts`
- Create: `e2e/package.json`

- [ ] **Step 1: Set up Playwright project**

```json
// e2e/package.json
{
  "name": "e2e",
  "private": true,
  "scripts": {
    "test": "playwright test"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0"
  }
}
```

Run: `cd e2e && npm install && npx playwright install chromium`

- [ ] **Step 2: Create Playwright config**

```typescript
// e2e/playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
  },
  webServer: [
    {
      command: 'cd ../backend && npm run start:dev',
      port: 3001,
      reuseExistingServer: true,
    },
    {
      command: 'cd ../frontend && npm run dev',
      port: 5173,
      reuseExistingServer: true,
    },
  ],
});
```

- [ ] **Step 3: Create smoke tests**

```typescript
// e2e/smoke.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Smoke Tests', () => {
  test('Chain page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.getByText('Blockchain')).toBeVisible();
    await expect(page.getByText('Genesis')).toBeVisible();
  });

  test('Mine page loads', async ({ page }) => {
    await page.goto('/mine');
    await expect(page.getByText('Mine Block')).toBeVisible();
  });

  test('Wallets page loads', async ({ page }) => {
    await page.goto('/wallets');
    await expect(page.getByText('Wallets')).toBeVisible();
    await expect(page.getByText('Create Wallet')).toBeVisible();
  });

  test('Transactions page loads', async ({ page }) => {
    await page.goto('/transactions');
    await expect(page.getByText('Send Transaction')).toBeVisible();
    await expect(page.getByText('Mempool')).toBeVisible();
  });

  test('Navigation works', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Mine' }).click();
    await expect(page).toHaveURL('/mine');
    await page.getByRole('link', { name: 'Wallets' }).click();
    await expect(page).toHaveURL('/wallets');
    await page.getByRole('link', { name: 'Transactions' }).click();
    await expect(page).toHaveURL('/transactions');
    await page.getByRole('link', { name: 'Chain' }).click();
    await expect(page).toHaveURL('/');
  });
});
```

- [ ] **Step 4: Add E2E script to root package.json**

Add to root `package.json` scripts: `"test:e2e": "cd e2e && npm test"`

- [ ] **Step 5: Commit**

```bash
git add e2e package.json && git commit -m "test: add Playwright smoke tests"
```

---

### Task 20: Final Integration Verification

- [ ] **Step 1: Run all backend tests**

Run: `cd backend && npm test`
Expected: All tests pass

- [ ] **Step 2: Run all frontend tests**

Run: `cd frontend && npm test`
Expected: All tests pass

- [ ] **Step 3: Start both servers and verify manually**

Run: `npm run dev`
Verify:
- http://localhost:3001/api/blockchain returns genesis block
- http://localhost:5173 shows Chain page with genesis block

- [ ] **Step 4: Run E2E smoke tests**

Run: `npm run test:e2e`
Expected: All 5 smoke tests pass

- [ ] **Step 5: Final commit**

```bash
git add -A && git commit -m "chore: finalize mini-blockchain project"
```
