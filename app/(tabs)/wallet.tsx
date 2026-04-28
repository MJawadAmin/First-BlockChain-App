import { useWallet } from '@/src/hooks/useWallet';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Colors = {
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  secondary: '#10B981',
  danger: '#EF4444',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceLight: '#334155',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  border: '#475569',
};

export default function WalletScreen() {
  const router = useRouter();
  const { wallet, accounts, activeAccountId, isLoading, error, createWallet, reset, refreshBalances, isInitialized } = useWallet();
  const [refreshing, setRefreshing] = useState(false);

  // Show loading while initializing from local storage
  if (!isInitialized) {
    return (
      <SafeAreaView style={[styles.container, styles.emptyContainer]}>
        <View style={styles.emptyContent}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={{ color: '#64748B', marginTop: 12 }}>Loading wallets...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasEthereum = Boolean(wallet?.ethereum?.address);
  const hasSolana = Boolean(wallet?.solana?.address);
  const hasSei = Boolean(wallet?.sei?.address);

  // Get active wallet index for display
  const activeWalletIndex = React.useMemo(() => {
    if (!activeAccountId || accounts.length === 0) return 0;
    const idx = accounts.findIndex((acc) => {
      const accId = acc.solana?.address || acc.ethereum?.address || acc.sei?.address;
      return accId === activeAccountId;
    });
    return idx >= 0 ? idx : 0;
  }, [activeAccountId, accounts]);

  // Get truncated address for display
  const getDisplayAddress = () => {
    if (!wallet) return '';
    const addr = wallet.ethereum?.address || wallet.solana?.address || wallet.sei?.address || '';
    return addr.length > 10 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr;
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refreshBalances();
    setRefreshing(false);
  }, [refreshBalances]);

  const handleCreateWallet = async () => {
    await createWallet();
  };

  const handleSendPress = () => {
    if (wallet) {
      router.push({
        pathname: '/WalletSend',
        params: { walletData: JSON.stringify(wallet) },
      });
    }
  };

  const handleReceivePress = () => {
    if (wallet) {
      router.push({
        pathname: '/WalletReceive',
        params: { wallet: JSON.stringify(wallet) },
      });
    }
  };

  if (!wallet) {
    return (
      <SafeAreaView style={[styles.container, styles.emptyContainer]}>
        <View style={styles.emptyContent}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={80}
            color={Colors.primary}
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>No Wallet Yet</Text>
          <Text style={styles.emptyDescription}>
            Create your multi-chain wallet to start managing your crypto assets
          </Text>

          <Pressable
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleCreateWallet}
            disabled={isLoading}
          >
            <MaterialCommunityIcons name="plus-circle" size={24} color="#fff" />
            <Text style={styles.buttonText}>{isLoading ? 'Creating...' : 'Create Wallet'}</Text>
          </Pressable>

          {error && (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="alert-circle" size={20} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerGreeting}>Wallet</Text>
            <Text style={styles.headerSubtitle}>
              {accounts.length > 1 
                ? `Active: Wallet ${activeWalletIndex + 1} • ${getDisplayAddress()}` 
                : 'Your Multi-Chain Assets'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {accounts.length > 1 && (
              <Pressable 
                onPress={() => router.push('/WalletCreate')}
                style={{ padding: 4 }}
              >
                <MaterialCommunityIcons name="wallet" size={24} color={Colors.primary} />
              </Pressable>
            )}
            <Pressable onPress={() => router.push('/WalletSettings')}>
              <MaterialCommunityIcons name="cog" size={28} color={Colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable
            style={styles.quickActionButton}
            onPress={handleSendPress}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.primaryDark }]}>
              <MaterialCommunityIcons name="send" size={24} color="#fff" />
            </View>
            <Text style={styles.quickActionLabel}>Send</Text>
          </Pressable>

          <Pressable
            style={styles.quickActionButton}
            onPress={handleReceivePress}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.secondary }]}>
              <MaterialCommunityIcons name="download" size={24} color="#fff" />
            </View>
            <Text style={styles.quickActionLabel}>Receive</Text>
          </Pressable>

          <Pressable
            style={styles.quickActionButton}
            onPress={() => router.push('/WalletSwap')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#8B5CF6' }]}>
              <MaterialCommunityIcons name="swap-horizontal" size={24} color="#fff" />
            </View>
            <Text style={styles.quickActionLabel}>Swap</Text>
          </Pressable>

          <Pressable
            style={styles.quickActionButton}
            onPress={() => router.push('/WalletMore')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.border }]}>
              <MaterialCommunityIcons name="dots-horizontal" size={24} color="#fff" />
            </View>
            <Text style={styles.quickActionLabel}>More</Text>
          </Pressable>
        </View>

        {/* Wallet Cards */}
        <View style={styles.walletsSection}>
          <Text style={styles.sectionTitle}>Your Chains</Text>

          {/* Ethereum Card */}
          {hasEthereum && (
            <WalletChainCard
              chain="Ethereum"
              symbol="ETH"
              address={wallet?.ethereum?.address || ''}
              icon="ethereum"
              color="#627EEA"
            />
          )}

          {/* Solana Card */}
          {hasSolana && (
            <WalletChainCard
              chain="Solana"
              symbol="SOL"
              address={wallet?.solana?.address || ''}
              icon="lightning-bolt"
              color="#14F195"
            />
          )}

          {/* Sei Card */}
          {hasSei && (
            <WalletChainCard
              chain="Sei"
              symbol="SEI"
              address={wallet?.sei?.address || ''}
              icon="hexagon"
              color="#FF5733"
            />
          )}

          {!hasEthereum && !hasSolana && !hasSei && (
            <View style={styles.emptyActivityBox}>
              <MaterialCommunityIcons name="wallet-outline" size={40} color={Colors.border} />
              <Text style={styles.emptyActivityText}>No chain wallets available yet</Text>
            </View>
          )}
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.emptyActivityBox}>
            <MaterialCommunityIcons name="history" size={40} color={Colors.border} />
            <Text style={styles.emptyActivityText}>No transactions yet</Text>
          </View>
        </View>

        {/* Reset Button */}
        <Pressable
          style={[styles.button, styles.buttonDanger]}
          onPress={() => reset()}
        >
          <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
          <Text style={styles.buttonText}>Reset Wallet</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Wallet Chain Card Component
const WalletChainCard = ({ chain, symbol, address, icon, color }: { chain: string; symbol: string; address: string; icon: string; color: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    // navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Pressable
      style={styles.chainCard}
      onPress={handleCopyAddress}
    >
      <View style={styles.chainCardLeft}>
        <View style={[styles.chainIcon, { borderColor: color }]}>
          <MaterialCommunityIcons name={icon as any} size={24} color={color} />
        </View>
        <View>
          <Text style={styles.chainName}>{chain}</Text>
          <Text style={styles.chainAddress} numberOfLines={1}>
            {address.substring(0, 10)}...{address.substring(address.length - 8)}
          </Text>
        </View>
      </View>
      <View style={styles.chainCardRight}>
        <Pressable
          style={styles.copyButton}
          onPress={handleCopyAddress}
        >
          <MaterialCommunityIcons
            name={copied ? 'check-circle' : 'content-copy'}
            size={20}
            color={copied ? Colors.secondary : Colors.primary}
          />
        </Pressable>
        <MaterialCommunityIcons
          name="chevron-right"
          size={24}
          color={Colors.border}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyIcon: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerGreeting: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    marginBottom: 30,
  },
  quickActionButton: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // Sections
  walletsSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },

  // Chain Card
  chainCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chainCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  chainIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: Colors.surfaceLight,
  },
  chainName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  chainAddress: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  chainCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copyButton: {
    padding: 8,
    marginRight: 8,
  },

  // Activity Section
  activitySection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  emptyActivityBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyActivityText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 12,
  },

  // Buttons
  button: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  buttonPrimary: {
    backgroundColor: Colors.primary,
  },
  buttonDanger: {
    backgroundColor: Colors.danger,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Error
  errorBox: {
    backgroundColor: `${Colors.danger}20`,
    borderColor: Colors.danger,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 14,
    flex: 1,
  },
});
