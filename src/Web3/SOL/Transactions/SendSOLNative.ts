/**
 * Solana Transactions - Send Native SOL
 */

import { Connection, Keypair, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import 'react-native-get-random-values';
import { SolanaWallet, TransactionResponse } from '../../../types/wallet.types';

const DEFAULT_RPC = 'https://api.devnet.solana.com';

const toKeypair = (secretKey: Uint8Array): Keypair => {
  if (secretKey.length === 64) {
    return Keypair.fromSecretKey(secretKey);
  }
  if (secretKey.length === 32) {
    return Keypair.fromSeed(secretKey);
  }
  throw new Error('Bad secret key size. Expected 32 or 64 bytes.');
};

export async function sendSOL(
  wallet: SolanaWallet,
  to: string,
  lamports: number,
  rpcUrl: string = DEFAULT_RPC
): Promise<TransactionResponse> {
  try {
    const connection = new Connection(rpcUrl, 'confirmed');
    const fromKeypair = toKeypair(wallet.secretKey as unknown as Uint8Array);
    const toPublicKey = new PublicKey(to);

    const transaction = new Transaction();
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: fromKeypair.publicKey,
        toPubkey: toPublicKey,
        lamports,
      })
    );

    const latestBlockhash = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = latestBlockhash.blockhash;
    transaction.feePayer = fromKeypair.publicKey;

    const estimatedFee = await connection.getFeeForMessage(transaction.compileMessage(), 'confirmed');
    const feeLamports = estimatedFee.value || 5000;

    const senderBalance = await connection.getBalance(fromKeypair.publicKey, 'confirmed');
    if (senderBalance < lamports + feeLamports) {
      return {
        hash: '',
        success: false,
        status: 'failed',
        error: 'Insufficient funds for amount and network fee',
      };
    }

    transaction.sign(fromKeypair);
    const signature = await connection.sendRawTransaction(transaction.serialize(), { skipPreflight: false, maxRetries: 3 });

    const confirmation = await connection.confirmTransaction(signature, 'confirmed');
    return {
      hash: signature,
      success: confirmation.value.err === null,
      status: confirmation.value.err === null ? 'success' : 'failed',
    };
  } catch (error: any) {
    return {
      hash: '',
      success: false,
      status: 'failed',
      error: error?.message || 'Transaction failed',
    };
  }
}

export default sendSOL;
