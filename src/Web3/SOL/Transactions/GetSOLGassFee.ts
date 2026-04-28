/**
 * Solana Transactions - Get Gas Fee
 */

import { Connection, Transaction } from '@solana/web3.js';

const DEFAULT_RPC = 'https://api.devnet.solana.com';

export async function calculateTransactionFee(transaction: Transaction, rpcUrl: string = DEFAULT_RPC): Promise<number> {
  try {
    const connection = new Connection(rpcUrl, 'confirmed');
    const fee = await connection.getFeeForMessage(transaction.compileMessage(), 'confirmed');
    return fee.value || 5000;
  } catch (error: any) {
    console.error('[SOL Gas] calculateTransactionFee failed:', error?.message);
    return 5000;
  }
}

export default calculateTransactionFee;
