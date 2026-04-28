import { useRouter } from 'expo-router';

export function useWalletSwap() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return {
    handleBack,
  };
}

export default useWalletSwap;
