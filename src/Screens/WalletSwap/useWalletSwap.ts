import { useRouter } from 'expo-router';
import { useState } from 'react';
import { walletStore } from '../../store/wallet.store';
import { ChainType } from '../../types/wallet.types';
import { toastError, toastSuccess, toastWarning } from '../../utils/toast.utils';

export function useWalletSwap() {
  const router = useRouter();
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('0.00');
  const [isLoading, setIsLoading] = useState(false);
  const [fromToken, setFromToken] = useState({ symbol: 'ETH', chain: ChainType.ETHEREUM });
  const [toToken, setToToken] = useState({ symbol: 'SOL', chain: ChainType.SOLANA });

  const handleFromAmountChange = (val: string) => {
    setFromAmount(val);
    if (!val) {
      setToAmount('0.00');
      return;
    }
    // Mock exchange rate: 1 ETH = 16.6 SOL
    const rate = fromToken.symbol === 'ETH' ? 16.6 : 0.06;
    setToAmount((parseFloat(val) * rate).toFixed(2));
  };

  const handleSwapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
    setFromAmount('');
    setToAmount('0.00');
  };

  const handleSwap = async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      toastWarning('Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      // Add to global history
      walletStore.addTransaction({
        id: Math.random().toString(36).substr(2, 9),
        type: 'send',
        chain: fromToken.chain,
        amount: fromAmount,
        symbol: fromToken.symbol,
        address: 'Swap Protocol',
        date: new Date().toLocaleTimeString(),
        status: 'success',
      });

      walletStore.addTransaction({
        id: Math.random().toString(36).substr(2, 9),
        type: 'receive',
        chain: toToken.chain,
        amount: toAmount,
        symbol: toToken.symbol,
        address: 'Swap Protocol',
        date: new Date().toLocaleTimeString(),
        status: 'success',
      });

      toastSuccess('Swap successful!');
      router.back();
    } catch (error) {
      toastError('Swap failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return {
    fromAmount,
    toAmount,
    fromToken,
    toToken,
    isLoading,
    handleFromAmountChange,
    handleSwapTokens,
    handleSwap,
    handleBack,
  };
}
