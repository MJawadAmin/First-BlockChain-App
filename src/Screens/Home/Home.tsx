import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BalanceBar } from '../../components/BalanceBar';
import CONFIG from '../../config';
import { useWallet } from '../../hooks/useWallet';
import { ChainType } from '../../types/wallet.types';
import { styles } from './Home.styles';

const formatDisplayBalance = (raw: string | undefined, maxFractionDigits: number = 12): string => {
  const value = Number(raw ?? '0');
  if (!Number.isFinite(value) || value === 0) {
    return '0';
  }

  if (Math.abs(value) >= 1) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }

  return value
    .toFixed(maxFractionDigits)
    .replace(/\.?0+$/, '');
};

export function Home() {
  const router = useRouter();
  const {
    wallet,
    accounts,
    activeAccountId,
    balances,
    createWallet,
    createChainWallet,
    createWalletFromSeed,
    refreshBalances,
    transactions,
    isLoading,
    error,
    reset,
    isInitialized,
  } = useWallet();
  const [showError, setShowError] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshBalances();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const getPrimaryBalance = () => {
    if (balances[ChainType.SOLANA] && parseFloat(balances[ChainType.SOLANA]) > 0) {
      return `${formatDisplayBalance(balances[ChainType.SOLANA])} SOL`;
    }
    if (balances[ChainType.ETHEREUM] && parseFloat(balances[ChainType.ETHEREUM]) > 0) {
      return `${formatDisplayBalance(balances[ChainType.ETHEREUM])} ${CONFIG.ethereum.symbol}`;
    }
    if (balances[ChainType.SEI] && parseFloat(balances[ChainType.SEI]) > 0) {
      return `${formatDisplayBalance(balances[ChainType.SEI])} SEI`;
    }
    
    // Fallback to Solana if everything is 0 or no wallet
    return `${formatDisplayBalance(balances[ChainType.SOLANA])} SOL`;
  };

  const handleCreateAll = async () => {
    setShowCreateModal(false);
    setShowError(false);
    try {
      await createWallet();
    } catch (err) {
      setShowError(true);
    }
  };

  const handleCreateSpecific = async (chain: ChainType) => {
    setShowCreateModal(false);
    setShowError(false);
    try {
      await createChainWallet(chain);
    } catch (err) {
      setShowError(true);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    if (!text) return;
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const AssetCard = ({ chain, symbol, address, icon, color, balance, value, type }: any) => (
    <View style={styles.assetCard}>
      <Pressable 
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
        onPress={() => copyToClipboard(address, chain)}
      >
        <View style={[styles.assetIconContainer, { backgroundColor: `${color}15` }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        <View style={styles.assetInfo}>
          <Text style={styles.assetName}>{chain}</Text>
          <Text style={styles.assetAddress} numberOfLines={1}>
            {address ? `${address.substring(0, 8)}...${address.slice(-6)}` : 'Tap Manage to create'}
          </Text>
        </View>
        <View style={styles.assetValueContainer}>
          <Text style={styles.assetBalance}>{formatDisplayBalance(balance)} {symbol}</Text>
          <Text style={styles.assetValue}>{chain} Network</Text>
        </View>
      </Pressable>

      {copiedId === chain && (
        <View style={{ position: 'absolute', right: 50, top: 20, backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>
          <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>COPIED</Text>
        </View>
      )}
    </View>
  );

  const QuickAction = ({ icon, label, onPress, primary = false }: any) => (
    <Pressable style={styles.actionItem} onPress={onPress}>
      <View style={[styles.actionCircle, primary && styles.actionCirclePrimary]}>
        <MaterialCommunityIcons name={icon} size={24} color={primary ? "#6366F1" : "#475569"} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );

  const ActivityItem = ({ transaction }: { transaction: any }) => (
    <View style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: transaction.type === 'create' ? '#EEF2FF' : '#F1F5F9' }]}>
        <MaterialCommunityIcons 
          name={transaction.type === 'create' ? 'plus-circle' : (transaction.type === 'send' ? 'arrow-up' : 'arrow-down')} 
          size={20} 
          color={transaction.type === 'create' ? '#6366F1' : (transaction.status === 'success' ? "#10B981" : "#EF4444")} 
        />
      </View>
      <View style={styles.activityInfo}>
        <Text style={styles.activityTitle}>
          {transaction.type === 'create' ? `New ${transaction.chain} Wallet` : `${transaction.type === 'send' ? 'Sent' : 'Received'} ${transaction.symbol}`}
        </Text>
        <Text style={styles.activityDate}>{transaction.date}</Text>
      </View>
      <View style={styles.activityAmount}>
        <Text style={[
          styles.activityValue, 
          transaction.type === 'send' && styles.activityValueNeg,
          transaction.type === 'create' && { color: '#6366F1' }
        ]}>
          {transaction.type === 'create' ? 'Success' : `${transaction.type === 'send' ? '-' : '+'}${transaction.amount} ${transaction.symbol}`}
        </Text>
      </View>
    </View>
  );

  const activeWalletName = (() => {
    if (!accounts.length || !activeAccountId) return 'My Wallets';

    const activeIndex = accounts.findIndex((account) => {
      const accountId =
        account?.solana?.address || account?.ethereum?.address || account?.sei?.address;
      return accountId === activeAccountId;
    });

    return activeIndex >= 0 ? `Wallet ${activeIndex + 1}` : 'My Wallets';
  })();

  // Determine if we have any wallet data
  const hasWalletData = isInitialized && (wallet !== null || accounts.length > 0);
  const hasAccounts = accounts.length > 0;

  // Show loading while initializing from local storage
  if (!isInitialized) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={{ color: '#64748B', marginTop: 12 }}>Loading wallets...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#6366F1" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.push('/WalletCreate' as any)}>
            <Text style={styles.title}>{activeWalletName}</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable 
              style={styles.settingsButton} 
              onPress={handleRefresh}
            >
              <MaterialCommunityIcons name="refresh" size={24} color="#64748B" />
            </Pressable>
            <Pressable 
              style={styles.settingsButton} 
              onPress={() => router.push('/WalletSettings' as any)}
            >
              <MaterialCommunityIcons name="cog" size={24} color="#64748B" />
            </Pressable>
          </View>
        </View>

        {/* Error Message */}
        {showError && error && (
          <View style={styles.errorCard}>
            <MaterialCommunityIcons name="alert-circle" size={24} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Main Wallet Balance</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={styles.balanceAmount}>{getPrimaryBalance()}</Text>
          </View>
          <Text style={styles.balanceChange}>Real-time updates active</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <QuickAction 
            icon="send" 
            label="Send" 
            primary 
            onPress={() => {
              if (!wallet) {
                setShowCreateModal(true);
                return;
              }
              router.push({
                pathname: '/WalletSend',
                params: { walletData: JSON.stringify(wallet) }
              } as any);
            }} 
          />
          <QuickAction 
            icon="download" 
            label="Receive" 
            onPress={() => {
              if (!wallet) {
                setShowCreateModal(true);
                return;
              }
              router.push({
                pathname: '/WalletReceive',
                params: { wallet: JSON.stringify(wallet) }
              } as any);
            }} 
          />
          <QuickAction 
            icon="swap-horizontal" 
            label="Swap" 
            onPress={() => {
              if (!wallet) {
                setShowCreateModal(true);
                return;
              }
              router.push('/WalletSwap' as any);
            }} 
          />
          <QuickAction 
            icon="dots-horizontal" 
            label="More" 
            onPress={() => {
              if (!wallet) {
                setShowCreateModal(true);
                return;
              }
              router.push('/WalletMore' as any);
            }} 
          />
        </View>

        {/* Assets Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Assets</Text>
          <Pressable onPress={() => setShowCreateModal(true)}>
            <Text style={styles.seeAllText}>Manage</Text>
          </Pressable>
        </View>

        {/* Real-time Balance Bars */}
        {wallet && (
          <View>
            <BalanceBar
              balance={balances[ChainType.ETHEREUM]}
              chain={ChainType.ETHEREUM}
              symbol={CONFIG.ethereum.symbol}
              isLoading={isLoading}
              refreshing={isRefreshing}
            />
            <BalanceBar
              balance={balances[ChainType.SOLANA]}
              chain={ChainType.SOLANA}
              symbol="SOL"
              isLoading={isLoading}
              refreshing={isRefreshing}
            />
            <BalanceBar
              balance={balances[ChainType.SEI]}
              chain={ChainType.SEI}
              symbol="SEI"
              isLoading={isLoading}
              refreshing={isRefreshing}
            />
          </View>
        )}

        {/* Asset Cards - Dynamic based on wallet existence */}
        {!wallet ? (
          <View style={{ marginTop: 16, padding: 20, backgroundColor: '#F1F5F9', borderRadius: 12 }}>
            <MaterialCommunityIcons name="wallet-outline" size={48} color="#94A3B8" />
            <Text style={{ textAlign: 'center', color: '#64748B', marginTop: 12, fontSize: 16 }}>
              No wallet created yet
            </Text>
            <Text style={{ textAlign: 'center', color: '#94A3B8', marginTop: 8, fontSize: 14 }}>
              Tap "Create New Wallet" below to get started
            </Text>
          </View>
        ) : (
          <View>
            <AssetCard
              chain={CONFIG.ethereum.name}
              symbol={CONFIG.ethereum.symbol}
              type={ChainType.ETHEREUM}
              address={wallet?.ethereum?.address}
              icon="ethereum"
              color="#627EEA"
              balance={balances[ChainType.ETHEREUM]}
            />
            <AssetCard
              chain="Solana"
              symbol="SOL"
              type={ChainType.SOLANA}
              address={wallet?.solana?.address}
              icon="flash"
              color="#14F195"
              balance={balances[ChainType.SOLANA]}
            />
            <AssetCard
              chain="Sei"
              symbol="SEI"
              type={ChainType.SEI}
              address={wallet?.sei?.address}
              icon="hexagon"
              color="#FF5733"
              balance={balances[ChainType.SEI]}
            />
          </View>
        )}

        {/* Recent Activity */}
        <View style={[styles.sectionHeader, { marginTop: 16 }]}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Pressable>
            <Text style={styles.seeAllText}>View All</Text>
          </Pressable>
        </View>

        {transactions.length > 0 ? (
          <View style={{ marginTop: 8 }}>
            {transactions.slice(0, 8).map((tx) => (
              <ActivityItem key={tx.id} transaction={tx} />
            ))}
          </View>
        ) : (
          <View style={[styles.emptyState, { paddingVertical: 40 }]}>
            <Text style={[styles.emptyStateText, { marginTop: 0 }]}>No recent activity</Text>
          </View>
        )}
      </ScrollView>

      {/* Footer Action */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.createButton, isLoading && styles.createButtonDisabled]}
          onPress={() => setShowCreateModal(true)}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <MaterialCommunityIcons name={wallet ? "shield-edit-outline" : "plus"} size={24} color="white" />
              <Text style={styles.createButtonText}>
                {wallet ? 'Manage Wallets' : 'Create New Wallet'}
              </Text>
            </>
          )}
        </Pressable>
      </View>

      {/* Wallet Creation Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setShowCreateModal(false)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Manage Wallets</Text>
              <Pressable style={styles.modalClose} onPress={() => setShowCreateModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#64748B" />
              </Pressable>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 16, fontSize: 16 }]}>
              Create individual chain wallets or all at once.
            </Text>



            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 }} />

            <Pressable 
              style={[styles.selectionItem, { backgroundColor: '#EEF2FF', borderColor: '#6366F1' }]}
              onPress={handleCreateAll}
            >
              <View style={[styles.selectionItemIcon, { backgroundColor: '#6366F1' }]}>
                <MaterialCommunityIcons name="layers" size={24} color="white" />
              </View>
              <View style={styles.selectionItemText}>
                <Text style={styles.selectionItemTitle}>Create All Wallets</Text>
                <Text style={styles.selectionItemSub}>Ethereum, Solana, and Sei</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#6366F1" />
            </Pressable>

            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 }} />

            <Pressable style={styles.selectionItem} onPress={() => {
              setShowCreateModal(false);
              router.push({
                pathname: '/SeedPhraseInput',
                params: { chain: ChainType.ETHEREUM }
              } as any);
            }}>
              <View style={[styles.selectionItemIcon, { backgroundColor: '#627EEA' }]}>
                <MaterialCommunityIcons name="ethereum" size={24} color="white" />
              </View>
              <View style={styles.selectionItemText}>
                <Text style={styles.selectionItemTitle}>Ethereum Wallet</Text>
                <Text style={styles.selectionItemSub}>Import or create wallet</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#627EEA" />
            </Pressable>

            <Pressable style={styles.selectionItem} onPress={() => {
              setShowCreateModal(false);
              router.push({
                pathname: '/SeedPhraseInput',
                params: { chain: ChainType.SOLANA }
              } as any);
            }}>
              <View style={[styles.selectionItemIcon, { backgroundColor: '#14F195' }]}>
                <MaterialCommunityIcons name="flash" size={24} color="white" />
              </View>
              <View style={styles.selectionItemText}>
                <Text style={styles.selectionItemTitle}>Solana Wallet</Text>
                <Text style={styles.selectionItemSub}>Import or create wallet</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#14F195" />
            </Pressable>

            <Pressable style={styles.selectionItem} onPress={() => {
              setShowCreateModal(false);
              router.push({
                pathname: '/SeedPhraseInput',
                params: { chain: ChainType.SEI }
              } as any);
            }}>
              <View style={[styles.selectionItemIcon, { backgroundColor: '#FF5733' }]}>
                <MaterialCommunityIcons name="hexagon" size={24} color="white" />
              </View>
              <View style={styles.selectionItemText}>
                <Text style={styles.selectionItemTitle}>Sei Wallet</Text>
                <Text style={styles.selectionItemSub}>Import or create wallet</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#FF5733" />
            </Pressable>

            {wallet && (
              <>
                <View style={{ height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 }} />
                <Pressable 
                  style={[styles.selectionItem, { borderColor: '#EF4444' }]} 
                  onPress={() => {
                    reset();
                    setShowCreateModal(false);
                  }}
                >
                  <View style={[styles.selectionItemIcon, { backgroundColor: '#EF4444' }]}>
                    <MaterialCommunityIcons name="trash-can-outline" size={24} color="white" />
                  </View>
                  <View style={styles.selectionItemText}>
                    <Text style={[styles.selectionItemTitle, { color: '#EF4444' }]}>Reset All Wallets</Text>
                    <Text style={styles.selectionItemSub}>Warning: This will clear everything</Text>
                  </View>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
