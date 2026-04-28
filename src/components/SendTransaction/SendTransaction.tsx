/**
 * SendTransaction Component - Send crypto transactions on any chain
 */

import React, { FormEvent } from 'react';
import { MultiChainWallet } from '../../types/wallet.types';
import { styles } from './SendTransaction.styles';
import { useSendTransaction } from './useSendTransaction';

interface SendTransactionProps {
  wallet: MultiChainWallet;
}

export const SendTransaction: React.FC<SendTransactionProps> = ({ wallet }) => {
  const {
    formData,
    isLoading,
    error,
    lastTxHash,
    handleSendTransaction,
    updateFormData,
    resetForm,
  } = useSendTransaction(wallet);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await handleSendTransaction(formData);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>💸 Send Transaction</h2>

      {error && <div style={styles.error}>❌ Error: {error}</div>}

      {lastTxHash && (
        <div style={styles.success}>
          ✅ Transaction sent!
          <div style={styles.txHash}>Hash: {lastTxHash}</div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Select Blockchain</label>
          <select
            style={styles.select}
            value={formData.chain}
            onChange={(e) =>
              updateFormData({ chain: e.target.value as any })
            }
            disabled={isLoading}
          >
            <option value="ethereum">⟠ Ethereum</option>
            <option value="sei">⬗ Sei</option>
            <option value="solana">◎ Solana</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Recipient Address</label>
          <input
            style={styles.input}
            type="text"
            placeholder={
              formData.chain === 'solana'
                ? 'Solana address (base58)'
                : 'Ethereum/Sei address (0x...)'
            }
            value={formData.to}
            onChange={(e) => updateFormData({ to: e.target.value })}
            disabled={isLoading}
            required
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            Amount ({formData.chain === 'solana' ? 'SOL' : 'ETH/SEI'})
          </label>
          <input
            style={styles.input}
            type="number"
            placeholder="0.1"
            value={formData.amount}
            onChange={(e) => updateFormData({ amount: e.target.value })}
            disabled={isLoading}
            required
            step="0.001"
            min="0"
          />
        </div>

        {formData.chain !== 'solana' && (
          <div style={styles.formGroup}>
            <label style={styles.label}>Gas Price (optional, in Gwei)</label>
            <input
              style={styles.input}
              type="number"
              placeholder="20"
              value={formData.gasPrice || ''}
              onChange={(e) => updateFormData({ gasPrice: e.target.value })}
              disabled={isLoading}
              step="1"
              min="0"
            />
          </div>
        )}

        <button
          style={styles.button}
          type="submit"
          disabled={isLoading || !formData.to || !formData.amount}
        >
          {isLoading ? '⏳ Sending...' : '🚀 Send Transaction'}
        </button>
      </form>

      {lastTxHash && (
        <button
          style={{ ...styles.button, backgroundColor: '#6c757d', marginTop: '10px' }}
          onClick={resetForm}
          disabled={isLoading}
        >
          🔄 Send Another
        </button>
      )}
    </div>
  );
};

export default SendTransaction;
