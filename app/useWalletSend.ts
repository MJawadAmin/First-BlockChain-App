import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

export function useWalletSend() {
  const router = useRouter();
  const [selectedChain, setSelectedChain] = useState('ethereum');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [gasPrice, setGasPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!recipient.trim() || !amount.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      Alert.alert('Success', 'Transaction sent successfully!');
      setRecipient('');
      setAmount('');
      setGasPrice('');
    } catch (error) {
      Alert.alert('Error', 'Failed to send transaction');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const handleBack = () => {
    router.back();
  };

  return {
    selectedChain,
    setSelectedChain,
    recipient,
    setRecipient,
    amount,
    setAmount,
    gasPrice,
    setGasPrice,
    isLoading,
    handleSend,
    handleCancel,
    handleBack,
  };
}

export default useWalletSend;
