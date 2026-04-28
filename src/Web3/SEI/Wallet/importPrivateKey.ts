/**
 * Sei Wallet - Import from Private Key
 */

import { ethers } from 'ethers';
import { ChainType, SeiWallet } from '../../../types/wallet.types';
import { generateRandomPrivateKey } from '../../../utils/crypto.utils';

export async function createWallet(): Promise<SeiWallet> {
  const privateKey = generateRandomPrivateKey();
  const wallet = new ethers.Wallet(privateKey);
  const signingKey = new ethers.SigningKey(privateKey);
  return {
    chain: ChainType.SEI,
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: signingKey.publicKey,
  };
}

export default createWallet;
