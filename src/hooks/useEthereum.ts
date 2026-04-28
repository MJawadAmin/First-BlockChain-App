/**
 * useEthereum Hook - Hook for Ethereum-specific operations
 */

import { useCallback, useState } from 'react';
import EthereumService from '../services/ethereum.service';
import { EthereumWallet, TransactionParams } from '../types/wallet.types';

interface UseEthereumReturn {
  wallet: EthereumWallet | null;
  isLoading: boolean;
  error: string | null;
  createWallet: () => Promise<void>;
  sendTransaction: (wallet: EthereumWallet, params: TransactionParams) => Promise<void>;
  getBalance: (address: string) => Promise<void>;
  balance: string | null;
}

export const useEthereum = (rpcUrl?: string): UseEthereumReturn => {
  const [wallet, setWallet] = useState<EthereumWallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);

  const ethereumService = new EthereumService(rpcUrl);

  const createWallet = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await ethereumService.createWallet();
      setWallet(newWallet);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to create Ethereum wallet';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [ethereumService]);

  const sendTransaction = useCallback(
    async (walletData: EthereumWallet, params: TransactionParams) => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await ethereumService.sendTransaction(walletData, params);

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
    [ethereumService]
  );

  const getBalance = useCallback(
    async (address: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const bal = await ethereumService.getBalance(address);
        setBalance(bal);
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch balance';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [ethereumService]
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

export default useEthereum;
