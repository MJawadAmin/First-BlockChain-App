import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

interface SeedPhraseImportModalProps {
  visible: boolean;
  onClose: () => void;
  onImport: (seedPhrase: string) => Promise<void>;
  isLoading?: boolean;
}

const { width, height } = Dimensions.get('window');

/**
 * SeedPhrase Import Modal - Import or create wallet from seed phrase
 */
export const SeedPhraseImportModal: React.FC<SeedPhraseImportModalProps> = ({
  visible,
  onClose,
  onImport,
  isLoading = false,
}) => {
  const [seedPhrase, setSeedPhrase] = useState('');
  const [activeTab, setActiveTab] = useState<'import' | 'generate'>('import');
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    setError(null);

    if (!seedPhrase.trim()) {
      setError('Please enter a seed phrase');
      return;
    }

    const words = seedPhrase.trim().toLowerCase().split(/\s+/);
    if (![12, 24].includes(words.length)) {
      setError('Seed phrase must be 12 or 24 words');
      return;
    }

    try {
      await onImport(seedPhrase.trim().toLowerCase());
      setSeedPhrase('');
      setError(null);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to import wallet');
    }
  };

  const handleGenerateAndImport = async () => {
    try {
      setError(null);
      // This would typically call a function to generate a new mnemonic
      // For now, we'll show an alert
      Alert.alert(
        'Generate New Seed',
        'Generate a new 12-word seed phrase for a new wallet?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Generate',
            onPress: async () => {
              // You would call a function to generate mnemonic here
              setError('Use the "Create Wallet" button to generate a new wallet');
            },
          },
        ]
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to generate wallet');
    }
  };

  const handleClose = () => {
    setSeedPhrase('');
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Import Wallet</Text>
            <Pressable onPress={handleClose} hitSlop={10}>
              <MaterialCommunityIcons name="close" size={24} color="#6366F1" />
            </Pressable>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, activeTab === 'import' && styles.tabActive]}
              onPress={() => {
                setActiveTab('import');
                setError(null);
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'import' && styles.tabTextActive,
                ]}
              >
                Import Seed
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tab, activeTab === 'generate' && styles.tabActive]}
              onPress={() => {
                setActiveTab('generate');
                setError(null);
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'generate' && styles.tabTextActive,
                ]}
              >
                Create New
              </Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {activeTab === 'import' ? (
              <View style={styles.content}>
                {/* Instructions */}
                <View style={styles.instructionBox}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={20}
                    color="#6366F1"
                  />
                  <Text style={styles.instructionText}>
                    Enter your 12 or 24-word seed phrase. Words should be separated
                    by spaces.
                  </Text>
                </View>

                {/* Seed Phrase Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Seed Phrase</Text>
                  <TextInput
                    style={[styles.input, error && styles.inputError]}
                    placeholder="Enter your 12 or 24-word seed phrase..."
                    placeholderTextColor="#CBD5E1"
                    value={seedPhrase}
                    onChangeText={setSeedPhrase}
                    multiline
                    editable={!isLoading}
                    numberOfLines={5}
                  />
                </View>

                {/* Error Message */}
                {error && (
                  <View style={styles.errorBox}>
                    <MaterialCommunityIcons
                      name="alert-circle"
                      size={18}
                      color="#EF4444"
                    />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                {/* Word Count Info */}
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>Word Count:</Text>
                  <Text style={styles.infoValue}>
                    {seedPhrase.trim().split(/\s+/).filter((w) => w).length}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.content}>
                {/* Generate Instructions */}
                <View style={styles.instructionBox}>
                  <MaterialCommunityIcons
                    name="lightbulb-outline"
                    size={20}
                    color="#6366F1"
                  />
                  <Text style={styles.instructionText}>
                    Create a new wallet with a randomly generated 12-word seed
                    phrase. Keep it safe!
                  </Text>
                </View>

                {/* Benefits */}
                <View style={styles.benefitsList}>
                  <BenefitItem
                    icon="check-circle"
                    title="Secure Generation"
                    description="Cryptographically secure random seed"
                  />
                  <BenefitItem
                    icon="shield-check"
                    title="BIP39 Standard"
                    description="Industry standard seed phrase format"
                  />
                  <BenefitItem
                    icon="bank"
                    title="Multi-Chain"
                    description="Works with Ethereum, Solana & Sei"
                  />
                </View>

                {/* Warning */}
                <View style={styles.warningBox}>
                  <MaterialCommunityIcons
                    name="alert-outline"
                    size={18}
                    color="#F59E0B"
                  />
                  <Text style={styles.warningText}>
                    Save your seed phrase somewhere secure. Never share it with
                    anyone.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.importButton,
                isLoading && styles.buttonDisabled,
              ]}
              onPress={
                activeTab === 'import' ? handleImport : handleGenerateAndImport
              }
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.importButtonText}>
                  {activeTab === 'import' ? 'Import Wallet' : 'Create Wallet'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface BenefitItemProps {
  icon: string;
  title: string;
  description: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ icon, title, description }) => (
  <View style={styles.benefitItem}>
    <MaterialCommunityIcons name={icon as any} size={24} color="#10B981" />
    <View style={styles.benefitContent}>
      <Text style={styles.benefitTitle}>{title}</Text>
      <Text style={styles.benefitDesc}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: height * 0.85,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#6366F1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  tabTextActive: {
    color: '#6366F1',
  },
  scrollContent: {
    flex: 1,
    marginBottom: 16,
  },
  content: {
    paddingVertical: 12,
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
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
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
  infoBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  benefitsList: {
    marginBottom: 20,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  benefitContent: {
    marginLeft: 12,
    flex: 1,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 12,
    color: '#64748B',
  },
  warningBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F1F5F9',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  importButton: {
    backgroundColor: '#6366F1',
  },
  importButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default SeedPhraseImportModal;
