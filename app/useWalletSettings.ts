import { useRouter } from 'expo-router';
import { useState } from 'react';

export function useWalletSettings() {
  const router = useRouter();
  const [biometrics, setBiometrics] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const handleBack = () => {
    router.back();
  };

  return {
    biometrics,
    setBiometrics,
    notifications,
    setNotifications,
    darkMode,
    setDarkMode,
    handleBack,
  };
}

export default useWalletSettings;
