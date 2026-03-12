# Mini Blockchain — Design Spec

## Overview

Simplified blockchain that mimics Bitcoin fundamentals. Educational monorepo project with NestJS backend (Clean Architecture) and React frontend (Dark Modern theme). All data in-memory, no database.

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Balance model | Account-based | Simpler than UTXO, sufficient for educational purposes |
| Bootstrap | Manual via frontend | Genesis block auto-created (empty), user creates wallets and mines interactively |
| Coin creation | Mining reward only | 50 coins per mined block, no faucet or pre-funded wallets |
| Frontend routing | Multi-page (React Router) | `/chain`, `/mine`, `/wallets`, `/transactions` |
| Visual theme | Dark Modern | Slate dark + cyan/sky blue, Tailwind colors, subtle glow effects |
| E2E tests | Smoke tests only | Verify pages load and key elements render |
| Mining feedback | Live nonce counter | Real-time nonce/hash via SSE stream |
| Mining transport | Server-Sent Events | NestJS `@Sse()` with RxJS Observable, unidirectional |
| Chain visualization | Horizontal scroll | Cards connected by arrows (→), latest block highlighted |
| Mining architecture | Sync PoW in use case | Observable emits progress, controller streams via SSE. No workers/queues needed for difficulty 2 |
| Private key handling | Backend-side signing | Private keys sent to backend for signing. Intentional simplification for educational purposes; a production system would sign client-side |
| Concurrent mining | Single operation only | One mining operation at a time. Subsequent requests rejected with 409 Conflict. Acceptable for difficulty 2 (fast completion) |
| Value objects | Plain strings | No value objects (Hash, Address, Signature). Use plain strings for simplicity |
| Validation | class-validator on infrastructure DTOs | Validation decorators on controller-level DTOs only, not application-layer DTOs |

## Stack

- **Backend:** NestJS + TypeScript strict (port 3001)
- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS (port 5173)
- **Tests Backend:** Jest
- **Tests Frontend:** Vitest + React Testing Library
- **Tests E2E:** Playwright
- **Cryptography:** Node.js native crypto (secp256k1 for wallets, SHA-256 for hashing)
- **Validation:** class-validator (on infrastructure-layer DTOs only)

## Domain Layer

### Entities

**Block**
- Properties: `index`, `timestamp`, `transactions: Transaction[]`, `previousHash`, `hash`, `nonce`
- `calculateHash(): string` — SHA-256 of index + timestamp + previousHash + JSON(transactions) + nonce
- `mineBlock(difficulty): Observable<{nonce, hash}>` — emits each attempt, completes when hash has N leading zeros

**Transaction**
- Properties: `fromAddress`, `toAddress`, `amount`, `timestamp`, `signature`
- `calculateHash(): string` — SHA-256 of fromAddress + toAddress + amount + timestamp
- `sign(privateKey): void` — signs with secp256k1
- `isValid(): boolean` — verifies signature; coinbase transactions (fromAddress === null) are always valid

**Wallet**
- Generates secp256k1 keypair via `crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' })`
- Properties: `publicKey`, `privateKey`, `address` (hash of publicKey)
- `sign(data): Signature`

### Interfaces (Ports)

```typescript
interface IBlockchainRepository {
  getChain(): Block[];
  getLatestBlock(): Block;
  addBlock(block: Block): void;
  getLength(): number;
}

interface IWalletRepository {
  save(wallet: Wallet): void;
  findByAddress(address: string): Wallet | null;
  findAll(): Wallet[];
}

interface ITransactionRepository {
  addToMempool(transaction: Transaction): void;
  getMempool(): Transaction[];
  clearMempool(): void;
}

interface IHasher {
  hash(data: string): string;
}
```

### Domain Exceptions

- `InvalidBlockException` — block hash doesn't match or previousHash is wrong
- `InsufficientBalanceException` — sender doesn't have enough coins
- `InvalidSignatureException` — transaction signature verification failed
- `InvalidChainException` — chain integrity validation failed

## Application Layer (Use Cases)

Each use case is a class with a single public `execute()` method.

**MineBlockUseCase(minerAddress)**
1. Create coinbase transaction (null → minerAddress, 50 coins)
2. Get pending transactions from mempool
3. Create new Block with all transactions + coinbase
4. Execute `block.mineBlock(difficulty)` → returns Observable with progress
5. On completion: save block, clear mempool

**CreateTransactionUseCase(fromAddress, toAddress, amount, privateKey)**
1. Validate sender has sufficient balance
2. Create Transaction entity, sign with privateKey
3. Verify signature
4. Add to mempool

**CreateWalletUseCase()**
1. Create new Wallet entity (generates keypair)
2. Save to repository
3. Return address, publicKey, privateKey

**GetBalanceUseCase(address)**
1. Traverse all blocks in the chain
2. Sum received transactions, subtract sent transactions
3. Return calculated balance

**GetBlockchainUseCase()**
1. Return full chain with blocks and transactions

**ValidateChainUseCase()**
1. For each block: verify previousHash matches prior block's hash
2. Recalculate each hash, compare with stored
3. Return `{ isValid: boolean, invalidBlockIndex?: number }`

**GetMempoolUseCase()**
1. Return pending transactions from mempool

## Infrastructure Layer

### API Endpoints (prefix `/api`)

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/blockchain` | Full chain |
| `GET` | `/api/blockchain/validate` | Validate chain integrity |
| `SSE` | `/api/blockchain/mine/:address` | Mine block (streams progress + result) |
| `POST` | `/api/transactions` | Create signed transaction |
| `GET` | `/api/transactions/mempool` | View mempool |
| `POST` | `/api/wallets` | Create wallet |
| `GET` | `/api/wallets` | List wallets (address + publicKey only) |
| `GET` | `/api/wallets/:address/balance` | Wallet balance |

### SSE Mining Events

```typescript
// During mining
{ type: 'mining', nonce: number, hash: string }

// On completion
{ type: 'block-mined', block: Block }
```

The SSE stream closes automatically after emitting the `block-mined` event. If the client disconnects mid-mining, the Observable is unsubscribed and mining aborts.

### Exception Filter Mapping

- `InsufficientBalanceException` → HTTP 400
- `InvalidSignatureException` → HTTP 400
- `InvalidBlockException` → HTTP 422
- `InvalidChainException` → HTTP 422

Error responses use NestJS default format: `{ statusCode, message, error }`.

### In-Memory Repositories

All repositories store data in plain arrays/maps. Data resets on server restart. Genesis block (empty, index 0) is created on application bootstrap.

### CORS

CORS enabled for `http://localhost:5173` in development.

## Frontend

### Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Chain | Horizontal block visualization with scroll. Click block to expand details (hash, prevHash, nonce, transactions) |
| `/mine` | Mine | Wallet selector + "Mine" button. Live nonce counter, hash changing, shows mined block on completion |
| `/wallets` | Wallets | Wallet list with address, balance, copy buttons. "Create Wallet" button. Private key shown only at creation time in a modal — user must copy it then |
| `/transactions` | Transactions | Send form (from, to, amount, privateKey). Mempool table below |

### Components

- `Navbar` — Links to 4 routes, "Mini Blockchain" logo
- `BlockCard` — Block card with index, truncated hash, timestamp, tx count
- `BlockChain` — Horizontal container with BlockCards connected by arrows (→), horizontal scroll, latest block highlighted with cyan glow
- `MiningPanel` — Live nonce counter, partial hash, spinner while mining. Connects to SSE endpoint
- `WalletCard` — Shows address, balance, copy buttons
- `TransactionForm` — Form with inputs for from, to, amount, privateKey
- `MempoolTable` — Table of pending transactions

### Hooks

- `useBlockchain()` — fetch chain, manual refresh
- `useMining(address)` — connects to SSE, exposes `{ isMining, nonce, hash, result, startMining }`
- `useWallets()` — CRUD wallets, balances
- `useMempool()` — fetch mempool

### Color Palette (Dark Modern / Tailwind)

| Role | Token | Hex |
|------|-------|-----|
| Background | `slate-900` | #0f172a |
| Surface | `slate-800` | #1e293b |
| Border | `slate-700` | #334155 |
| Primary accent | `sky-400` | #38bdf8 |
| Text primary | `slate-300` | #cbd5e1 |
| Text secondary | `slate-500` | #64748b |
| Success | `green-500` | #22c55e |
| Error | `red-500` | #ef4444 |

## Testing Strategy

### Backend Unit Tests (Jest)

- `block.entity.spec.ts` — calculateHash produces correct SHA-256, mineBlock finds valid nonce
- `transaction.entity.spec.ts` — sign/verify with secp256k1, isValid rejects tampered signature
- `wallet.entity.spec.ts` — generates valid keypair, address is deterministic from publicKey
- `mine-block.use-case.spec.ts` — creates coinbase tx, includes mempool, saves block (mocked repos)
- `create-transaction.use-case.spec.ts` — validates sufficient balance, rejects insufficient, valid signature
- `get-balance.use-case.spec.ts` — sums received, subtracts sent, includes mining rewards
- `validate-chain.use-case.spec.ts` — valid chain returns true, altered hash returns false with index

### Frontend Unit Tests (Vitest + React Testing Library)

- `useBlockchain.test.tsx` — fetch and state management
- `useMining.test.tsx` — SSE connection, mining/complete states
- `useWallets.test.tsx` — create, list, balance

### E2E Tests (Playwright) — Smoke Tests

- Each page loads correctly (`/`, `/mine`, `/wallets`, `/transactions`)
- Navigation between pages works
- Key elements visible (navbar, content, buttons)

## Project Structure

```
mini-blockchain/
├── backend/
│   ├── src/
│   │   ├── domain/
│   │   │   ├── entities/          (Block, Transaction, Wallet)
│   │   │   ├── interfaces/        (Repository ports, IHasher)
│   │   │   └── exceptions/        (4 domain exceptions)
│   │   ├── application/
│   │   │   ├── use-cases/         (7 use cases)
│   │   │   └── dtos/              (Input/output DTOs)
│   │   ├── infrastructure/
│   │   │   ├── persistence/       (In-memory repositories)
│   │   │   ├── cryptography/      (SHA-256 hasher, secp256k1 signer)
│   │   │   └── http/              (Controllers, exception filter)
│   │   └── modules/               (NestJS module wiring)
│   ├── test/                      (E2E tests placeholder)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/                 (Chain, Mine, Wallets, Transactions)
│   │   ├── components/            (BlockCard, MiningPanel, WalletCard, etc.)
│   │   ├── services/              (API client with axios)
│   │   ├── hooks/                 (useBlockchain, useMining, useWallets, useMempool)
│   │   ├── types/                 (Shared interfaces)
│   │   └── utils/                 (formatHash, formatDate, etc.)
│   └── package.json
├── e2e/                           (Playwright smoke tests)
├── package.json                   (Root monorepo scripts)
└── claude.md
```

## Constants

- Mining reward: 50 coins
- Difficulty: 2 (number of leading zeros in hash)
- Backend port: 3001
- Frontend port: 5173
- Genesis block: index 0, empty transactions, previousHash "0"
