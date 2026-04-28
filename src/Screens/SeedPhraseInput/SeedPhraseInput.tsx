import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWallet } from '../../hooks/useWallet';
import { ChainType } from '../../types/wallet.types';
import { toastError, toastSuccess, toastWarning } from '../../utils/toast.utils';

export function SeedPhraseInput() {
  const router = useRouter();
  const { chain, mode } = useLocalSearchParams<{ chain: string; mode?: string }>();
  const { createWalletFromSeed, wallet } = useWallet();

  const [words, setWords] = useState<string[]>(Array(12).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const submitLockRef = useRef(false);

  const isCreateMode = mode === 'create';

  const chainConfig = {
    [ChainType.ETHEREUM]: { name: 'Ethereum', icon: 'ethereum', color: '#627EEA' },
    [ChainType.SOLANA]: { name: 'Solana', icon: 'lightning-bolt', color: '#14F195' },
    [ChainType.SEI]: { name: 'Sei', icon: 'hexagon', color: '#FF6B35' },
  };

  const selectedChain = (chain && Object.prototype.hasOwnProperty.call(chainConfig, chain)
    ? chain
    : ChainType.ETHEREUM) as ChainType;

  const config = chainConfig[selectedChain];
  const pageTitle = isCreateMode ? `Create ${config.name} Wallet` : `Import ${config.name} Wallet`;

  const fillWordsFromText = (startIndex: number, text: string) => {
    const tokens = text
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter((w: string) => w.length > 0);

    if (tokens.length === 0) {
      const nextWords = [...words];
      nextWords[startIndex] = '';
      setWords(nextWords);
      return;
    }

    const nextWords = [...words];
    let writeIndex = startIndex;

    tokens.forEach((token) => {
      if (writeIndex < nextWords.length) {
        nextWords[writeIndex] = token;
        writeIndex += 1;
      }
    });

    setWords(nextWords);

    const nextFocusIndex = Math.min(writeIndex, nextWords.length - 1);
    if (writeIndex < nextWords.length) {
      inputRefs.current[writeIndex]?.focus();
    } else {
      inputRefs.current[nextFocusIndex]?.blur();
    }
  };

  const handleWordChange = (index: number, value: string) => {
    if (/\s/.test(value)) {
      fillWordsFromText(index, value);
      return;
    }

    const nextWords = [...words];
    nextWords[index] = value.toLowerCase();
    setWords(nextWords);
  };

  const handlePaste = async () => {
    try {
      const pastedText = await Clipboard.getStringAsync();
      if (!pastedText) {
        toastWarning('No text in clipboard');
        return;
      }

      const pastedWords = pastedText
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .filter((w: string) => w.length > 0);

      if (pastedWords.length === 0) {
        toastWarning('Clipboard does not contain a seed phrase');
        return;
      }

      fillWordsFromText(0, pastedWords.join(' '));
      setError(null);
    } catch (err) {
      console.error('Paste error:', err);
      toastError('Unable to read clipboard');
    }
  };

  const handleCreateWallet = async () => {
    if (submitLockRef.current || isLoading) {
      return;
    }

    setError(null);

    const seedPhrase = words.join(' ').trim();

    if (!seedPhrase) {
      setError('Please enter all 12 words');
      return;
    }

    if (words.some((w) => !w)) {
      setError('Please fill in all 12 word fields');
      return;
    }

    setIsLoading(true);
    submitLockRef.current = true;

    try {
      await createWalletFromSeed(selectedChain, seedPhrase);

      toastSuccess(
        isCreateMode
          ? `${config.name} wallet created successfully!`
          : `${config.name} wallet imported successfully!`
      );

      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to create/import wallet');
      toastError(err?.message || 'Failed to create/import wallet');
    } finally {
      submitLockRef.current = false;
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setWords(Array(12).fill(''));
    setError(null);
    inputRefs.current[0]?.focus();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={config.color} />
          </Pressable>
          <View style={styles.headerContent}>
            <View style={[styles.chainIcon, { backgroundColor: `${config.color}20` }]}>
              <MaterialCommunityIcons name={config.icon as any} size={24} color={config.color} />
            </View>
            <Text style={styles.headerTitle}>{pageTitle}</Text>
          </View>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Instructions */}
          <View style={styles.instructionBox}>
            <MaterialCommunityIcons name="information-outline" size={20} color="#6366F1" />
            <Text style={styles.instructionText}>
              {isCreateMode 
                ? `Enter a 12-word seed phrase to create your ${config.name} multi-chain wallet. This will generate wallets for Ethereum, Solana, and Sei.`
                : `Enter your 12-word seed phrase for ${config.name}. Each word must be separated in its own field.`}
            </Text>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <Pressable
              style={[styles.actionButton, styles.pasteButton]}
              onPress={handlePaste}
              disabled={isLoading}
            >
              <MaterialCommunityIcons name="clipboard-multiple" size={18} color="#6366F1" />
              <Text style={styles.actionButtonText}>Paste All</Text>
            </Pressable>
            <Pressable
              style={[styles.actionButton, styles.clearButton]}
              onPress={handleClear}
              disabled={isLoading}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={18} color="#EF4444" />
              <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>Clear</Text>
            </Pressable>
          </View>

          {/* Word Grid */}
          <View style={styles.wordGrid}>
            {words.map((word, index) => (
              <View key={index} style={styles.wordInputContainer}>
                <Text style={styles.wordIndex}>{index + 1}</Text>
                <TextInput
                  ref={(ref: TextInput | null) => {
                    inputRefs.current[index] = ref;
                  }}
                  style={styles.wordInput}
                  placeholder={`Word ${index + 1}`}
                  placeholderTextColor="#CBD5E1"
                  value={word}
                  onChangeText={(value) => handleWordChange(index, value)}
                  editable={!isLoading}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType={index < 11 ? 'next' : 'done'}
                  onSubmitEditing={() => {
                    if (index < 11) {
                      inputRefs.current[index + 1]?.focus();
                    }
                  }}
                />
              </View>
            ))}
          </View>

          {/* Word Count */}
          <View style={styles.wordCountContainer}>
            <Text style={styles.wordCountLabel}>Words entered:</Text>
            <Text style={styles.wordCountValue}>
              {words.filter((w: string) => w).length}/12
            </Text>
          </View>

          {/* Error Message */}
          {error && (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="alert-circle" size={18} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Security Notice */}
          <View style={styles.securityBox}>
            <MaterialCommunityIcons name="shield-lock-outline" size={20} color="#10B981" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.securityTitle}>Keep Your Seed Safe</Text>
              <Text style={styles.securityText}>
                Never share your seed phrase. Anyone with it can access your funds.
              </Text>
            </View>
          </View>

          {/* Create Button */}
          <Pressable
            style={[
              styles.createButton,
              (isLoading || words.some((w) => !w)) && styles.createButtonDisabled,
            ]}
            onPress={handleCreateWallet}
            disabled={isLoading || words.some((w) => !w)}
          >
            {isLoading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.createButtonText}>
                  {isCreateMode ? 'Creating Wallet...' : 'Importing Wallet...'}
                </Text>
              </View>
            ) : (
              <>
                <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
                <Text style={styles.createButtonText}>
                  {isCreateMode ? `Create ${config?.name ?? 'Wallet'}` : `Import ${config?.name ?? 'Wallet'}`}
                </Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 16,
  },
  chainIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  instructionBox: {
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 13,
    color: '#4F46E5',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  pasteButton: {
    backgroundColor: '#EEF2FF',
  },
  clearButton: {
    backgroundColor: '#FEF2F2',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
  },
  wordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  wordInputContainer: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wordIndex: {
    width: 30,
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
  },
  wordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  wordCountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    marginBottom: 20,
  },
  wordCountLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  wordCountValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  errorText: {
    fontSize: 13,
    color: '#EF4444',
    marginLeft: 12,
    flex: 1,
  },
  securityBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 4,
  },
  securityText: {
    fontSize: 12,
    color: '#059669',
    lineHeight: 18,
  },
  createButton: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default SeedPhraseInput;
