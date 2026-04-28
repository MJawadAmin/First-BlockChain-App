/**
 * Solana Balance - Get Balance
 */

import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';

const DEFAULT_RPC = 'https://api.devnet.solana.com';

export async function getBalance(address: string, rpcUrl: string = DEFAULT_RPC): Promise<string> {
  try {
    const connection = new Connection(rpcUrl, 'confirmed');
    const publicKey = new PublicKey(address);
    const balanceLamports = await connection.getBalance(publicKey, 'confirmed');
    return (balanceLamports / LAMPORTS_PER_SOL).toFixed(9);
  } catch (error: any) {
    console.error('[SOL Balance] getBalance failed:', error?.message);
    return '0.00';
  }
}

export default getBalance;
