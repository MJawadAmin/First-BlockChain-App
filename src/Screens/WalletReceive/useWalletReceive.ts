import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { toastError } from '../../utils/toast.utils';

export function useWalletReceive() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedChain, setSelectedChain] = useState('ethereum');
  const [copied, setCopied] = useState(false);

  let wallet = null;
  try {
    if (params.wallet) {
      wallet = JSON.parse(params.wallet as string);
    }
  } catch (e) {
    console.error('Failed to parse wallet:', e);
  }

  const getAddress = () => {
    if (!wallet) return '';
    switch (selectedChain) {
      case 'ethereum':
        return wallet.ethereum?.address || '';
      case 'solana':
        return wallet.solana?.address || '';
      case 'sei':
        return wallet.sei?.address || '';
      default:
        return '';
    }
  };

  const getChainName = () => {
    return selectedChain.charAt(0).toUpperCase() + selectedChain.slice(1);
  };

  const address = getAddress();

  const handleCopyAddress = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Send me crypto at: ${address}`,
        title: `${getChainName()} Address`,
      });
    } catch (error) {
      toastError('Failed to share address');
    }
  };

  const handleBack = () => {
    router.back();
  };

  return {
    router,
    selectedChain,
    setSelectedChain,
    address,
    copied,
    handleCopyAddress,
    handleShare,
    handleBack,
    getChainName,
  };
}
