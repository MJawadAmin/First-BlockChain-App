/**
 * Wallet Store - State management for multi-chain wallet
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ChainType,
  MultiChainWallet,
  Transaction,
  TransactionResponse,
  WalletStoreState,
} from '../types/wallet.types';
import { hashData } from '../utils/crypto.utils';

class WalletStore {
  private static readonly STORAGE_KEY = '@wallet_store_v1';
  private hydrated = false;
  private storageUnavailable = false;
  private memoryStorage: string | null = null;

  private state: WalletStoreState = {
    wallet: null,
    accounts: [],
    activeAccountId: null,
    seedPhraseIndexes: {},
    balances: {
      [ChainType.ETHEREUM]: '0.00',
      [ChainType.SOLANA]: '0.00',
      [ChainType.SEI]: '0.00',
    },
    isLoading: false,
    error: null,
    lastTransaction: null,
    transactions: [],
  };

  private listeners: Array<(state: WalletStoreState) => void> = [];

  // Ensure wallet.solana is defined before accessing secretKey
  private serializeWallet(wallet: MultiChainWallet): any {
    return {
      ...wallet,
      solana: wallet.solana
        ? {
            ...wallet.solana,
            secretKey: Array.from(wallet.solana.secretKey || []),
          }
        : null,
    };
  }

  private deserializeWallet(wallet: any): MultiChainWallet {
    return {
      ...wallet,
      solana: wallet.solana
        ? {
            ...wallet.solana,
            secretKey: Uint8Array.from(wallet.solana.secretKey || []),
          }
        : null,
    } as MultiChainWallet;
  }

  private isNativeStorageUnavailableError(error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error);
    return /native module is null|legacy storage/i.test(message);
  }

  private async getPersistedState(): Promise<string | null> {
    // If native storage has been marked unavailable, try browser localStorage first
    if (this.storageUnavailable) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(WalletStore.STORAGE_KEY);
        }
      } catch (e) {
        // ignore localStorage errors
      }

      return this.memoryStorage;
    }

    try {
      return await AsyncStorage.getItem(WalletStore.STORAGE_KEY);
    } catch (error) {
      if (this.isNativeStorageUnavailableError(error)) {
        this.storageUnavailable = true;

        // Try browser localStorage as a fallback so data survives reloads in web/dev
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            return window.localStorage.getItem(WalletStore.STORAGE_KEY);
          }
        } catch (e) {
          // ignore localStorage errors
        }

        return this.memoryStorage;
      }

      throw error;
    }
  }

  private async setPersistedState(value: string): Promise<void> {
    this.memoryStorage = value;
    // If native storage unavailable, persist to browser localStorage when possible
    if (this.storageUnavailable) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(WalletStore.STORAGE_KEY, value);
        }
      } catch (e) {
        // ignore localStorage errors
      }

      return;
    }

    try {
      await AsyncStorage.setItem(WalletStore.STORAGE_KEY, value);
    } catch (error) {
      if (this.isNativeStorageUnavailableError(error)) {
        this.storageUnavailable = true;

        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(WalletStore.STORAGE_KEY, value);
          }
        } catch (e) {
          // ignore localStorage errors
        }

        return;
      }

      throw error;
    }
  }

  private async clearPersistedState(): Promise<void> {
    this.memoryStorage = null;
    // Always attempt to clear both AsyncStorage and browser localStorage
    try {
      await AsyncStorage.removeItem(WalletStore.STORAGE_KEY);
    } catch (error) {
      if (this.isNativeStorageUnavailableError(error)) {
        this.storageUnavailable = true;
      }
      // ignore other AsyncStorage errors for clear
    }

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(WalletStore.STORAGE_KEY);
      }
    } catch (e) {
      // ignore localStorage errors
    }
  }

  private async persistState(): Promise<void> {
    try {
      const payload = {
        wallet: this.state.wallet ? this.serializeWallet(this.state.wallet) : null,
        accounts: this.state.accounts.map((account) => this.serializeWallet(account)),
        balances: this.state.balances,
        activeAccountId: this.state.activeAccountId,
        seedPhraseIndexes: this.state.seedPhraseIndexes,
        transactions: this.state.transactions,
      };

      await this.setPersistedState(JSON.stringify(payload));
    } catch (error) {
      console.warn('[walletStore] Failed to persist state:', error);
    }
  }

  async initialize(): Promise<void> {
    if (this.hydrated) return;

    try {
      const raw = await this.getPersistedState();
      if (!raw) {
        this.hydrated = true;
        return;
      }

      const parsed = JSON.parse(raw);
      
      // Restore accounts first
      this.state.accounts = (parsed.accounts || []).map((account: any) => this.deserializeWallet(account));
      
      // Restore active account ID
      this.state.activeAccountId = parsed.activeAccountId || null;
      
      // Set the active wallet based on activeAccountId
      if (this.state.activeAccountId && this.state.accounts.length > 0) {
        const activeWallet = this.state.accounts.find(
          (account) => this.getAccountId(account) === this.state.activeAccountId
        );
        this.state.wallet = activeWallet || null;
      } else if (this.state.accounts.length > 0) {
        // Fallback: if no activeAccountId, use first account
        this.state.wallet = this.state.accounts[0];
        this.state.activeAccountId = this.getAccountId(this.state.accounts[0]);
      }
      
      this.state.balances = parsed.balances || this.state.balances;
      this.state.seedPhraseIndexes = parsed.seedPhraseIndexes || {};
      this.state.transactions = parsed.transactions || [];
    } catch (error) {
      console.warn('[walletStore] Failed to hydrate state:', error);
    } finally {
      this.hydrated = true;
      this.notify();
    }
  }

  private getSeedPhraseKey(seedPhrase: string): string {
    return hashData(seedPhrase.trim().toLowerCase());
  }

  getNextSeedPhraseIndex(seedPhrase: string): number {
    const key = this.getSeedPhraseKey(seedPhrase);
    return this.state.seedPhraseIndexes[key] || 0;
  }

  markSeedPhraseIndexUsed(seedPhrase: string, nextIndex: number): void {
    const key = this.getSeedPhraseKey(seedPhrase);
    this.state.seedPhraseIndexes = {
      ...this.state.seedPhraseIndexes,
      [key]: nextIndex,
    };
    void this.persistState();
  }

  private getAccountId(wallet: MultiChainWallet): string {
    return wallet.solana?.address || wallet.ethereum?.address || wallet.sei?.address;
  }

  /**
   * Subscribes to state changes
   */
  subscribe(listener: (state: WalletStoreState) => void): () => void {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Notifies all listeners of state changes
   */
  private notify(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  /**
   * Sets the wallet
   */
  setWallet(wallet: MultiChainWallet): void {
    const accountId = this.getAccountId(wallet);
    const existingIndex = this.state.accounts.findIndex(
      (account) => this.getAccountId(account) === accountId
    );

    if (existingIndex >= 0) {
      this.state.accounts[existingIndex] = wallet;
    } else {
      this.state.accounts = [wallet, ...this.state.accounts];
    }

    this.state.wallet = wallet;
    this.state.activeAccountId = accountId;
    this.state.error = null;
    this.notify();
    void this.persistState();
  }

  /**
   * Adds a full wallet account and makes it active
   */
  addAccount(wallet: MultiChainWallet): void {
    this.setWallet(wallet);
  }

  /**
   * Selects active account by account id
   */
  selectAccount(accountId: string): void {
    const selected = this.state.accounts.find(
      (account) => this.getAccountId(account) === accountId
    );

    if (!selected) return;

    this.state.wallet = selected;
    this.state.activeAccountId = accountId;
    this.state.error = null;
    this.notify();
    void this.persistState();
  }

  /**
   * Updates part of the wallet
   */
  updateWallet(partialWallet: Partial<MultiChainWallet>): void {
    if (!this.state.wallet) {
      this.state.wallet = partialWallet as MultiChainWallet;
    } else {
      this.state.wallet = {
        ...this.state.wallet,
        ...partialWallet,
      };
    }

    if (
      this.state.wallet?.ethereum &&
      this.state.wallet?.solana &&
      this.state.wallet?.sei
    ) {
      const mergedWallet = this.state.wallet as MultiChainWallet;
      const accountId = this.getAccountId(mergedWallet);
      const existingIndex = this.state.accounts.findIndex(
        (account) => this.getAccountId(account) === accountId
      );

      if (existingIndex >= 0) {
        this.state.accounts[existingIndex] = mergedWallet;
      } else {
        this.state.accounts = [mergedWallet, ...this.state.accounts];
      }

      this.state.activeAccountId = accountId;
    }

    this.state.error = null;
    this.notify();
    void this.persistState();
  }

  /**
   * Sets balances for all chains
   */
  setBalances(balances: Record<ChainType, string>): void {
    this.state.balances = { ...this.state.balances, ...balances };
    this.notify();
    void this.persistState();
  }

  /**
   * Updates balance for a specific chain
   */
  updateBalance(chain: ChainType, amount: string): void {
    this.state.balances[chain] = amount;
    this.notify();
  }

  /**
   * Sets loading state
   */
  setLoading(loading: boolean): void {
    this.state.isLoading = loading;
    this.notify();
  }

  /**
   * Sets error message
   */
  setError(error: string | null): void {
    this.state.error = error;
    this.notify();
  }

  /**
   * Sets last transaction
   */
  setLastTransaction(transaction: TransactionResponse): void {
    this.state.lastTransaction = transaction;
    this.notify();
    void this.persistState();
  }

  /**
   * Adds a transaction to history
   */
  addTransaction(transaction: Transaction): void {
    this.state.transactions = [transaction, ...this.state.transactions];
    this.notify();
    void this.persistState();
  }

  /**
   * Resets store to initial state
   */
  reset(): void {
    this.state = {
      wallet: null,
      accounts: [],
      activeAccountId: null,
      seedPhraseIndexes: {},
      balances: {
        [ChainType.ETHEREUM]: '0.00',
        [ChainType.SOLANA]: '0.00',
        [ChainType.SEI]: '0.00',
      },
      isLoading: false,
      error: null,
      lastTransaction: null,
      transactions: [],
    };
    this.notify();
    void this.clearPersistedState();
  }

  /**
   * Gets current state
   */
  getState(): WalletStoreState {
    return { ...this.state };
  }
}

// Export singleton instance
export const walletStore = new WalletStore();

export default WalletStore;
