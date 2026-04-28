import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWallet } from '../../hooks/useWallet';
import { ChainType, MultiChainWallet } from '../../types/wallet.types';
import { toastSuccess } from '../../utils/toast.utils';

const truncate = (value?: string) => {
  if (!value) return 'N/A';
  if (value.length <= 14) return value;
  return `${value.slice(0, 8)}...${value.slice(-6)}`;
};

export function WalletCreate() {
  const router = useRouter();
  const { accounts, activeAccountId, isLoading, selectAccount, isInitialized } = useWallet();

  // Show loading while initializing from local storage
  if (!isInitialized) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={{ color: '#64748B', marginTop: 12 }}>Loading wallets...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getAccountId = (account: MultiChainWallet): string => {
    return account.solana?.address || account.ethereum?.address || account.sei?.address;
  };

  const activeIndex = useMemo(
    () => accounts.findIndex((item) => getAccountId(item) === activeAccountId),
    [accounts, activeAccountId]
  );

  // Get active wallet for display
  const activeWallet = useMemo(() => {
    if (activeIndex >= 0 && accounts[activeIndex]) {
      return accounts[activeIndex];
    }
    return null;
  }, [accounts, activeIndex]);

  const handleSwitchWallet = (selected: MultiChainWallet) => {
    selectAccount(getAccountId(selected));
    toastSuccess('Active wallet switched successfully');
    router.back();
  };

  // Route to seed phrase input for creating new wallet
  const handleCreateNewWallet = () => {
    router.push({
      pathname: '/SeedPhraseInput',
      params: { chain: ChainType.ETHEREUM, mode: 'create' },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 12,
        }}
      >
        <Pressable onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={26} color="#6366F1" />
        </Pressable>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#0F172A' }}>Wallet Accounts</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        {/* Active Wallet Display */}
        {activeWallet && (
          <View
            style={{
              backgroundColor: '#6366F1',
              borderRadius: 14,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>
                Currently Active
              </Text>
              <View
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 999,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>
                  Wallet {activeIndex + 1}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 12, gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="ethereum" size={18} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 13 }}>ETH: {truncate(activeWallet.ethereum?.address)}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="lightning-bolt" size={18} color="#14F195" />
                <Text style={{ color: '#FFFFFF', fontSize: 13 }}>SOL: {truncate(activeWallet.solana?.address)}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="hexagon" size={18} color="#FF5733" />
                <Text style={{ color: '#FFFFFF', fontSize: 13 }}>SEI: {truncate(activeWallet.sei?.address)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Create/Import New Wallet Button */}
        <Pressable
          style={{
            backgroundColor: '#6366F1',
            borderRadius: 14,
            paddingVertical: 14,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 8,
            opacity: isLoading ? 0.6 : 1,
          }}
          disabled={isLoading}
          onPress={handleCreateNewWallet}
        >
          <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
            {isLoading ? 'Creating Wallet...' : 'Create or Import New Wallet'}
          </Text>
        </Pressable>

        <Text style={{ color: '#64748B', marginTop: 16, marginBottom: 10 }}>
          {accounts.length > 0 
            ? 'Switch between your wallets or create a new one.' 
            : 'Create your first wallet to get started.'}
        </Text>

        {accounts.length === 0 ? (
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <Text style={{ color: '#334155' }}>No accounts yet. Create your first wallet.</Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {accounts.map((item, index) => {
              const solAddress = item.solana?.address;
              const ethAddress = item.ethereum?.address;
              const seiAddress = item.sei?.address;
              const accountId = solAddress || ethAddress || seiAddress || `account-${index}`;
              const isActive = accountId === activeAccountId;

              return (
                <View
                  key={accountId}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 14,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: isActive ? '#6366F1' : '#E2E8F0',
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: '#0F172A', fontWeight: '700', fontSize: 16 }}>
                      Account {index + 1}
                    </Text>
                    {isActive ? (
                      <View
                        style={{
                          backgroundColor: '#EEF2FF',
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 999,
                        }}
                      >
                        <Text style={{ color: '#4F46E5', fontSize: 12, fontWeight: '700' }}>ACTIVE</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={{ marginTop: 10, gap: 4 }}>
                    <Text style={{ color: '#334155' }}>SOL: {truncate(solAddress)}</Text>
                    <Text style={{ color: '#334155' }}>ETH: {truncate(ethAddress)}</Text>
                    <Text style={{ color: '#334155' }}>SEI: {truncate(seiAddress)}</Text>
                  </View>

                  {!isActive && (
                    <Pressable
                      style={{
                        marginTop: 12,
                        backgroundColor: '#EEF2FF',
                        borderRadius: 10,
                        paddingVertical: 10,
                        alignItems: 'center',
                      }}
                      onPress={() => handleSwitchWallet(item)}
                    >
                      <Text style={{ color: '#4F46E5', fontWeight: '700' }}>Switch To This Wallet</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {activeIndex >= 0 && (
          <Text style={{ marginTop: 14, color: '#0F172A' }}>Current active account: {activeIndex + 1}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletCreate;
