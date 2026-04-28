/**
 * useSolana Hook - Hook for Solana-specific operations
 */

import { useCallback, useState } from 'react';
import SolanaService from '../services/solana.service';
import { SolanaTransactionParams, SolanaWallet } from '../types/wallet.types';

interface UseSolanaReturn {
  wallet: SolanaWallet | null;
  isLoading: boolean;
  error: string | null;
  createWallet: () => Promise<void>;
  sendTransaction: (wallet: SolanaWallet, params: SolanaTransactionParams) => Promise<void>;
  getBalance: (address: string) => Promise<void>;
  balance: number | null;
}

export const useSolana = (rpcUrl?: string): UseSolanaReturn => {
  const [wallet, setWallet] = useState<SolanaWallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  const solanaService = new SolanaService(rpcUrl);

  const createWallet = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const newWallet = await solanaService.createWallet();
      setWallet(newWallet);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to create Solana wallet';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [solanaService]);

  const sendTransaction = useCallback(
    async (walletData: SolanaWallet, params: SolanaTransactionParams) => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await solanaService.sendTransaction(walletData, params);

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
    [solanaService]
  );

  const getBalance = useCallback(
    async (address: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const bal = await solanaService.getBalance(address);
        setBalance(bal);
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch balance';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [solanaService]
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

export default useSolana;
