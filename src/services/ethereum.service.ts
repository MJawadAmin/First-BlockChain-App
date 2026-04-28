/**
 * Ethereum Service - Handles wallet creation and transactions for Ethereum
 */

import '../polyfills';

import { ethers } from 'ethers';
import CONFIG from '../config';
import {
  ChainType,
  EthereumWallet,
  IEthereumService,
  TransactionParams,
  TransactionResponse,
} from '../types/wallet.types';
import { generateRandomPrivateKey } from '../utils/crypto.utils';

class EthereumService implements IEthereumService {
  private provider: ethers.JsonRpcProvider;
  private rpcUrls: string[];
  private static readonly ERC20_ABI = [
    'function transfer(address to, uint256 amount) returns (bool)',
  ];
  private static readonly NATIVE_TRANSFER_GAS_LIMIT = 21000n;
  private static readonly MIN_PRIORITY_FEE_GWEI = 25n;

  private async resolveEvmFees(gasPrice?: string): Promise<{
    maxFeePerGas: bigint;
    maxPriorityFeePerGas: bigint;
  }> {
    const feeData = await this.provider.getFeeData();
    const requestedTip = gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : 0n;
    const minTip = ethers.parseUnits(EthereumService.MIN_PRIORITY_FEE_GWEI.toString(), 'gwei');
    const maxPriorityFeePerGas = requestedTip > minTip ? requestedTip : minTip;
    const baseMaxFee = feeData.maxFeePerGas ?? feeData.gasPrice ?? maxPriorityFeePerGas;
    const maxFeePerGas = baseMaxFee > maxPriorityFeePerGas * 2n
      ? baseMaxFee
      : maxPriorityFeePerGas * 2n;

    return { maxFeePerGas, maxPriorityFeePerGas };
  }

  private static readonly DEFAULT_RPC_FALLBACKS = [
    'https://polygon-bor-rpc.publicnode.com',
    'https://polygon.drpc.org',
    'https://1rpc.io/matic',
  ];

  private createProvider(rpcUrl: string): ethers.JsonRpcProvider {
    return new ethers.JsonRpcProvider(
      rpcUrl,
      { name: 'polygon', chainId: 137 },
      { staticNetwork: true }
    );
  }

  private withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        setTimeout(() => reject(new Error(`Ethereum RPC timeout after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  }

  constructor(rpcUrl: string = 'https://polygon-bor-rpc.publicnode.com') {
    this.rpcUrls = Array.from(new Set([rpcUrl, ...EthereumService.DEFAULT_RPC_FALLBACKS]));
    this.provider = this.createProvider(this.rpcUrls[0]);
  }

  /**
   * Creates a new Ethereum wallet
   */
  async createWallet(): Promise<EthereumWallet> {
    const privateKey = generateRandomPrivateKey();
    const wallet = new ethers.Wallet(privateKey);
    const signingKey = new ethers.SigningKey(privateKey);

    return {
      chain: ChainType.ETHEREUM,
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: signingKey.publicKey,
    };
  }

  /**
   * Creates Ethereum wallet from BIP39 seed phrase
   */
  async createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<EthereumWallet> {
    try {
      // Use ethers.js HDNodeWallet which works cross-platform
      const mnemonic = ethers.Mnemonic.fromPhrase(seedPhrase);
      const hdNode = ethers.HDNodeWallet.fromMnemonic(mnemonic, `m/44'/60'/0'/0/${addressIndex}`);
      
      const wallet = hdNode as any;
      const signingKey = new ethers.SigningKey(wallet.privateKey);

      return {
        chain: ChainType.ETHEREUM,
        address: wallet.address,
        privateKey: wallet.privateKey,
        publicKey: signingKey.publicKey,
      };
    } catch (error: any) {
      throw new Error(`Failed to create Ethereum wallet from seed: ${error?.message}`);
    }
  }

  /**
   * Fetches the balance of an Ethereum address
   */
  async getBalance(address: string): Promise<string> {
    if (!ethers.isAddress(address)) {
      console.warn('[ethereumService] Invalid address for balance lookup:', address);
      return '0.00';
    }

    let lastError: unknown = null;

    for (const rpcUrl of this.rpcUrls) {
      try {
        const provider = this.createProvider(rpcUrl);
        const balance = await this.withTimeout(provider.getBalance(address), 12000);

        // Stick to the latest working provider for future requests.
        this.provider = provider;
        return ethers.formatEther(balance);
      } catch (error) {
        console.error('[ethereumService] getBalance rpc failed:', {
          rpcUrl,
          address,
          error: error instanceof Error ? error.message : String(error),
        });
        lastError = error;
      }
    }

    try {
      const balance = await this.withTimeout(this.provider.getBalance(address), 12000);
      return ethers.formatEther(balance);
    } catch (error) {
      const reason = lastError ?? error;
      console.error('[ethereumService] getBalance final fallback failed:', {
        address,
        error: reason instanceof Error ? reason.message : String(reason),
      });
      console.warn('[ethereumService] Failed to fetch balance from all RPCs. Returning 0.00:', reason);
      return '0.00';
    }
  }

  /**
   * Sends an Ethereum transaction
   */
  async sendTransaction(
    wallet: EthereumWallet,
    params: TransactionParams
  ): Promise<TransactionResponse> {
    try {
      const sender = new ethers.Wallet(wallet.privateKey, this.provider);
      const value = ethers.parseEther(params.value);
      const gasLimit = params.gas ? BigInt(params.gas) : EthereumService.NATIVE_TRANSFER_GAS_LIMIT;
      const { maxFeePerGas, maxPriorityFeePerGas } = await this.resolveEvmFees(params.gasPrice);
      const requiredBalance = value + gasLimit * maxFeePerGas;

      const currentBalance = await this.withTimeout(this.provider.getBalance(sender.address), 12000);
      if (currentBalance < requiredBalance) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: `Insufficient funds for value + gas. Need at least ${ethers.formatEther(requiredBalance)} ${CONFIG.ethereum.symbol}`,
        };
      }

      const ethersWallet = new ethers.Wallet(wallet.privateKey, this.provider);

      const tx = await ethersWallet.sendTransaction({
        to: params.to,
        value,
        gasLimit,
        maxFeePerGas,
        maxPriorityFeePerGas,
        data: params.data,
      });

      const receipt = await tx.wait();

      return {
        hash: receipt?.hash || tx.hash,
        success: receipt?.status === 1,
      };
    } catch (error: any) {
      console.error('[ethereumService] sendTransaction failed:', {
        to: params.to,
        value: params.value,
        gasPrice: params.gasPrice,
        error: error?.message || error,
      });
      return {
        hash: '',
        success: false,
        error: error?.message || 'Transaction failed',
      };
    }
  }

  /**
   * Sends ERC20 token transfer on EVM network.
   */
  async sendERC20Token(
    wallet: EthereumWallet,
    to: string,
    tokenAddress: string,
    amount: string,
    decimals: number = 18,
    gasPrice?: string
  ): Promise<TransactionResponse> {
    try {
      if (!ethers.isAddress(to) || !ethers.isAddress(tokenAddress)) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Invalid recipient or token address',
        };
      }

      const normalizedAmount = Number(amount);
      if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Amount must be greater than 0',
        };
      }

      const signer = new ethers.Wallet(wallet.privateKey, this.provider);
      const contract = new ethers.Contract(tokenAddress, EthereumService.ERC20_ABI, signer);
      const baseUnits = ethers.parseUnits(amount, decimals);
      const { maxFeePerGas, maxPriorityFeePerGas } = await this.resolveEvmFees(gasPrice);
      const tx = await contract.transfer(to, baseUnits, {
        gasLimit: 120000n,
        maxFeePerGas,
        maxPriorityFeePerGas,
      });
      const receipt = await tx.wait();

      return {
        hash: receipt?.hash || tx.hash,
        success: receipt?.status === 1,
        status: receipt?.status === 1 ? 'success' : 'failed',
      };
    } catch (error: any) {
      console.error('[ethereumService] sendERC20Token failed:', {
        to,
        tokenAddress,
        amount,
        decimals,
        gasPrice,
        error: error?.message || error,
      });
      return {
        hash: '',
        success: false,
        status: 'failed',
        error: error?.message || 'Token transfer failed',
      };
    }
  }

  /**
   * Sets a new RPC provider
   */
  setProvider(rpcUrl: string): void {
    this.rpcUrls = Array.from(new Set([rpcUrl, ...EthereumService.DEFAULT_RPC_FALLBACKS]));
    this.provider = this.createProvider(this.rpcUrls[0]);
  }
}

export default EthereumService;
