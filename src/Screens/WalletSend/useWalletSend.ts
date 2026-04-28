import { PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { ethers } from 'ethers';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import CONFIG from '../../config';
import WalletService from '../../services/wallet.service';
import { walletStore } from '../../store/wallet.store';
import { ChainType } from '../../types/wallet.types';
import { toastError, toastInfo, toastSuccess, toastWarning } from '../../utils/toast.utils';

export function useWalletSend() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const walletService = useMemo(() => new WalletService(), []);
  const [selectedChain, setSelectedChain] = useState('ethereum');
  const [transferType, setTransferType] = useState<'native' | 'token'>('native');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [tokenAddress, setTokenAddress] = useState('');
  const [tokenDecimals, setTokenDecimals] = useState('18');
  const [gasPrice, setGasPrice] = useState('20');
  const [isLoading, setIsLoading] = useState(false);
  const [wallet, setWallet] = useState<any>(walletStore.getState().wallet);
  const [estimatedFee, setEstimatedFee] = useState('~0.000000 SOL');
  const [txStatus, setTxStatus] = useState<'pending' | 'success' | 'failed' | null>(null);

  useEffect(() => {
    const unsubscribe = walletStore.subscribe((state) => {
      setWallet(state.wallet);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!params.walletData) return;

    try {
      const parsed = JSON.parse(params.walletData as string);
      if (parsed?.solana?.secretKey && !walletStore.getState().wallet) {
        if (Array.isArray(parsed.solana.secretKey)) {
          parsed.solana.secretKey = Uint8Array.from(parsed.solana.secretKey);
        } else if (typeof parsed.solana.secretKey === 'object') {
          parsed.solana.secretKey = Uint8Array.from(Object.values(parsed.solana.secretKey));
        }
        setWallet(parsed);
      }
    } catch (e) {
      console.error('Failed to parse walletData:', e);
    }
  }, [params.walletData]);

  useEffect(() => {
    setTransferType('native');
    setTokenAddress('');
    setTokenDecimals(selectedChain === 'solana' ? '9' : '18');
  }, [selectedChain]);

  useEffect(() => {
    let isMounted = true;

    const estimateFee = async () => {
      if (
        selectedChain !== 'solana' ||
        !wallet?.solana?.address ||
        !recipient.trim() ||
        !amount.trim()
      ) {
        if (isMounted) setEstimatedFee('~0.000000 SOL');
        return;
      }

      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        if (isMounted) setEstimatedFee('~0.000000 SOL');
        return;
      }

      try {
        // Validate address before fee calculation
        new PublicKey(recipient.trim());

        const solanaService = walletService.getSolanaService();
        const lamports = Math.floor(parsedAmount * 1_000_000_000);
        const tx = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: new PublicKey(wallet.solana.address),
            toPubkey: new PublicKey(recipient.trim()),
            lamports,
          })
        );
        tx.feePayer = new PublicKey(wallet.solana.address);

        const feeLamports = await solanaService.calculateTransactionFee(tx);
        const feeSOL = (feeLamports / 1_000_000_000).toFixed(9);
        if (isMounted) setEstimatedFee(`~${feeSOL} SOL`);
      } catch {
        if (isMounted) setEstimatedFee('~0.000000 SOL');
      }
    };

    void estimateFee();

    return () => {
      isMounted = false;
    };
  }, [selectedChain, wallet, recipient, amount, walletService]);

  const handleSend = async () => {
    if (!wallet) {
      toastError('Wallet not found');
      return;
    }

    if (!recipient.trim() || !amount.trim()) {
      toastWarning('Please fill in all required fields');
      return;
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toastWarning('Please enter a valid amount');
      return;
    }

    if (transferType === 'token' && !tokenAddress.trim()) {
      toastWarning('Please enter token contract or mint address');
      return;
    }

    try {
      if (selectedChain === 'solana') {
        new PublicKey(recipient.trim());
        if (transferType === 'token') {
          new PublicKey(tokenAddress.trim());
        }
      } else {
        if (!ethers.isAddress(recipient.trim())) {
          throw new Error('Invalid recipient address');
        }
        if (transferType === 'token' && !ethers.isAddress(tokenAddress.trim())) {
          throw new Error('Invalid token contract address');
        }
      }
    } catch {
      toastError('Invalid recipient or token address');
      return;
    }

    if (selectedChain !== 'solana' && wallet?.ethereum?.address && recipient.trim().toLowerCase() === wallet.ethereum.address.toLowerCase()) {
      console.log('[WalletSend] Native EVM self-transfer requested:', {
        chain: selectedChain,
        transferType,
        address: wallet.ethereum.address,
      });
    }

    setIsLoading(true);
    setTxStatus('pending');
    try {
      let response;
      let chain = ChainType.ETHEREUM;
      let symbol = CONFIG.ethereum.symbol;

      if (selectedChain === 'solana') {
        const solanaService = walletService.getSolanaService();
        chain = ChainType.SOLANA;
        symbol = transferType === 'token' ? 'SPL' : 'SOL';

        if (transferType === 'token') {
          const decimals = Number.parseInt(tokenDecimals, 10);
          response = await solanaService.sendSPLToken(
            wallet.solana,
            recipient.trim(),
            tokenAddress.trim(),
            parsedAmount,
            Number.isFinite(decimals) ? decimals : undefined
          );
        } else {
          const lamports = Math.floor(parsedAmount * 1_000_000_000);
          response = await solanaService.sendSOL(wallet.solana, recipient.trim(), lamports);
        }
      } else if (selectedChain === 'sei') {
        const seiService = walletService.getSeiService();
        chain = ChainType.SEI;
        symbol = transferType === 'token' ? 'SEI-TOKEN' : 'SEI';

        if (transferType === 'token') {
          const decimals = Number.parseInt(tokenDecimals, 10);
          response = await seiService.sendERC20Token(
            wallet.sei,
            recipient.trim(),
            tokenAddress.trim(),
            amount,
            Number.isFinite(decimals) ? decimals : 18,
            gasPrice.trim() || undefined
          );
        } else {
          response = await seiService.sendTransaction(wallet.sei, {
            to: recipient.trim(),
            value: amount,
            gasPrice: gasPrice.trim() || undefined,
          });
        }
      } else {
        const ethereumService = walletService.getEthereumService();
        chain = ChainType.ETHEREUM;
        symbol = transferType === 'token' ? `${CONFIG.ethereum.symbol}-TOKEN` : CONFIG.ethereum.symbol;

        if (transferType === 'token') {
          const decimals = Number.parseInt(tokenDecimals, 10);
          response = await ethereumService.sendERC20Token(
            wallet.ethereum,
            recipient.trim(),
            tokenAddress.trim(),
            amount,
            Number.isFinite(decimals) ? decimals : 18,
            gasPrice.trim() || undefined
          );
        } else {
          response = await ethereumService.sendTransaction(wallet.ethereum, {
            to: recipient.trim(),
            value: amount,
            gasPrice: gasPrice.trim() || undefined,
          });
        }
      }

      if (!response.success) {
        setTxStatus('failed');
        throw new Error(response.error || 'Failed to send transaction');
      }

      setTxStatus('success');

      // Add to global transaction history
      walletStore.addTransaction({
        id: Math.random().toString(36).substr(2, 9),
        type: 'send',
        chain,
        amount: amount,
        symbol,
        address: recipient.trim(),
        date: new Date().toLocaleTimeString(),
        status: response.status || 'success',
        hash: response.hash,
      });

      const signature = response.hash || '';
      const explorer = response.explorerUrl || signature;

      toastSuccess(
        `Sent ${amount} ${symbol}. Tx: ${signature ? `${signature.slice(0, 10)}...` : 'success'}`,
        'Success'
      );
      if (explorer) {
        toastInfo(explorer, 'Explorer');
      }

      setRecipient('');
      setAmount('');
      setTokenAddress('');
      router.back();
    } catch (error: any) {
      setTxStatus('failed');
      console.error('[WalletSend] Transaction failed:', {
        selectedChain,
        transferType,
        recipient: recipient.trim(),
        amount,
        tokenAddress: tokenAddress.trim() || null,
        tokenDecimals,
        gasPrice,
        error: error?.message || error,
      });
      toastError(error?.message || 'Failed to send transaction');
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
    transferType,
    setTransferType,
    tokenAddress,
    setTokenAddress,
    tokenDecimals,
    setTokenDecimals,
    gasPrice,
    setGasPrice,
    estimatedFee,
    txStatus,
    isLoading,
    handleSend,
    handleCancel,
    handleBack,
  };
}
