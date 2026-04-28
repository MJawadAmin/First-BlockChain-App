/**
 * WalletCard Component - Displays individual wallet details
 */

import React, { useState } from 'react';
import { ChainType, EthereumWallet, SeiWallet, SolanaWallet } from '../../types/wallet.types';
import { styles } from './WalletCard.styles';
import { useWalletCard } from './useWalletCard';

type WalletType = EthereumWallet | SeiWallet | SolanaWallet;

interface WalletCardProps {
  wallet: WalletType;
  onDelete?: () => void;
}

export const WalletCard: React.FC<WalletCardProps> = ({ wallet, onDelete }) => {
  const { copied, handleCopyAddress, getChainName, getAddress } = useWalletCard(wallet);
  const [isHovered, setIsHovered] = useState(false);

  const chainName = getChainName();
  const address = getAddress();

  const getBadgeStyle = () => {
    if ('chain' in wallet) {
      switch (wallet.chain) {
        case ChainType.ETHEREUM:
          return { ...styles.chainBadge, ...styles.ethereumBadge };
        case ChainType.SEI:
          return { ...styles.chainBadge, ...styles.seiBadge };
        case ChainType.SOLANA:
          return { ...styles.chainBadge, ...styles.solanaBadge };
        default:
          return styles.chainBadge;
      }
    }
    return styles.chainBadge;
  };

  return (
    <div
      style={{
        ...styles.card,
        ...(isHovered ? styles.cardHover : {}),
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={styles.header}>
        <div style={styles.chainName}>
          {chainName === 'Ethereum' && '⟠ '}
          {chainName === 'Solana' && '◎ '}
          {chainName === 'Sei' && '⬗ '}
          {chainName}
        </div>
        <span style={getBadgeStyle()}>{chainName}</span>
      </div>

      <div style={styles.addressContainer}>
        <div style={styles.label}>Address</div>
        <div style={styles.address}>{address}</div>
      </div>

      <div style={styles.actions}>
        <button
          style={{ ...styles.button, ...styles.copyButton }}
          onClick={handleCopyAddress}
        >
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
        {onDelete && (
          <button
            style={{ ...styles.button, ...styles.deleteButton }}
            onClick={onDelete}
          >
            🗑️ Remove
          </button>
        )}
      </div>
    </div>
  );
};

export default WalletCard;
