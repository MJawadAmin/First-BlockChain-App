import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './WalletSettings.styles';
import { useWalletSettings } from './useWalletSettings';

const Colors = {
  primary: '#6366F1',
  secondary: '#10B981',
  danger: '#EF4444',
  border: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#64748B',
  surface: '#FFFFFF',
  surfaceLight: '#F1F5F9',
};

const SettingItem = ({ icon, label, value, onToggle }: { icon: string; label: string; value: boolean; onToggle: (value: boolean) => void }) => (
  <Pressable style={styles.settingItem}>
    <View style={styles.settingItemLeft}>
      <MaterialCommunityIcons
        name={icon as any}
        size={24}
        color={Colors.primary}
        style={styles.settingIcon}
      />
      <Text style={styles.settingLabel}>{label}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: Colors.border, true: Colors.primary }}
      thumbColor="#FFFFFF"
    />
  </Pressable>
);

export function WalletSettings() {
  const {
    biometrics,
    setBiometrics,
    notifications,
    setNotifications,
    handleBack,
    handleClearData,
  } = useWalletSettings();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>

          <SettingItem
            icon="fingerprint"
            label="Biometric Lock"
            value={biometrics}
            onToggle={setBiometrics}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <SettingItem
            icon="bell"
            label="Notifications"
            value={notifications}
            onToggle={setNotifications}
          />

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="earth"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <View>
                <Text style={styles.settingLabel}>Language</Text>
                <Text style={styles.settingDescription}>English</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.border}
            />
          </Pressable>
        </View>

        {/* Network Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Network</Text>

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="cloud-outline"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <View>
                <Text style={styles.settingLabel}>RPC Endpoints</Text>
                <Text style={styles.settingDescription}>Configure custom RPC</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.border}
            />
          </Pressable>

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="wifi-off"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <View>
                <Text style={styles.settingLabel}>Network Status</Text>
                <Text style={styles.settingDescription}>All networks connected</Text>
              </View>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>✓</Text>
            </View>
          </Pressable>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="information-outline"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <View>
                <Text style={styles.settingLabel}>Version</Text>
                <Text style={styles.settingDescription}>1.0.0</Text>
              </View>
            </View>
          </Pressable>

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="file-document-outline"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <Text style={styles.settingLabel}>Terms of Service</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.border}
            />
          </Pressable>

          <Pressable style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="shield-outline"
                size={24}
                color={Colors.primary}
                style={styles.settingIcon}
              />
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.border}
            />
          </Pressable>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Pressable style={[styles.settingItem, styles.dangerItem]} onPress={handleClearData}>
            <View style={styles.settingItemLeft}>
              <MaterialCommunityIcons
                name="delete-outline"
                size={24}
                color={Colors.danger}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: Colors.danger }]}>
                Clear All Data
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={Colors.danger}
            />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletSettings;
