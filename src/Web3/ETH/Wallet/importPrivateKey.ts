/**
 * Ethereum Wallet - Import from Private Key
 */

import { ethers } from 'ethers';
import { ChainType, EthereumWallet } from '../../../types/wallet.types';
import { generateRandomPrivateKey } from '../../../utils/crypto.utils';

export async function createWallet(): Promise<EthereumWallet> {
  const privateKey = generateRandomPrivateKey();
  const wallet = new ethers.Wallet(privateKey);
  const signingKey = new ethers.SigningKey(privateKey);
  return {
    chain: ChainType.ETHEREUM,
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: signingKey.publicKey,
  };
}

export default createWallet;
