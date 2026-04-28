/**
 * Sei Service - Handles wallet creation and transactions for Sei (EVM-compatible)
 */

import { ethers } from 'ethers';
import {
    ChainType,
    ISeiService,
    SeiWallet,
    TransactionParams,
    TransactionResponse,
} from '../types/wallet.types';
import { generateRandomPrivateKey } from '../utils/crypto.utils';

class SeiService implements ISeiService {
  private provider: ethers.JsonRpcProvider;
  private rpcUrl: string;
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
    const minTip = ethers.parseUnits(SeiService.MIN_PRIORITY_FEE_GWEI.toString(), 'gwei');
    const maxPriorityFeePerGas = requestedTip > minTip ? requestedTip : minTip;
    const baseMaxFee = feeData.maxFeePerGas ?? feeData.gasPrice ?? maxPriorityFeePerGas;
    const maxFeePerGas = baseMaxFee > maxPriorityFeePerGas * 2n
      ? baseMaxFee
      : maxPriorityFeePerGas * 2n;

    return { maxFeePerGas, maxPriorityFeePerGas };
  }

  constructor(rpcUrl: string = 'https://evm-rpc.sei-apis.com') {
    this.rpcUrl = rpcUrl;
    this.provider = new ethers.JsonRpcProvider(
      rpcUrl,
      { name: 'sei', chainId: 32905 },
      { staticNetwork: true }
    );
  }

  /**
   * Creates a new Sei wallet
   */
  async createWallet(): Promise<SeiWallet> {
    const privateKey = generateRandomPrivateKey();
    const wallet = new ethers.Wallet(privateKey);
    const signingKey = new ethers.SigningKey(privateKey);

    return {
      chain: ChainType.SEI,
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: signingKey.publicKey,
    };
  }

  /**
   * Creates Sei wallet from BIP39 seed phrase
   */
  async createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<SeiWallet> {
    try {
      // Use ethers.js HDNodeWallet which works cross-platform
      const mnemonic = ethers.Mnemonic.fromPhrase(seedPhrase);
      const hdNode = ethers.HDNodeWallet.fromMnemonic(mnemonic, `m/44'/60'/0'/0/${addressIndex}`);
      
      const wallet = hdNode as any;
      const signingKey = new ethers.SigningKey(wallet.privateKey);

      return {
        chain: ChainType.SEI,
        address: wallet.address,
        privateKey: wallet.privateKey,
        publicKey: signingKey.publicKey,
      };
    } catch (error: any) {
      throw new Error(`Failed to create Sei wallet from seed: ${error?.message}`);
    }
  }

  /**
   * Sends a Sei transaction (EVM-compatible)
   */
  async sendTransaction(
    wallet: SeiWallet,
    params: TransactionParams
  ): Promise<TransactionResponse> {
    try {
      const sender = new ethers.Wallet(wallet.privateKey, this.provider);
      const value = ethers.parseEther(params.value);
      const gasLimit = params.gas ? BigInt(params.gas) : SeiService.NATIVE_TRANSFER_GAS_LIMIT;
      const { maxFeePerGas, maxPriorityFeePerGas } = await this.resolveEvmFees(params.gasPrice);
      const requiredBalance = value + gasLimit * maxFeePerGas;

      const currentBalance = await this.provider.getBalance(sender.address);
      if (currentBalance < requiredBalance) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: `Insufficient funds for value + gas. Need at least ${ethers.formatEther(requiredBalance)} SEI`,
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
      console.error('[seiService] sendTransaction failed:', {
        to: params.to,
        value: params.value,
        gasPrice: params.gasPrice,
        rpcUrl: this.rpcUrl,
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
   * Sends ERC20 token transfer on Sei EVM network.
   */
  async sendERC20Token(
    wallet: SeiWallet,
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
      const contract = new ethers.Contract(tokenAddress, SeiService.ERC20_ABI, signer);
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
      console.error('[seiService] sendERC20Token failed:', {
        to,
        tokenAddress,
        amount,
        decimals,
        gasPrice,
        rpcUrl: this.rpcUrl,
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
   * Gets balance of a Sei address
   */
  async getBalance(address: string): Promise<string> {
    try {
      const balance = await this.provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error: any) {
      console.error('[seiService] getBalance failed:', {
        address,
        rpcUrl: this.rpcUrl,
        error: error?.message || error,
      });
      throw new Error(`Failed to get balance: ${error?.message}`);
    }
  }

  /**
   * Sets a new RPC provider
   */
  setProvider(rpcUrl: string): void {
    this.rpcUrl = rpcUrl;
    this.provider = new ethers.JsonRpcProvider(
      rpcUrl,
      { name: 'sei', chainId: 32905 },
      { staticNetwork: true }
    );
  }
}

export default SeiService;
