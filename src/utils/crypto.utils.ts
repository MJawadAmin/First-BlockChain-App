/**
 * Crypto Utilities - Helper functions for cryptographic operations
 */

import * as bip39 from 'bip39';
import { ethers } from 'ethers';
import 'react-native-get-random-values';

const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/**
 * Generates a BIP39 mnemonic seed phrase
 */
export const generateMnemonic = (): string => {
  console.log('[crypto] Generating mnemonic...');
  const mnemonic = bip39.generateMnemonic();
  console.log('[crypto] Mnemonic generated successfully');
  return mnemonic;
};

/**
 * Converts mnemonic to seed
 */
export const mnemonicToSeed = async (mnemonic: string): Promise<Uint8Array> => {
  console.log('[crypto] Converting mnemonic to seed...');
  const seedHex = ethers.Mnemonic.fromPhrase(mnemonic).computeSeed();
  const seed = ethers.getBytes(seedHex);
  console.log('[crypto] Seed generated successfully');
  return seed;
};

/**
 * Generates secure random bytes using the platform's crypto implementation
 */
export const getSecureRandomBytes = (length: number): Uint8Array => {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure random generator is unavailable in this environment');
  }

  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
};

/**
 * Generates random private key using secure random bytes from React Native
 * Works reliably in React Native/Expo environment
 */
export const generateRandomPrivateKey = (): string => {
  try {
    console.log('[crypto] Generating random private key using crypto.getRandomValues...');

    const randomBytesArray = getSecureRandomBytes(32);
    console.log('[crypto] Random bytes generated:', randomBytesArray.length, 'bytes');
    
    // Convert to hex string with 0x prefix
    const privateKey = `0x${bytesToHex(randomBytesArray)}`;
    console.log('[crypto] Private key created (hex format)');
    
    // Validate it's a valid private key for ethers
    const wallet = new ethers.Wallet(privateKey);
    console.log('[crypto] Private key validated, wallet address:', wallet.address);
    
    return privateKey;
  } catch (error) {
    console.error('[crypto] Error generating random private key:', error);
    throw new Error(`Failed to generate private key: ${error}`);
  }
};

/**
 * Derives address from private key (EVM)
 */
export const privateKeyToAddress = (privateKey: string): string => {
  try {
    console.log('[crypto] Deriving address from private key...');
    // Ensure private key has 0x prefix
    const cleanPrivateKey = privateKey.startsWith('0x') ? privateKey : '0x' + privateKey;
    const wallet = new ethers.Wallet(cleanPrivateKey);
    console.log('[crypto] Address derived successfully:', wallet.address);
    return wallet.address;
  } catch (error) {
    console.error('[crypto] Error deriving address:', error);
    throw new Error(`Failed to derive address: ${error}`);
  }
};

/**
 * Hashes data using keccak256
 */
export const hashData = (data: string): string => {
  return ethers.solidityPackedKeccak256(['string'], [data]);
};

/**
 * Validates ethereum address format
 */
export const isValidEthereumAddress = (address: string): boolean => {
  return ethers.isAddress(address);
};

/**
 * Validates private key format
 */
export const isValidPrivateKey = (privateKey: string): boolean => {
  try {
    // Try to create a wallet from it to validate
    const cleanPrivateKey = privateKey.startsWith('0x') ? privateKey : '0x' + privateKey;
    new ethers.Wallet(cleanPrivateKey);
    return true;
  } catch {
    return false;
  }
};

/**
 * Encrypts sensitive data (placeholder - implement based on your security requirements)
 */
export const encryptSensitiveData = (data: string): string => {
  // Placeholder implementation
  console.warn('[crypto] encryptSensitiveData: Placeholder implementation used');
  return ethers.encodeBase64(ethers.toUtf8Bytes(data));
};

/**
 * Decrypts sensitive data (placeholder - implement based on your security requirements)
 */
export const decryptSensitiveData = (encryptedData: string): string => {
  // Placeholder implementation
  console.warn('[crypto] decryptSensitiveData: Placeholder implementation used');
  return ethers.toUtf8String(ethers.decodeBase64(encryptedData));
};
