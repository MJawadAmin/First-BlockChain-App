/**
 * SendTransaction useSendTransaction Hook
 */

import { useCallback, useState } from 'react';
import WalletService from '../../services/wallet.service';
import { MultiChainWallet, SolanaTransactionParams, TransactionParams } from '../../types/wallet.types';

interface TransactionFormData {
  chain: 'ethereum' | 'solana' | 'sei';
  to: string;
  amount: string;
  gasPrice?: string;
}

export const useSendTransaction = (wallet: MultiChainWallet) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [formData, setFormData] = useState<TransactionFormData>({
    chain: 'ethereum',
    to: '',
    amount: '',
    gasPrice: '',
  });

  const walletService = new WalletService();

  const handleSendTransaction = useCallback(
    async (data: TransactionFormData) => {
      try {
        setIsLoading(true);
        setError(null);
        setLastTxHash(null);

        if (!data.to || !data.amount) {
          throw new Error('Please fill in all required fields');
        }

        let response;

        if (data.chain === 'ethereum') {
          const ethereumService = walletService.getEthereumService();
          const params: TransactionParams = {
            to: data.to,
            value: data.amount,
            gasPrice: data.gasPrice,
          };
          response = await ethereumService.sendTransaction(wallet.ethereum, params);
        } else if (data.chain === 'solana') {
          const solanaService = walletService.getSolanaService();
          const params: SolanaTransactionParams = {
            from: wallet.solana.address,
            to: data.to,
            lamports: parseInt(data.amount) * 1_000_000_000, // Convert SOL to lamports
          };
          response = await solanaService.sendTransaction(wallet.solana, params);
        } else if (data.chain === 'sei') {
          const seiService = walletService.getSeiService();
          const params: TransactionParams = {
            to: data.to,
            value: data.amount,
            gasPrice: data.gasPrice,
          };
          response = await seiService.sendTransaction(wallet.sei, params);
        }

        if (response && !response.success) {
          throw new Error(response.error || 'Transaction failed');
        }

        setLastTxHash(response?.hash || null);
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to send transaction';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [wallet, walletService]
  );

  const updateFormData = useCallback((updates: Partial<TransactionFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      chain: 'ethereum',
      to: '',
      amount: '',
      gasPrice: '',
    });
    setError(null);
    setLastTxHash(null);
  }, []);

  return {
    formData,
    isLoading,
    error,
    lastTxHash,
    handleSendTransaction,
    updateFormData,
    resetForm,
  };
};

export default useSendTransaction;
