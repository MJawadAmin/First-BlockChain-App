/**
 * Sei Wallet - Import from Seed Phrase
 */

import { ethers } from 'ethers';
import { ChainType, SeiWallet } from '../../../types/wallet.types';

export async function createWalletFromSeed(seedPhrase: string, addressIndex: number = 0): Promise<SeiWallet> {
  try {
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

export default createWalletFromSeed;
