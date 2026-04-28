import { useRouter } from 'expo-router';

export function useWalletMore() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return {
    handleBack,
  };
}

export default useWalletMore;
