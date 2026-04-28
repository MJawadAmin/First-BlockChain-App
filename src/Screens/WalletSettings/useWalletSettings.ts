import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { walletStore } from '../../store/wallet.store';
import { toastSuccess } from '../../utils/toast.utils';

export function useWalletSettings() {
  const router = useRouter();
  const [biometrics, setBiometrics] = useState(true);
  const [notifications, setNotifications] = useState(true);

  const handleBack = () => {
    router.back();
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all wallets and transaction history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Everything', 
          style: 'destructive',
          onPress: () => {
            walletStore.reset();
            toastSuccess('All data has been cleared.');
            router.replace('/' as any);
          }
        },
      ]
    );
  };

  return {
    biometrics,
    setBiometrics,
    notifications,
    setNotifications,
    handleBack,
    handleClearData,
  };
}
