import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CONFIG from '../../config';
import { styles } from './WalletSend.styles';
import { useWalletSend } from './useWalletSend';

export function WalletSend() {
  const {
    selectedChain,
    setSelectedChain,
    recipient,
    setRecipient,
    amount,
    setAmount,
    transferType,
    setTransferType,
    tokenAddress,
    setTokenAddress,
    tokenDecimals,
    setTokenDecimals,
    gasPrice,
    setGasPrice,
    estimatedFee,
    txStatus,
    isLoading,
    handleSend,
    handleCancel,
    handleBack,
  } = useWalletSend();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#6366F1" />
          </Pressable>
          <Text style={styles.headerTitle}>Send</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Chain Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Select Blockchain</Text>
            <View style={styles.chainSelector}>
              {[
                { key: 'ethereum', label: 'Polygon' },
                { key: 'solana', label: 'Solana' },
                { key: 'sei', label: 'Sei' },
              ].map((chain) => (
                <Pressable
                  key={chain.key}
                  style={[
                    styles.chainTab,
                    selectedChain === chain.key && styles.chainTabActive,
                  ]}
                  onPress={() => setSelectedChain(chain.key)}
                >
                  <Text style={[
                    styles.chainTabText,
                    selectedChain === chain.key && styles.chainTabTextActive,
                  ]}>
                    {chain.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recipient Input */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Recipient Address</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons
                name="wallet-outline"
                size={20}
                color="#CBD5E1"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={
                  selectedChain === 'solana'
                    ? 'Solana address (base58)...'
                    : selectedChain === 'sei'
                      ? 'Sei EVM address (0x...)...'
                      : 'Polygon EVM address (0x...)...'
                }
                placeholderTextColor="#475569"
                value={recipient}
                onChangeText={setRecipient}
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Transfer Type */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Transfer Type</Text>
            <View style={styles.chainSelector}>
              {[
                { key: 'native', label: 'Native' },
                { key: 'token', label: 'Token' },
              ].map((item) => (
                <Pressable
                  key={item.key}
                  style={[
                    styles.chainTab,
                    transferType === item.key && styles.chainTabActive,
                  ]}
                  onPress={() => setTransferType(item.key as 'native' | 'token')}
                >
                  <Text
                    style={[
                      styles.chainTabText,
                      transferType === item.key && styles.chainTabTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {transferType === 'token' && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>
                  {selectedChain === 'solana' ? 'Token Mint Address' : 'Token Contract Address'}
                </Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons
                    name="identifier"
                    size={20}
                    color="#CBD5E1"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder={
                      selectedChain === 'solana'
                        ? 'Mint address (base58)...'
                        : 'Token contract (0x...)...'
                    }
                    placeholderTextColor="#475569"
                    value={tokenAddress}
                    onChangeText={setTokenAddress}
                    editable={!isLoading}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Token Decimals</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons
                    name="counter"
                    size={20}
                    color="#CBD5E1"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder={selectedChain === 'solana' ? '9' : '18'}
                    placeholderTextColor="#475569"
                    value={tokenDecimals}
                    onChangeText={setTokenDecimals}
                    keyboardType="number-pad"
                    editable={!isLoading}
                  />
                </View>
              </View>
            </>
          )}

          {/* Amount Input */}
          <View style={styles.section}>
            <View style={styles.amountHeader}>
              <Text style={styles.sectionLabel}>Amount</Text>
              {selectedChain === 'ethereum' && (
                <Text style={styles.maxText}>Max: 0.00</Text>
              )}
            </View>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons
                name="currency-usd"
                size={20}
                color="#CBD5E1"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={`0.0 ${transferType === 'token' ? 'TOKEN' : selectedChain === 'solana' ? 'SOL' : selectedChain === 'sei' ? 'SEI' : CONFIG.ethereum.symbol}`}
                placeholderTextColor="#475569"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Gas Price (EVM chains only) */}
          {selectedChain !== 'solana' && (
            <View style={styles.section}>
              <View style={styles.amountHeader}>
                <Text style={styles.sectionLabel}>Gas Price (Gwei)</Text>
                <Text style={styles.estimatedText}>Est. dynamic</Text>
              </View>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons
                  name="fire"
                  size={20}
                  color="#EF4444"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="20"
                  placeholderTextColor="#475569"
                  value={gasPrice}
                  onChangeText={setGasPrice}
                  keyboardType="decimal-pad"
                  editable={!isLoading}
                />
              </View>
            </View>
          )}

          {/* Transaction Summary */}
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount</Text>
              <Text style={styles.summaryValue}>{amount || '0.00'}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Network Fee</Text>
              <Text style={styles.summaryValue}>
                {selectedChain === 'solana' ? estimatedFee : '~dynamic gas'}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, styles.summaryBold]}>Total</Text>
              <Text style={[styles.summaryValue, styles.summaryBold]}>~{amount || '0.00'}</Text>
            </View>
          </View>

          {/* Send Button */}
          <Pressable
            style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={isLoading}
          >
            <MaterialCommunityIcons name="send" size={24} color="#fff" />
            <Text style={styles.sendButtonText}>
              {isLoading ? `Sending (${txStatus || 'pending'})...` : 'Send'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            onPress={handleCancel}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default WalletSend;
