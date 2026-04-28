import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './WalletMore.styles';
import { useWalletMore } from './useWalletMore';

const Colors = {
  primary: '#6366F1',
  border: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#64748B',
};

export function WalletMore() {
  const { handleBack } = useWalletMore();

  const menuItems = [
    { icon: 'history', label: 'Transaction History', description: 'View all your transactions' },
    { icon: 'chart-line', label: 'Portfolio Analytics', description: 'Track your holdings' },
    { icon: 'file-document-outline', label: 'Export Data', description: 'Download your wallet data' },
    { icon: 'shield-check-outline', label: 'Security Status', description: 'Check security alerts' },
    { icon: 'help-circle-outline', label: 'Help & Support', description: 'Get help or contact support' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>More</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {menuItems.map((item, index) => (
          <Pressable key={index} style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIconBox}>
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={24}
                  color={Colors.primary}
                />
              </View>
              <View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.border}
            />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletMore;
