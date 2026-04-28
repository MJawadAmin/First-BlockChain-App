/**
 * WalletManager useWalletManager Hook
 */

import { useCallback } from 'react';
import useWallet from '../../hooks/useWallet';

export const useWalletManager = () => {
  const walletHook = useWallet();

  const handleCreateWallet = useCallback(async () => {
    await walletHook.createWallet();
  }, [walletHook]);

  const handleReset = useCallback(() => {
    walletHook.reset();
  }, [walletHook]);

  return {
    ...walletHook,
    handleCreateWallet,
    handleReset,
  };
};

export default useWalletManager;
