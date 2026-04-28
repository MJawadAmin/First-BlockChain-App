import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './WalletSwap.styles';
import { useWalletSwap } from './useWalletSwap';

export function WalletSwap() {
  const { 
    handleBack, 
    fromAmount, 
    toAmount, 
    fromToken, 
    toToken, 
    isLoading, 
    handleFromAmountChange, 
    handleSwapTokens, 
    handleSwap 
  } = useWalletSwap();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#6366F1" />
        </Pressable>
        <Text style={styles.headerTitle}>Swap</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.swapCard}>
          <View style={styles.inputSection}>
            <Text style={styles.label}>Sell</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={fromAmount}
                onChangeText={handleFromAmountChange}
                editable={!isLoading}
              />
              <Pressable style={styles.tokenSelector}>
                <MaterialCommunityIcons 
                  name={fromToken.symbol === 'ETH' ? 'ethereum' : 'flash'} 
                  size={20} 
                  color={fromToken.symbol === 'ETH' ? '#627EEA' : '#14F195'} 
                />
                <Text style={styles.tokenText}>{fromToken.symbol}</Text>
                <MaterialCommunityIcons name="chevron-down" size={16} color="#64748B" />
              </Pressable>
            </View>
          </View>

          <View style={styles.dividerContainer}>
            <Pressable style={styles.dividerCircle} onPress={handleSwapTokens}>
              <MaterialCommunityIcons name="swap-vertical" size={20} color="#6366F1" />
            </Pressable>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>Buy</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { opacity: 0.8 }]}
                placeholder="0.00"
                value={toAmount}
                editable={false}
              />
              <Pressable style={styles.tokenSelector}>
                <MaterialCommunityIcons 
                  name={toToken.symbol === 'ETH' ? 'ethereum' : 'flash'} 
                  size={20} 
                  color={toToken.symbol === 'ETH' ? '#627EEA' : '#14F195'} 
                />
                <Text style={styles.tokenText}>{toToken.symbol}</Text>
                <MaterialCommunityIcons name="chevron-down" size={16} color="#64748B" />
              </Pressable>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Exchange Rate</Text>
            <Text style={styles.infoValue}>1 {fromToken.symbol} ≈ {fromToken.symbol === 'ETH' ? '16.6 SOL' : '0.06 ETH'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Network Fee</Text>
            <Text style={styles.infoValue}>$1.50</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Slippage Tolerance</Text>
            <Text style={styles.infoValue}>0.5%</Text>
          </View>
        </View>

        <Pressable 
          style={[styles.swapButton, (isLoading || !fromAmount) && styles.swapButtonDisabled]}
          onPress={handleSwap}
          disabled={isLoading || !fromAmount}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <MaterialCommunityIcons name="swap-horizontal" size={24} color="white" />
              <Text style={styles.swapButtonText}>Swap</Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletSwap;
