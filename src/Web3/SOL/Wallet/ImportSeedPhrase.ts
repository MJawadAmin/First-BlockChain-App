/**
 * Solana Wallet - Import from Seed Phrase
 */

import { hmac } from '@noble/hashes/hmac.js';
import { sha512 } from '@noble/hashes/sha2.js';
import { Keypair } from '@solana/web3.js';
import { ethers } from 'ethers';
import 'react-native-get-random-values';
import { ChainType, SolanaWallet } from '../../../types/wallet.types';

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

export async function createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<SolanaWallet> {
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

export default createWalletFromSeed;
