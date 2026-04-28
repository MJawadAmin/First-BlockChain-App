/**
 * Solana Wallet - Import from Private Key
 */

import { Keypair } from '@solana/web3.js';
import 'react-native-get-random-values';
import { ChainType, SolanaWallet } from '../../../types/wallet.types';
import { getSecureRandomBytes } from '../../../utils/crypto.utils';

export async function createWallet(): Promise<SolanaWallet> {
  const seed = getSecureRandomBytes(32);
  const keypair = Keypair.fromSeed(seed);
  return {
    chain: ChainType.SOLANA,
    address: keypair.publicKey.toString(),
    publicKey: keypair.publicKey.toString(),
    secretKey: keypair.secretKey,
  };
}

export default createWallet;
