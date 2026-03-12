# Mini Blockchain

## Descripción
Blockchain simplificada que imita los conceptos de Bitcoin.
Monorepo con frontend (React) y backend (NestJS con Clean Architecture).

## Stack
- Backend: NestJS + TypeScript strict mode (puerto 3001)
- Frontend: React 18 + Vite + TypeScript + Tailwind CSS (puerto 5173)
- Tests Backend: Jest
- Tests Frontend: Vitest + React Testing Library
- Tests E2E: Playwright (smoke tests)
- Criptografía: crypto nativo de Node.js (secp256k1 para wallets)
- Validación: class-validator (solo en DTOs de infrastructure)

## Arquitectura Backend — Clean Architecture

El backend sigue Clean Architecture (Robert C. Martin). Las dependencias
SIEMPRE apuntan hacia adentro: Infrastructure → Application → Domain.

### Capas y estructura de carpetas

/backend/src/
├── domain/                        ← CAPA INTERNA: Entidades y reglas de negocio puras
│   ├── entities/                  ← Entidades del dominio (Block, Transaction, Wallet)
│   │   ├── block.entity.ts
│   │   ├── transaction.entity.ts
│   │   └── wallet.entity.ts
│   ├── interfaces/                ← Puertos (contratos abstractos del dominio)
│   │   ├── blockchain.repository.ts
│   │   ├── wallet.repository.ts
│   │   ├── transaction.repository.ts
│   │   └── hasher.interface.ts
│   └── exceptions/                ← Excepciones de dominio
│       ├── invalid-block.exception.ts
│       ├── insufficient-balance.exception.ts
│       ├── invalid-signature.exception.ts
│       └── invalid-chain.exception.ts
│
├── application/                   ← CAPA INTERMEDIA: Casos de uso (orquestación)
│   ├── use-cases/
│   │   ├── mine-block.use-case.ts
│   │   ├── create-transaction.use-case.ts
│   │   ├── create-wallet.use-case.ts
│   │   ├── get-balance.use-case.ts
│   │   ├── validate-chain.use-case.ts
│   │   ├── get-blockchain.use-case.ts
│   │   └── get-mempool.use-case.ts
│   └── dtos/                      ← DTOs de entrada/salida de los use cases
│       ├── create-transaction.dto.ts
│       ├── mine-block.dto.ts
│       └── wallet-response.dto.ts
│
├── infrastructure/                ← CAPA EXTERNA: Implementaciones concretas
│   ├── persistence/               ← Implementaciones de repositorios (en memoria)
│   │   ├── in-memory-blockchain.repository.ts
│   │   ├── in-memory-wallet.repository.ts
│   │   └── in-memory-transaction.repository.ts
│   ├── cryptography/              ← Implementación de hashing y firmas
│   │   ├── sha256-hasher.service.ts
│   │   └── secp256k1-signer.service.ts
│   └── http/                      ← Controllers NestJS (adaptadores de entrada)
│       ├── blockchain.controller.ts
│       ├── wallet.controller.ts
│       ├── transaction.controller.ts
│       └── filters/
│           └── domain-exception.filter.ts
│
└── modules/                       ← Módulos NestJS (wiring de dependencias)
    ├── blockchain.module.ts
    ├── wallet.module.ts
    ├── transaction.module.ts
    └── app.module.ts

### Reglas de dependencia (ESTRICTAS)

1. domain/ NO importa NADA de application/ ni infrastructure/
   - Las entidades son clases puras con lógica de negocio
   - Los interfaces/ son puertos abstractos (sin implementación)
   - CERO dependencias a NestJS, frameworks, o librerías externas
   - La capa domain/ debe poder ejecutarse sin NestJS

2. application/ solo importa de domain/
   - Los use cases reciben repositorios por inyección (interfaces del dominio)
   - Orquestan la lógica llamando a entidades y repositorios
   - NO conocen HTTP, controllers, ni NestJS decorators
   - Los DTOs del application layer son objetos planos

3. infrastructure/ importa de domain/ y application/
   - Controllers llaman a use cases (inyectados)
   - Repositorios implementan las interfaces del dominio
   - Aquí vive NestJS: @Controller, @Injectable, @Module
   - Los filters mapean excepciones de dominio a HTTP status codes

4. modules/ es el wiring: conecta interfaces abstractas con implementaciones
   - Usa NestJS providers con useClass para la inyección
   - Ejemplo: { provide: 'IBlockchainRepository', useClass: InMemoryBlockchainRepository }

### Ejemplo de flujo: SSE GET /api/blockchain/mine/:address

1. blockchain.controller.ts recibe la request SSE GET
2. Llama a mine-block.use-case.ts con la minerAddress
3. El use case crea coinbase tx (50 coins → miner) y obtiene transacciones del mempool
4. Crea un Block entity y ejecuta mineBlock(difficulty) → retorna Observable
5. El Observable emite {nonce, hash} en cada intento de PoW
6. Al encontrar hash válido: guarda el bloque, limpia mempool
7. El controller streamea los eventos SSE: {type:'mining'} durante, {type:'block-mined'} al final
8. El stream SSE se cierra automáticamente al completar. Si el cliente desconecta, se aborta el mining
9. Solo una operación de mining simultánea; peticiones concurrentes reciben 409 Conflict

## Arquitectura Frontend

/frontend/src/
├── pages/              → Páginas: Chain, Mine, Wallet, Transactions
├── components/         → Componentes reutilizables (BlockCard, MiningPanel, etc.)
├── services/           → API client con axios
├── hooks/              → Custom React hooks (useBlockchain, useWallets, useMining, useMempool)
├── types/              → Interfaces y tipos compartidos
└── utils/              → Utilidades (formatHash, formatDate, etc.)

## Convenciones

### General
- TypeScript strict en ambos proyectos
- Tests unitarios junto al archivo: *.spec.ts (backend), *.test.tsx (frontend)
- Conventional Commits en inglés (feat:, fix:, test:, chore:, docs:)
- Functional components con hooks en React
- Mining reward: 50 coins (como Bitcoin original)
- Difficulty: 2 (número de ceros iniciales en el hash)

### Clean Architecture (Backend)
- Entidades del dominio son clases con métodos de negocio, NO anemic models
- Toda lógica de negocio vive en domain/ (ej: Block.calculateHash(), Transaction.verify())
- Los use cases son clases con un solo método público: execute()
- Repositorios se inyectan como interfaces, nunca como implementaciones concretas
- Controllers son THIN: solo mapean HTTP ↔ DTOs y delegan al use case
- Exception filter central mapea DomainExceptions a HttpExceptions (formato NestJS default: {statusCode, message, error})
- CORS habilitado para http://localhost:5173
- Private keys se envían al backend para firmar (simplificación educativa; en producción se firmaría client-side)
- DTOs de infrastructure (controllers) usan class-validator para validación
- Cada use case tiene su propio test unitario mockeando los repositorios

### Frontend
- Error boundaries en React para manejo de errores
- Custom hooks encapsulan toda la lógica de API calls y estado

## Comandos
- npm run dev → Inicia ambos (backend 3001, frontend 5173)
- npm test → Tests de ambos proyectos
- npm run test:cov → Tests con coverage

## MCP Disponibles
- GitHub: para branches, PRs, issues
- Playwright: para verificar el frontend visualmente
- Context7: para consultar docs de librerías