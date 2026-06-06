/**
 * Wallet Service - Main orchestrator for multi-chain wallet operations
 */

import {
  ChainType,
  EthereumWallet,
  IWalletService,
  MultiChainWallet,
  SeiWallet,
  SolanaWallet,
} from '../types/wallet.types';
import EthereumService from './ethereum.service';
import SeiService from './sei.service';
import SolanaService from './solana.service';

class WalletService implements IWalletService {
  private ethereumService: EthereumService;
  private solanaService: SolanaService;
  private seiService: SeiService;

  constructor(
    ethereumRpcUrl?: string,
    solanaRpcUrl?: string,
    seiRpcUrl?: string
  ) {
    this.ethereumService = new EthereumService(ethereumRpcUrl);
    this.solanaService = new SolanaService(solanaRpcUrl);
    this.seiService = new SeiService(seiRpcUrl);
  }

  /**
   * Creates a complete multi-chain wallet with addresses on all chains from a seed phrase
   */
  async createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<MultiChainWallet> {
    const [ethereum, solana, sei] = await Promise.all([
      this.ethereumService.createWalletFromSeed(seedPhrase, addressIndex),
      this.solanaService.createWalletFromSeed(seedPhrase, addressIndex),
      this.seiService.createWalletFromSeed(seedPhrase, addressIndex),

      
    ]);

    return {
      ethereum,
      solana,
      sei,
    };
  }

  /**
   * Creates wallet for a specific chain from seed phrase
   */
  async getWalletFromSeed(
    chain: ChainType,
    seedPhrase: string,
    addressIndex: number = 0
  ): Promise<EthereumWallet | SeiWallet | SolanaWallet> {
    switch (chain) {
      case ChainType.ETHEREUM:
        return this.ethereumService.createWalletFromSeed(seedPhrase, addressIndex);
      case ChainType.SEI:
        return this.seiService.createWalletFromSeed(seedPhrase, addressIndex);
      case ChainType.SOLANA:
        return this.solanaService.createWalletFromSeed(seedPhrase, addressIndex);
      default:
        throw new Error(`Unsupported chain: ${chain}`);
    }
  }

  /**
   * Creates a complete multi-chain wallet with addresses on all chains
   */
  async createWallet(): Promise<MultiChainWallet> {
    const [ethereum, solana, sei] = await Promise.all([
      this.ethereumService.createWallet(),
      this.solanaService.createWallet(),
      this.seiService.createWallet(),
    ]);

    return {
      ethereum,
      solana,
      sei,
    };
  }

  /**
   * Creates wallet for a specific chain
   */
  async getWallet(
    chain: ChainType
  ): Promise<EthereumWallet | SeiWallet | SolanaWallet> {
    switch (chain) {
      case ChainType.ETHEREUM:
        return this.ethereumService.createWallet();
      case ChainType.SEI:
        return this.seiService.createWallet();
      case ChainType.SOLANA:
        return this.solanaService.createWallet();
      default:
        throw new Error(`Unsupported chain: ${chain}`);
    }
  }

  /**
   * Gets Ethereum service instance
   */
  getEthereumService(): EthereumService {
    return this.ethereumService;
  }

  /**
   * Gets Solana service instance
   */
  getSolanaService(): SolanaService {
    return this.solanaService;
  }

  /**
   * Gets Sei service instance
   */
  getSeiService(): SeiService {
    return this.seiService;
  }

  /**
   * Updates RPC providers
   */
  updateProviders(config: {
    ethereumRpcUrl?: string;
    solanaRpcUrl?: string;
    seiRpcUrl?: string;
  }): void {
    if (config.ethereumRpcUrl) {
      this.ethereumService.setProvider(config.ethereumRpcUrl);
    }
    if (config.solanaRpcUrl) {
      this.solanaService.setConnection(config.solanaRpcUrl);
    }
    if (config.seiRpcUrl) {
      this.seiService.setProvider(config.seiRpcUrl);
    }
  }
}

export default WalletService;
