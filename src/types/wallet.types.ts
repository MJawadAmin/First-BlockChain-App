/**
 * Wallet Types - Core type definitions for multi-chain wallet system
 */

// ============================================================================
// CHAIN ENUMS & TYPES
// ============================================================================

export enum ChainType {
  ETHEREUM = 'ethereum',
  SEI = 'sei',
  SOLANA = 'solana',
}

// ============================================================================
// WALLET CREDENTIALS
// ============================================================================

export interface WalletCredentials {
  address: string;
  privateKey: string;
}

export interface SolanaWalletCredentials {
  address: string;
  secretKey: Uint8Array;
}

// ============================================================================
// ETHEREUM / SEI (EVM)
// ============================================================================

export interface EthereumWallet extends WalletCredentials {
  chain: ChainType.ETHEREUM;
  publicKey: string;
}

export interface SeiWallet extends WalletCredentials {
  chain: ChainType.SEI;
  publicKey: string;
}

// ============================================================================
// SOLANA
// ============================================================================

export interface SolanaWallet {
  chain: ChainType.SOLANA;
  address: string;
  publicKey: string;
  secretKey: Uint8Array;
}

// ============================================================================
// MULTI-CHAIN WALLET
// ============================================================================

export interface MultiChainWallet {
  ethereum: EthereumWallet;
  sei: SeiWallet;
  solana: SolanaWallet;
}

// ============================================================================
// TRANSACTION TYPES
// ============================================================================

export interface TransactionParams {
  to: string;
  value: string;
  gas?: string;
  gasPrice?: string;
  data?: string;
}

export interface SolanaTransactionParams {
  from: string;
  to: string;
  lamports: number;
}

export interface TransactionResponse {
  hash: string;
  success: boolean;
  error?: string;
  status?: 'pending' | 'success' | 'failed';
  explorerUrl?: string;
  feeLamports?: number;
  feeSOL?: string;
}

// ============================================================================
// SERVICE INTERFACES
// ============================================================================

export interface IWalletService {
  createWallet(): Promise<MultiChainWallet>;
  getWallet(chain: ChainType): Promise<EthereumWallet | SeiWallet | SolanaWallet>;
}

export interface IEthereumService {
  createWallet(): Promise<EthereumWallet>;
  sendTransaction(
    wallet: EthereumWallet,
    params: TransactionParams
  ): Promise<TransactionResponse>;
  getBalance(address: string): Promise<string>;
}

export interface ISeiService {
  createWallet(): Promise<SeiWallet>;
  sendTransaction(
    wallet: SeiWallet,
    params: TransactionParams
  ): Promise<TransactionResponse>;
  getBalance(address: string): Promise<string>;
}

export interface ISolanaService {
  createWallet(): Promise<SolanaWallet>;
  sendTransaction(
    wallet: SolanaWallet,
    params: SolanaTransactionParams
  ): Promise<TransactionResponse>;
  getBalance(address: string): Promise<number>;
}

export interface Transaction {
  id: string;
  type: 'send' | 'receive' | 'create';
  chain: ChainType;
  amount: string;
  symbol: string;
  address: string;
  date: string;
  status: 'pending' | 'success' | 'failed';
  hash?: string;
}

// ============================================================================
// STORE STATE
// ============================================================================

export interface WalletStoreState {
  wallet: MultiChainWallet | null;
  accounts: MultiChainWallet[];
  activeAccountId: string | null;
  seedPhraseIndexes: Record<string, number>;
  balances: Record<ChainType, string>;
  isLoading: boolean;
  error: string | null;
  lastTransaction: TransactionResponse | null;
  transactions: Transaction[];
}

export interface WalletStoreActions {
  setWallet(wallet: MultiChainWallet): void;
  addAccount(wallet: MultiChainWallet): void;
  selectAccount(accountId: string): void;
  updateWallet(wallet: Partial<MultiChainWallet>): void;
  setBalances(balances: Record<ChainType, string>): void;
  setLoading(loading: boolean): void;
  setError(error: string | null): void;
  setLastTransaction(transaction: TransactionResponse): void;
  addTransaction(transaction: Transaction): void;
  reset(): void;
}
