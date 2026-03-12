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
