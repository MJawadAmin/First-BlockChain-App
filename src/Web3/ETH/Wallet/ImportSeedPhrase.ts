/**
 * Ethereum Wallet - Import from Seed Phrase
 */

import { ethers } from 'ethers';
import { ChainType, EthereumWallet } from '../../../types/wallet.types';

export async function createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<EthereumWallet> {
  try {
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

export default createWalletFromSeed;
