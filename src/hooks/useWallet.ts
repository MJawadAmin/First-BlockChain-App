/**
 * useWallet Hook - Main hook for wallet management
 */

import React, { useCallback, useEffect, useState } from 'react';
import CONFIG from '../config';
import WalletService from '../services/wallet.service';
import { walletStore } from '../store/wallet.store';
import { ChainType, MultiChainWallet, Transaction } from '../types/wallet.types';

interface UseWalletReturn {
  wallet: MultiChainWallet | null;
  accounts: MultiChainWallet[];
  activeAccountId: string | null;
  balances: Record<ChainType, string>;
  isLoading: boolean;
  error: string | null;
  transactions: Transaction[];
  isInitialized: boolean;
  createWallet: () => Promise<void>;
  createChainWallet: (chain: ChainType) => Promise<void>;
  createWalletFromSeed: (chain: ChainType, seedPhrase: string) => Promise<void>;
  createWalletsFromSeed: (seedPhrase: string, count?: number) => Promise<void>;
  selectAccount: (accountId: string) => void;
  refreshBalances: () => Promise<void>;
  addTransaction: (transaction: Transaction) => void;
  reset: () => void;
}

/**
 * Custom hook for managing multi-chain wallet
 */
export const useWallet = (
  ethereumRpcUrl?: string,
  solanaRpcUrl?: string,
  seiRpcUrl?: string
): UseWalletReturn => {
  const [wallet, setWallet] = useState<MultiChainWallet | null>(null);
  const [accounts, setAccounts] = useState<MultiChainWallet[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [balances, setBalances] = useState<Record<ChainType, string>>({
    [ChainType.ETHEREUM]: '0.00',
    [ChainType.SOLANA]: '0.00',
    [ChainType.SEI]: '0.00',
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Create service instance once
  const walletService = React.useMemo(
    () => new WalletService(ethereumRpcUrl, solanaRpcUrl, seiRpcUrl),
    [ethereumRpcUrl, solanaRpcUrl, seiRpcUrl]
  );

  const withTimeout = useCallback(async <T,>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        setTimeout(() => reject(new Error(`Timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  }, []);

  const refreshBalances = useCallback(async () => {
    const currentWallet = walletStore.getState().wallet;
    if (!currentWallet) return;

    try {
      // Use Promise.allSettled but fallback to current balances if zero
      // This ensures that mock funds added via faucet aren't immediately wiped by 0.00 from mainnet
      const results = await Promise.allSettled([
        currentWallet.ethereum ? withTimeout(walletService.getEthereumService().getBalance(currentWallet.ethereum.address), 5000) : Promise.reject(),
        currentWallet.solana ? withTimeout(walletService.getSolanaService().getBalance(currentWallet.solana.address), 5000) : Promise.reject(),
        currentWallet.sei ? withTimeout(walletService.getSeiService().getBalance(currentWallet.sei.address), 5000) : Promise.reject(),
      ]);

      const state = walletStore.getState();
      const newBalances: Record<ChainType, string> = { ...state.balances };
      
      if (results[0].status === 'fulfilled') newBalances[ChainType.ETHEREUM] = results[0].value;
      if (results[1].status === 'fulfilled') newBalances[ChainType.SOLANA] = results[1].value.toString();
      if (results[2].status === 'fulfilled') newBalances[ChainType.SEI] = results[2].value;

      walletStore.setBalances(newBalances);
    } catch (err) {
      console.error('[useWallet] Failed to refresh balances:', err);
    }
  }, [walletService, withTimeout]);

  useEffect(() => {
    // Initialize wallet store and wait for hydration
    const initWalletStore = async () => {
      try {
        await walletStore.initialize();
        setIsInitialized(true);
      } catch (err) {
        console.error('[useWallet] Failed to initialize wallet store:', err);
        setIsInitialized(true); // Still mark as initialized to prevent infinite loading
      }
    };

    initWalletStore();

    // Subscribe to store updates
    const unsubscribe = walletStore.subscribe((state) => {
      setWallet(state.wallet);
      setAccounts(state.accounts);
      setActiveAccountId(state.activeAccountId);
      setBalances(state.balances);
      setTransactions(state.transactions);
      setIsLoading(state.isLoading);
      setError(state.error);
    });

    // Initial balance refresh if wallet exists (after a short delay to allow hydration)
    setTimeout(() => {
      refreshBalances();
    }, 1000);

    // Setup real-time balance refresh every 30 seconds
    const balanceRefreshInterval = setInterval(() => {
      refreshBalances();
    }, 30000);

    return () => {
      unsubscribe();
      clearInterval(balanceRefreshInterval);
    };
  }, []);

  const createWallet = useCallback(async () => {
    try {
      console.log('[useWallet] Starting multi-chain wallet creation...');
      walletStore.setLoading(true);
      walletStore.setError(null);

      const newWallet = await walletService.createWallet();
      walletStore.addAccount(newWallet);
      
      // Add transaction records for each created chain
      const chains: ChainType[] = [ChainType.ETHEREUM, ChainType.SOLANA, ChainType.SEI];
      chains.forEach(chain => {
        walletStore.addTransaction({
          id: Math.random().toString(36).substr(2, 9),
          type: 'create',
          chain: chain,
          amount: '0.00',
          symbol: chain === ChainType.SOLANA ? 'SOL' : chain === ChainType.SEI ? 'SEI' : CONFIG.ethereum.symbol,
          address: chain === ChainType.SOLANA ? newWallet.solana.address : (chain === ChainType.SEI ? newWallet.sei.address : newWallet.ethereum.address),
          date: new Date().toLocaleTimeString(),
          status: 'success',
        });
      });

      console.log('[useWallet] Multi-chain wallet created successfully');
      // Refresh balances to get real initial balances (likely 0.00)
      void refreshBalances();
    } catch (err: any) {
      console.error('[useWallet] Error creating multi-chain wallet:', err);
      const errorMessage = err?.message || 'Failed to create wallets';
      walletStore.setError(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      walletStore.setLoading(false);
    }
  }, [walletService]);

  const createChainWallet = useCallback(async (chain: ChainType) => {
    try {
      walletStore.setLoading(true);
      walletStore.setError(null);
      
      const chainWallet = await walletService.getWallet(chain);
      
      const update: Partial<MultiChainWallet> = {};
      if (chain === ChainType.ETHEREUM) update.ethereum = chainWallet as any;
      if (chain === ChainType.SOLANA) update.solana = chainWallet as any;
      if (chain === ChainType.SEI) update.sei = chainWallet as any;
      
      walletStore.updateWallet(update);

      // Add transaction record
      walletStore.addTransaction({
        id: Math.random().toString(36).substr(2, 9),
        type: 'create',
        chain: chain,
        amount: '0.00',
        symbol: chain === ChainType.SOLANA ? 'SOL' : chain === ChainType.SEI ? 'SEI' : CONFIG.ethereum.symbol,
        address: chainWallet.address,
        date: new Date().toLocaleTimeString(),
        status: 'success',
      });

      // Refresh balances to get real initial balance
      void refreshBalances();
    } catch (err: any) {
      const errorMessage = err?.message || `Failed to create ${chain} wallet`;
      walletStore.setError(errorMessage);
      throw err;
    } finally {
      walletStore.setLoading(false);
    }
  }, [walletService]);

  const addTransaction = useCallback((transaction: Transaction) => {
    walletStore.addTransaction(transaction);
  }, []);

  const selectAccount = useCallback((accountId: string) => {
    walletStore.selectAccount(accountId);
  }, []);

  const createWalletFromSeed = useCallback(async (chain: ChainType, seedPhrase: string) => {
    try {
      console.log('[useWallet] Starting multi-chain wallet creation from seed phrase...');
      walletStore.setLoading(true);
      walletStore.setError(null);

      const nextAccountIndex = walletStore.getNextSeedPhraseIndex(seedPhrase);

      // Create full multi-chain wallet from seed phrase
      const newWallet = await walletService.createWalletFromSeed(seedPhrase, nextAccountIndex);
      walletStore.addAccount(newWallet);
      
      // Add transaction records for each created chain
      const chains: ChainType[] = [ChainType.ETHEREUM, ChainType.SOLANA, ChainType.SEI];
      chains.forEach(chainType => {
        walletStore.addTransaction({
          id: Math.random().toString(36).substr(2, 9),
          type: 'create',
          chain: chainType,
          amount: '0.00',
          symbol: chainType === ChainType.SOLANA ? 'SOL' : chainType === ChainType.SEI ? 'SEI' : CONFIG.ethereum.symbol,
          address: chainType === ChainType.SOLANA ? newWallet.solana.address : (chainType === ChainType.SEI ? newWallet.sei.address : newWallet.ethereum.address),
          date: new Date().toLocaleTimeString(),
          status: 'success',
        });
      });

      console.log('[useWallet] Multi-chain wallet created successfully from seed phrase');
      walletStore.markSeedPhraseIndexUsed(seedPhrase, nextAccountIndex + 1);
      
      // Refresh balances to get real initial balances (likely 0.00)
      void refreshBalances();
    } catch (err: any) {
      console.error('[useWallet] Error creating wallet from seed phrase:', err);
      const errorMessage = err?.message || 'Failed to import wallet from seed phrase';
      walletStore.setError(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      walletStore.setLoading(false);
    }
  }, [walletService, refreshBalances]);

  const createWalletsFromSeed = useCallback(async (seedPhrase: string, count: number = 3) => {
    try {
      console.log('[useWallet] Creating multiple accounts from seed phrase...');
      walletStore.setLoading(true);
      walletStore.setError(null);

      for (let i = 0; i < count; i++) {
        // Derive addresses for each chain at index i
        const [eth, sol, sei] = await Promise.all([
          walletService.getWalletFromSeed(ChainType.ETHEREUM, seedPhrase, i),
          walletService.getWalletFromSeed(ChainType.SOLANA, seedPhrase, i),
          walletService.getWalletFromSeed(ChainType.SEI, seedPhrase, i),
        ]);

        const newWallet: MultiChainWallet = {
          ethereum: eth as any,
          solana: sol as any,
          sei: sei as any,
        };

        walletStore.addAccount(newWallet);

        const chains: ChainType[] = [ChainType.ETHEREUM, ChainType.SOLANA, ChainType.SEI];
        chains.forEach((chainType) => {
          walletStore.addTransaction({
            id: Math.random().toString(36).substr(2, 9),
            type: 'create',
            chain: chainType,
            amount: '0.00',
            symbol: chainType === ChainType.SOLANA ? 'SOL' : chainType === ChainType.SEI ? 'SEI' : CONFIG.ethereum.symbol,
            address: chainType === ChainType.SOLANA ? newWallet.solana.address : (chainType === ChainType.SEI ? newWallet.sei.address : newWallet.ethereum.address),
            date: new Date().toLocaleTimeString(),
            status: 'success',
          });
        });
      }

      void refreshBalances();
    } catch (err: any) {
      console.error('[useWallet] Error creating wallets from seed phrase:', err);
      const errorMessage = err?.message || 'Failed to create wallets from seed phrase';
      walletStore.setError(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      walletStore.setLoading(false);
    }
  }, [walletService, refreshBalances]);

  const reset = useCallback(() => {
    walletStore.reset();
    setWallet(null);
    setTransactions([]);
    setError(null);
  }, []);

  return {
    wallet,
    accounts,
    activeAccountId,
    balances,
    isLoading,
    error,
    transactions,
    isInitialized,
    createWallet,
    createChainWallet,
    createWalletFromSeed,
    createWalletsFromSeed,
    selectAccount,
    refreshBalances,
    addTransaction,
    reset,
  };
};

export default useWallet;
