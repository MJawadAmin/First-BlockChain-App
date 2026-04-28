import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './WalletReceive.styles';
import { useWalletReceive } from './useWalletReceive';

const { width } = Dimensions.get('window');
const QR_SIZE = width - 80;

export function WalletReceive() {
  const {
    selectedChain,
    setSelectedChain,
    address,
    copied,
    handleCopyAddress,
    handleShare,
    handleBack,
    getChainName,
  } = useWalletReceive();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#6366F1" />
        </Pressable>
        <Text style={styles.headerTitle}>Receive</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Chain Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select Blockchain</Text>
          <View style={styles.chainSelector}>
            {['ethereum', 'solana', 'sei'].map((chain) => (
              <Pressable
                key={chain}
                style={[
                  styles.chainTab,
                  selectedChain === chain && styles.chainTabActive,
                ]}
                onPress={() => setSelectedChain(chain)}
              >
                <Text
                  style={[
                    styles.chainTabText,
                    selectedChain === chain && styles.chainTabTextActive,
                  ]}
                >
                  {chain.charAt(0).toUpperCase() + chain.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* QR Code */}
        <View style={styles.qrSection}>
          <Text style={styles.qrLabel}>Scan to Receive</Text>
          <View style={styles.qrContainer}>
            {address && (
              <QRCode
                value={address}
                size={QR_SIZE}
                color="#0F172A"
                backgroundColor="#FFFFFF"
                logo={require('@/assets/images/partial-react-logo.png')}
              />
            )}
          </View>
        </View>

        {/* Address Display */}
        <View style={styles.addressSection}>
          <Text style={styles.addressLabel}>Address</Text>
          <View style={styles.addressBox}>
            <Text style={styles.addressText} selectable>
              {address}
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <Pressable
              style={styles.actionButton}
              onPress={handleCopyAddress}
            >
              <MaterialCommunityIcons
                name={copied ? 'check-circle' : 'content-copy'}
                size={20}
                color={copied ? '#10B981' : '#6366F1'}
              />
              <Text style={[
                styles.actionButtonText,
                copied && { color: '#10B981' }
              ]}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionButton}
              onPress={handleShare}
            >
              <MaterialCommunityIcons
                name="share-variant"
                size={20}
                color="#6366F1"
              />
              <Text style={styles.actionButtonText}>Share</Text>
            </Pressable>
          </View>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <MaterialCommunityIcons
            name="information-outline"
            size={20}
            color="#6366F1"
          />
          <Text style={styles.infoText}>
            Only send {selectedChain.toUpperCase()} tokens to this {getChainName()} address
          </Text>
        </View>

        {/* Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>Tips</Text>
          <View style={styles.tipItem}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Share your public address to receive cryptocurrency
            </Text>
          </View>
          <View style={styles.tipItem}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Never share your private key with anyone
            </Text>
          </View>
          <View style={styles.tipItem}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Always double-check addresses before sending
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletReceive;
