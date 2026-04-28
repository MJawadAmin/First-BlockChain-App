import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { ChainType } from '../../types/wallet.types';

interface BalanceBarProps {
  balance: string;
  chain: ChainType;
  symbol: string;
  isLoading?: boolean;
  refreshing?: boolean;
}

const { width } = Dimensions.get('window');
const BAR_WIDTH = width - 48;

const chainConfig = {
  [ChainType.ETHEREUM]: { color: '#627EEA', icon: 'ethereum' },
  [ChainType.SOLANA]: { color: '#14F195', icon: 'lightning-bolt' },
  [ChainType.SEI]: { color: '#FF6B35', icon: 'swap-horizontal' },
};

const formatBalanceValue = (raw: string, maxFractionDigits: number = 12): string => {
  const value = Number(raw || '0');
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

/**
 * BalanceBar Component - Real-time balance visualization
 */
export const BalanceBar: React.FC<BalanceBarProps> = ({
  balance,
  chain,
  symbol,
  isLoading = false,
  refreshing = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (refreshing) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [balance, scaleAnim, refreshing]);

  const balanceNum = parseFloat(balance || '0');
  const formattedBalance = formatBalanceValue(balance || '0');
  const config = chainConfig[chain];

  // Animated bar width based on balance
  const maxBalance = 10; // Show full bar at 10 units
  const barProgress = Math.min(balanceNum / maxBalance, 1);
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: barProgress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [barProgress, animatedWidth]);

  const animatedBarWidth = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.chainInfo}>
          <View style={[styles.iconContainer, { backgroundColor: `${config.color}20` }]}>
            <MaterialCommunityIcons name={config.icon as any} size={20} color={config.color} />
          </View>
          <View>
            <Text style={styles.chainName}>{chain.toUpperCase()}</Text>
            <Text style={styles.balanceAmount}>
              {isLoading ? '...' : `${formattedBalance} ${symbol}`}
            </Text>
          </View>
        </View>
        <View style={styles.valueContainer}>
          <Text style={styles.usdValue}>
            {isLoading ? '...' : `${formattedBalance} ${symbol}`}
          </Text>
          {refreshing && (
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: animatedWidth.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              }}
            >
              <MaterialCommunityIcons name="refresh" size={16} color={config.color} />
            </Animated.View>
          )}
        </View>
      </View>

      {/* Balance Bar */}
      <View style={styles.barContainer}>
        <Animated.View
          style={[
            styles.barFill,
            {
              width: animatedBarWidth,
              backgroundColor: config.color,
            },
          ]}
        />
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Balance</Text>
          <Text style={styles.statValue}>{formattedBalance} {symbol}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Network</Text>
          <Text style={styles.statValue}>{chain.toUpperCase()}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Status</Text>
          <Text style={styles.statValue}>Active</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 24,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chainName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 12,
    color: '#64748B',
  },
  valueContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  usdValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  barContainer: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 4,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
});

export default BalanceBar;
