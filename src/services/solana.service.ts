/**
 * Solana Service - Handles wallet creation and transactions for Solana
 */

import '../polyfills';

import { hmac } from '@noble/hashes/hmac.js';
import { sha512 } from '@noble/hashes/sha2.js';
import {
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
  getMint,
  getOrCreateAssociatedTokenAccount,
} from '@solana/spl-token';
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from '@solana/web3.js';
import { ethers } from 'ethers';
import {
  ChainType,
  ISolanaService,
  SolanaTransactionParams,
  SolanaWallet,
  TransactionResponse,
} from '../types/wallet.types';
import { getSecureRandomBytes } from '../utils/crypto.utils';

const ED25519_HARDENED_OFFSET = 0x80000000;

const getMasterKeyFromSeed = (seed: Uint8Array) => {
  const masterSeed = ethers.toUtf8Bytes('ed25519 seed');
  const hmacResult = hmac(sha512, masterSeed, seed);

  return {
    key: hmacResult.slice(0, 32),
    chainCode: hmacResult.slice(32),
  };
};

const deriveEd25519Path = (path: string, seed: Uint8Array): Uint8Array => {
  if (!path.startsWith('m')) {
    throw new Error(`Invalid derivation path: ${path}`);
  }

  const segments = path.split('/').slice(1);
  let { key, chainCode } = getMasterKeyFromSeed(seed);

  for (const segment of segments) {
    if (!segment.endsWith("'")) {
      throw new Error(`Non-hardened derivation is not supported for Solana: ${path}`);
    }

    const index = Number.parseInt(segment.slice(0, -1), 10);
    if (!Number.isFinite(index) || index < 0) {
      throw new Error(`Invalid derivation index in path: ${path}`);
    }

    const hardenedIndex = index + ED25519_HARDENED_OFFSET;
    const data = new Uint8Array(1 + key.length + 4);
    data[0] = 0x00;
    data.set(key, 1);
    data[1 + key.length] = (hardenedIndex >>> 24) & 0xff;
    data[1 + key.length + 1] = (hardenedIndex >>> 16) & 0xff;
    data[1 + key.length + 2] = (hardenedIndex >>> 8) & 0xff;
    data[1 + key.length + 3] = hardenedIndex & 0xff;

    const derived = hmac(sha512, chainCode, data);
    key = derived.slice(0, 32);
    chainCode = derived.slice(32);
  }

  return key;
};

class SolanaService implements ISolanaService {
  private connection: Connection;
  private rpcUrl: string;

  private toKeypair(secretKey: unknown): Keypair {
    let normalized: Uint8Array;

    if (secretKey instanceof Uint8Array) {
      normalized = secretKey;
    } else if (Array.isArray(secretKey)) {
      normalized = Uint8Array.from(secretKey);
    } else if (secretKey && typeof secretKey === 'object') {
      normalized = Uint8Array.from(Object.values(secretKey as Record<string, number>));
    } else {
      throw new Error('Invalid secret key format');
    }

    if (normalized.length === 64) {
      return Keypair.fromSecretKey(normalized);
    }

    if (normalized.length === 32) {
      return Keypair.fromSeed(normalized);
    }

    throw new Error('Bad secret key size. Expected 32 or 64 bytes.');
  }
//https://api.mainnet-beta.solana.com   real RPC URL and now in use are the test URL 


  constructor(rpcUrl: string = 'https://api.devnet.solana.com') {
    this.rpcUrl = rpcUrl;
    this.connection = new Connection(rpcUrl, 'confirmed');
  }

  private getExplorerUrl(signature: string): string {
    if (this.rpcUrl.includes('devnet')) {
      return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
    }

    if (this.rpcUrl.includes('testnet')) {
      return `https://explorer.solana.com/tx/${signature}?cluster=testnet`;
    }

    return `https://explorer.solana.com/tx/${signature}`;
  }

  /**
   * Creates a new Solana wallet
   */
  async createWallet(): Promise<SolanaWallet> {
    // Avoid Keypair.generate() because it hard-requires web crypto globals
    // in some React Native runtimes. We create secure seed bytes ourselves.
    const seed = getSecureRandomBytes(32);
    const keypair = Keypair.fromSeed(seed);

    return {
      chain: ChainType.SOLANA,
      address: keypair.publicKey.toString(),
      publicKey: keypair.publicKey.toString(),
      secretKey: keypair.secretKey,
    };
  }

  /**
   * Creates Solana wallet from BIP39 seed phrase
   */
  async createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<SolanaWallet> {
    try {
      const mnemonic = ethers.Mnemonic.fromPhrase(seedPhrase);
      const derivationPath = `m/44'/501'/${addressIndex}'/0'`;
      const seedBytes = ethers.getBytes(mnemonic.computeSeed());
      const derivedSeed = deriveEd25519Path(derivationPath, seedBytes);
      const keypair = Keypair.fromSeed(derivedSeed);

      return {
        chain: ChainType.SOLANA,
        address: keypair.publicKey.toString(),
        publicKey: keypair.publicKey.toString(),
        secretKey: keypair.secretKey,
      };
    } catch (error: any) {
      throw new Error(`Failed to create Solana wallet from seed: ${error?.message}`);
    }
  }

  /**
   * Sends a Solana transaction
   */
  async sendTransaction(
    wallet: SolanaWallet,
    params: SolanaTransactionParams
  ): Promise<TransactionResponse> {
    return this.sendSOL(wallet, params.to, params.lamports);
  }

  /**
   * Sends native SOL to a recipient address.
   */
  async sendSOL(
    wallet: SolanaWallet,
    to: string,
    lamports: number
  ): Promise<TransactionResponse> {
    try {
      const fromKeypair = this.toKeypair(wallet.secretKey as unknown);
      let toPublicKey: PublicKey;

      try {
        toPublicKey = new PublicKey(to);
      } catch {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Invalid recipient address',
        };
      }

      if (!Number.isFinite(lamports) || lamports <= 0) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Amount must be greater than 0',
        };
      }

      const transaction = new Transaction();

      // Build transaction
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: fromKeypair.publicKey,
          toPubkey: toPublicKey,
          lamports,
        })
      );

      // Fetch recent blockhash
      const latestBlockhash = await this.connection.getLatestBlockhash('confirmed');
      const { blockhash, lastValidBlockHeight } = latestBlockhash;
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromKeypair.publicKey;

      // Estimate fee
      const estimatedFeeLamports = await this.calculateTransactionFee(transaction);

      // Validate sender balance for amount + fee
      const senderBalance = await this.connection.getBalance(fromKeypair.publicKey, 'confirmed');
      if (senderBalance < lamports + estimatedFeeLamports) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Insufficient funds for amount and network fee',
          feeLamports: estimatedFeeLamports,
          feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
        };
      }

      // Sign transaction
      transaction.sign(fromKeypair);

      // Mark pending before send step
      const pendingResponse: TransactionResponse = {
        hash: '',
        success: false,
        status: 'pending',
        feeLamports: estimatedFeeLamports,
        feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
      };

      void pendingResponse;

      // Send transaction
      const signature = await this.connection.sendRawTransaction(
        transaction.serialize(),
        { skipPreflight: false, maxRetries: 3 }
      );

      // Confirm transaction
      const confirmation = await this.confirmTransaction(
        signature,
        blockhash,
        lastValidBlockHeight
      );

      if (!confirmation.success) {
        return {
          hash: signature,
          success: false,
          status: 'failed',
          error: confirmation.error || 'Transaction failed during confirmation',
          explorerUrl: this.getExplorerUrl(signature),
          feeLamports: estimatedFeeLamports,
          feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
        };
      }

      return {
        hash: signature,
        success: true,
        status: 'success',
        explorerUrl: this.getExplorerUrl(signature),
        feeLamports: estimatedFeeLamports,
        feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
      };
    } catch (error: any) {
      const message = error?.message || 'Transaction failed';

      if (message.includes('timed out') || message.includes('timeout')) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Transaction timeout. Please try again.',
        };
      }

      if (message.includes('Blockhash not found')) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Network error while sending transaction',
        };
      }

      return {
        hash: '',
        success: false,
        status: 'failed',
        error: message,
      };
    }
  }

  /**
   * Sends SPL tokens to a recipient associated token account.
   */
  async sendSPLToken(
    wallet: SolanaWallet,
    to: string,
    mintAddress: string,
    amount: number,
    decimals?: number
  ): Promise<TransactionResponse> {
    try {
      const fromKeypair = this.toKeypair(wallet.secretKey as unknown);
      const fromPublicKey = fromKeypair.publicKey;

      let toPublicKey: PublicKey;
      let mintPublicKey: PublicKey;
      try {
        toPublicKey = new PublicKey(to);
        mintPublicKey = new PublicKey(mintAddress);
      } catch {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Invalid recipient or token mint address',
        };
      }

      if (!Number.isFinite(amount) || amount <= 0) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Amount must be greater than 0',
        };
      }

      const mintInfo = await getMint(this.connection, mintPublicKey, 'confirmed');
      const tokenDecimals = decimals ?? mintInfo.decimals;
      const baseUnits = BigInt(Math.round(amount * 10 ** tokenDecimals));

      if (baseUnits <= 0n) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Invalid token amount after decimals conversion',
        };
      }

      const senderATA = await getAssociatedTokenAddress(
        mintPublicKey,
        fromPublicKey,
        false
      );

      const senderTokenInfo = await this.connection.getTokenAccountBalance(senderATA).catch(() => null);
      if (!senderTokenInfo) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Missing sender token account',
        };
      }

      const senderAmount = BigInt(senderTokenInfo.value.amount);
      if (senderAmount < baseUnits) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Insufficient token balance',
        };
      }

      // Ensure receiver ATA exists (creates if missing)
      const receiverATAAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        fromKeypair,
        mintPublicKey,
        toPublicKey,
        false,
        'confirmed'
      );

      const transaction = new Transaction();

      // Add instruction (SPL transfer)
      transaction.add(
        createTransferCheckedInstruction(
          senderATA,
          mintPublicKey,
          receiverATAAccount.address,
          fromPublicKey,
          baseUnits,
          tokenDecimals
        )
      );

      const latestBlockhash = await this.connection.getLatestBlockhash('confirmed');
      const { blockhash, lastValidBlockHeight } = latestBlockhash;
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPublicKey;

      const estimatedFeeLamports = await this.calculateTransactionFee(transaction);
      const senderSolBalance = await this.connection.getBalance(fromPublicKey, 'confirmed');
      if (senderSolBalance < estimatedFeeLamports) {
        return {
          hash: '',
          success: false,
          status: 'failed',
          error: 'Insufficient SOL balance for transaction fee',
          feeLamports: estimatedFeeLamports,
          feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
        };
      }

      // Sign transaction
      transaction.sign(fromKeypair);

      // Send transaction
      const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
        skipPreflight: false,
        maxRetries: 3,
      });

      // Confirm transaction
      const confirmation = await this.confirmTransaction(
        signature,
        blockhash,
        lastValidBlockHeight
      );

      if (!confirmation.success) {
        return {
          hash: signature,
          success: false,
          status: 'failed',
          error: confirmation.error || 'Transaction failed during confirmation',
          explorerUrl: this.getExplorerUrl(signature),
          feeLamports: estimatedFeeLamports,
          feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
        };
      }

      return {
        hash: signature,
        success: true,
        status: 'success',
        explorerUrl: this.getExplorerUrl(signature),
        feeLamports: estimatedFeeLamports,
        feeSOL: (estimatedFeeLamports / LAMPORTS_PER_SOL).toFixed(9),
      };
    } catch (error: any) {
      const message = error?.message || 'Token transfer failed';
      const normalizedMessage = message.includes('timed out')
        ? 'Transaction timeout. Please try again.'
        : message;

      return {
        hash: '',
        success: false,
        status: 'failed',
        error: normalizedMessage,
      };
    }
  }

  /**
   * Calculates network fee in lamports for a prepared transaction.
   */
  async calculateTransactionFee(transaction: Transaction): Promise<number> {
    if (!transaction.feePayer) {
      throw new Error('Fee payer is required to estimate transaction fee');
    }

    if (!transaction.recentBlockhash) {
      const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
      transaction.recentBlockhash = blockhash;
    }

    const feeResponse = await this.connection.getFeeForMessage(
      transaction.compileMessage(),
      'confirmed'
    );

    if (feeResponse.value == null) {
      throw new Error('Unable to estimate network fee');
    }

    return feeResponse.value;
  }

  /**
   * Confirms a transaction and normalizes timeout/network errors.
   */
  async confirmTransaction(
    signature: string,
    blockhash: string,
    lastValidBlockHeight: number,
    timeoutMs: number = 30000
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const confirmationPromise = this.connection.confirmTransaction(
        {
          signature,
          blockhash,
          lastValidBlockHeight,
        },
        'confirmed'
      );

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Transaction timeout')), timeoutMs);
      });

      const confirmation = (await Promise.race([
        confirmationPromise,
        timeoutPromise,
      ])) as Awaited<typeof confirmationPromise>;

      if (confirmation.value.err) {
        return { success: false, error: 'Transaction failed on chain confirmation' };
      }

      return { success: true };
    } catch (error: any) {
      const message = error?.message || 'Failed to confirm transaction';

      if (message.includes('timeout')) {
        return { success: false, error: 'Transaction timeout' };
      }

      return { success: false, error: message };
    }
  }

  /**
   * Gets balance of a Solana address
   */
  async getBalance(address: string): Promise<number> {
    try {
      const publicKey = new PublicKey(address);
      const balance = await this.connection.getBalance(publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error: any) {
      throw new Error(`Failed to get balance: ${error?.message}`);
    }
  }

  /**
   * Sets a new RPC connection
   */
  setConnection(rpcUrl: string): void {
    this.rpcUrl = rpcUrl;
    this.connection = new Connection(rpcUrl, 'confirmed');
  }
}

export default SolanaService;
