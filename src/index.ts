/**
 * Multi-Chain Wallet System - Main Exports
 * 
 * Usage:
 * import { createMultiChainWallet, WalletManager, useWallet } from '@wallet-system';
 * 
 * const wallet = await createMultiChainWallet();
 * console.log(wallet.ethereum.address);
 * console.log(wallet.sei.address);
 * console.log(wallet.solana.address);
 */

import 'react-native-get-random-values';

// Ensure global.crypto is available for ethers v6 and other libraries
if (typeof global !== 'undefined' && (global as any).crypto && !globalThis.crypto) {
  (globalThis as any).crypto = (global as any).crypto;
}

// ============================================================================
// TYPES
// ============================================================================
export type {
    ChainType, EthereumWallet, IEthereumService,
    ISeiService,
    ISolanaService, IWalletService, MultiChainWallet, SeiWallet, SolanaTransactionParams, SolanaWallet, SolanaWalletCredentials,
    TransactionParams, TransactionResponse, WalletCredentials, WalletStoreActions, WalletStoreState
} from './types/wallet.types';

// ============================================================================
// SERVICES
// ============================================================================
export { default as EthereumService } from './services/ethereum.service';
export { default as SeiService } from './services/sei.service';
export { default as SolanaService } from './services/solana.service';
export { default as WalletService } from './services/wallet.service';

// ============================================================================
// BLOCKCHAIN MODULES
// ============================================================================
export { ethereumModule } from './blockchain/ethereum';
export { seiModule } from './blockchain/sei';
export { solanaModule } from './blockchain/solana';

// ============================================================================
// HOOKS
// ============================================================================
export { default as useEthereum } from './hooks/useEthereum';
export { default as useSei } from './hooks/useSei';
export { default as useSolana } from './hooks/useSolana';
export { default as useWallet } from './hooks/useWallet';

// ============================================================================
// COMPONENTS
// ============================================================================
export { SendTransaction, useSendTransaction } from './components/SendTransaction';
export { useWalletCard, WalletCard } from './components/WalletCard';
export { useWalletManager, WalletManager } from './components/WalletManager';

// ============================================================================
// STORE
// ============================================================================
export { walletStore, default as WalletStore } from './store/wallet.store';

// ============================================================================
// UTILITIES
// ============================================================================
export {
    decryptSensitiveData, encryptSensitiveData, generateMnemonic, generateRandomPrivateKey, hashData,
    isValidEthereumAddress,
    isValidPrivateKey, mnemonicToSeed, privateKeyToAddress
} from './utils/crypto.utils';

// ============================================================================
// FACTORY FUNCTIONS
// ============================================================================

import WalletService from './services/wallet.service';

/**
 * Creates a new multi-chain wallet with all supported blockchains
 * 
 * @example
 * const wallet = await createMultiChainWallet();
 * 
 * // Access addresses
 * wallet.ethereum.address   // 0x...
 * wallet.sei.address        // 0x...
 * wallet.solana.address     // Base58 address
 */
export const createMultiChainWallet = async () => {
  const service = new WalletService();
  return service.createWallet();
};

/**
 * Creates an Ethereum wallet
 */
export const createEthereumWallet = async () => {
  const service = new WalletService();
  return service.getEthereumService().createWallet();
};

/**
 * Creates a Sei wallet
 */
export const createSeiWallet = async () => {
  const service = new WalletService();
  return service.getSeiService().createWallet();
};

/**
 * Creates a Solana wallet
 */
export const createSolanaWallet = async () => {
  const service = new WalletService();
  return service.getSolanaService().createWallet();
};
