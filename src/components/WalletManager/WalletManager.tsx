/**
 * WalletManager Component - Main component for wallet management UI
 */

import React from 'react';
import { styles } from './WalletManager.styles';
import { useWalletManager } from './useWalletManager';

export const WalletManager: React.FC = () => {
  const {
    wallet,
    isLoading,
    error,
    handleCreateWallet,
    handleReset,
  } = useWalletManager();

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Multi-Chain Wallet Manager</h1>

      {error && <div style={styles.error}>❌ Error: {error}</div>}

      {isLoading && <div style={styles.loading}>⏳ Loading...</div>}

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          style={styles.button}
          onClick={handleCreateWallet}
          disabled={isLoading}
        >
          {isLoading ? 'Creating...' : '🔑 Create Wallet'}
        </button>
        <button
          style={{ ...styles.button, backgroundColor: '#dc3545' }}
          onClick={handleReset}
          disabled={isLoading || !wallet}
        >
          🔄 Reset
        </button>
      </div>

      {wallet && (
        <div style={styles.walletInfo}>
          <h2 style={styles.chainTitle}>Ethereum (EVM)</h2>
          <div>Address: {wallet.ethereum.address}</div>
          <div>PublicKey: {wallet.ethereum.publicKey.substring(0, 20)}...</div>

          <div style={styles.chain}>
            <h2 style={styles.chainTitle}>Sei (EVM-Compatible)</h2>
            <div>Address: {wallet.sei.address}</div>
            <div>PublicKey: {wallet.sei.publicKey.substring(0, 20)}...</div>
          </div>

          <div style={styles.chain}>
            <h2 style={styles.chainTitle}>Solana</h2>
            <div>Address: {wallet.solana.address}</div>
            <div>PublicKey: {wallet.solana.publicKey.substring(0, 20)}...</div>
          </div>
        </div>
      )}

      {!wallet && !isLoading && (
        <div style={{ color: '#999', textAlign: 'center' }}>
          👉 Click "Create Wallet" to generate your multi-chain wallet
        </div>
      )}
    </div>
  );
};

export default WalletManager;
