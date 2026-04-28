/**
 * WalletCard useWalletCard Hook
 */

import { useCallback, useState } from 'react';
import { EthereumWallet, SeiWallet, SolanaWallet } from '../../types/wallet.types';

type WalletType = EthereumWallet | SeiWallet | SolanaWallet;

export const useWalletCard = (wallet: WalletType) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = useCallback(() => {
    const address = wallet.address;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [wallet]);

  const getChainName = useCallback(() => {
    if ('chain' in wallet) {
      return wallet.chain.charAt(0).toUpperCase() + wallet.chain.slice(1);
    }
    return 'Unknown';
  }, [wallet]);

  const getAddress = useCallback(() => {
    if ('address' in wallet) {
      return wallet.address;
    }
    return 'N/A';
  }, [wallet]);

  return {
    copied,
    handleCopyAddress,
    getChainName,
    getAddress,
  };
};

export default useWalletCard;
