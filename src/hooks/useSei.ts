/**
 * useSei Hook - Hook for Sei-specific operations
 */

import { useCallback, useState } from 'react';
import SeiService from '../services/sei.service';
import { SeiWallet, TransactionParams } from '../types/wallet.types';

interface UseSeiReturn {
  wallet: SeiWallet | null;
  isLoading: boolean;
  error: string | null;
  createWallet: () => Promise<void>;
  sendTransaction: (wallet: SeiWallet, params: TransactionParams) => Promise<void>;
  getBalance: (address: string) => Promise<void>;
  balance: string | null;
}

export const useSei = (rpcUrl?: string): UseSeiReturn => {
  const [wallet, setWallet] = useState<SeiWallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);

  const seiService = new SeiService(rpcUrl);

  const createWallet = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await seiService.createWallet();
      setWallet(newWallet);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to create Sei wallet';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [seiService]);

  const sendTransaction = useCallback(
    async (walletData: SeiWallet, params: TransactionParams) => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await seiService.sendTransaction(walletData, params);

        if (!response.success) {
          throw new Error(response.error || 'Transaction failed');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to send transaction';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [seiService]
  );

  const getBalance = useCallback(
    async (address: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const bal = await seiService.getBalance(address);
        setBalance(bal);
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch balance';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [seiService]
  );

  return {
    wallet,
    isLoading,
    error,
    createWallet,
    sendTransaction,
    getBalance,
    balance,
  };
};

export default useSei;
