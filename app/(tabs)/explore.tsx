import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  const features = [
    { icon: 'ethereum', label: 'Ethereum', description: 'Send & receive ETH instantly' },
    { icon: 'database', label: 'Solana', description: 'Fast & low-cost transactions' },
    { icon: 'shield-check', label: 'Sei Network', description: 'Optimized for trading' },
    { icon: 'wallet-plus', label: 'Multi-Chain', description: 'Manage all wallets' },
    { icon: 'send', label: 'Send Funds', description: 'Transfer crypto securely' },
    { icon: 'qrcode-scan', label: 'QR Code', description: 'Scan to receive' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Wallet Features</Text>
          <Text style={styles.subtitle}>Multi-chain cryptocurrency management</Text>
        </View>

        <View style={styles.grid}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                  name={feature.icon as any}
                  size={32}
                  color="#6366F1"
                />
              </View>
              <Text style={styles.featureLabel}>{feature.label}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          ))}
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="lock" size={24} color="#10B981" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Secure</Text>
              <Text style={styles.infoText}>Your keys are never exposed</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="lightning-bolt" size={24} color="#F59E0B" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Fast</Text>
              <Text style={styles.infoText}>Instant transactions</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="earth" size={24} color="#8B5CF6" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Global</Text>
              <Text style={styles.infoText}>Access anytime, anywhere</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 32,
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#F0F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  infoSection: {
    gap: 12,
    marginTop: 16,
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  infoText: {
    fontSize: 12,
    color: '#6B7280',
  },
});
