/**
 * Solana Transactions - Send SPL Token
 */

import { createTransferCheckedInstruction, getAssociatedTokenAddress, getMint, getOrCreateAssociatedTokenAccount } from '@solana/spl-token';
import { Connection, Keypair, PublicKey, Transaction } from '@solana/web3.js';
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

export async function sendSPLToken(
  wallet: SolanaWallet,
  to: string,
  mintAddress: string,
  amount: number,
  decimals: number = 9,
  rpcUrl: string = DEFAULT_RPC
): Promise<TransactionResponse> {
  try {
    const connection = new Connection(rpcUrl, 'confirmed');
    const fromKeypair = toKeypair(wallet.secretKey as unknown as Uint8Array);
    const toPublicKey = new PublicKey(to);
    const mintPublicKey = new PublicKey(mintAddress);

    const mintInfo = await getMint(connection, mintPublicKey, 'confirmed');
    const tokenDecimals = decimals ?? mintInfo.decimals;
    const baseUnits = BigInt(Math.round(amount * 10 ** tokenDecimals));

    const senderATA = await getAssociatedTokenAddress(mintPublicKey, fromKeypair.publicKey, false);
    const senderTokenInfo = await connection.getTokenAccountBalance(senderATA).catch(() => null);
    if (!senderTokenInfo) {
      return { hash: '', success: false, status: 'failed', error: 'Missing sender token account' };
    }
    const senderAmount = BigInt(senderTokenInfo.value.amount);
    if (senderAmount < baseUnits) {
      return { hash: '', success: false, status: 'failed', error: 'Insufficient token balance' };
    }

    const receiverATAAccount = await getOrCreateAssociatedTokenAccount(connection, fromKeypair, mintPublicKey, toPublicKey, false, 'confirmed');
    const transaction = new Transaction();
    transaction.add(
      createTransferCheckedInstruction(senderATA, mintPublicKey, receiverATAAccount.address, fromKeypair.publicKey, baseUnits, tokenDecimals)
    );

    const latestBlockhash = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = latestBlockhash.blockhash;
    transaction.feePayer = fromKeypair.publicKey;

    transaction.sign(fromKeypair);
    const signature = await connection.sendRawTransaction(transaction.serialize(), { skipPreflight: false, maxRetries: 3 });
    const confirmation = await connection.confirmTransaction(signature, 'confirmed');

    return {
      hash: signature,
      success: confirmation.value.err === null,
      status: confirmation.value.err === null ? 'success' : 'failed',
    };
  } catch (error: any) {
    return { hash: '', success: false, status: 'failed', error: error?.message || 'Token transfer failed' };
  }
}

export default sendSPLToken;
