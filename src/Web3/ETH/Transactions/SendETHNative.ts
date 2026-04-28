/**
 * Ethereum Transactions - Send Native ETH
 */

import { ethers } from 'ethers';
import { EthereumWallet, TransactionResponse } from '../../../types/wallet.types';

const DEFAULT_RPC = 'https://polygon-bor-rpc.publicnode.com';
const NATIVE_TRANSFER_GAS_LIMIT = 21000n;
const MIN_PRIORITY_FEE_GWEI = 25n;

const resolveEvmFees = async (provider: ethers.JsonRpcProvider, gasPrice?: string) => {
  const feeData = await provider.getFeeData();
  const requestedTip = gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : 0n;
  const minTip = ethers.parseUnits(MIN_PRIORITY_FEE_GWEI.toString(), 'gwei');
  const maxPriorityFeePerGas = requestedTip > minTip ? requestedTip : minTip;
  const baseMaxFee = feeData.maxFeePerGas ?? feeData.gasPrice ?? maxPriorityFeePerGas;
  const maxFeePerGas = baseMaxFee > maxPriorityFeePerGas * 2n ? baseMaxFee : maxPriorityFeePerGas * 2n;
  return { maxFeePerGas, maxPriorityFeePerGas };
};

export async function sendTransaction(
  wallet: EthereumWallet,
  to: string,
  value: string,
  gasPrice?: string,
  rpcUrl: string = DEFAULT_RPC
): Promise<TransactionResponse> {
  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl, { name: 'polygon', chainId: 137 }, { staticNetwork: true });
    const ethersWallet = new ethers.Wallet(wallet.privateKey, provider);
    const parsedValue = ethers.parseEther(value);
    const gasLimit = NATIVE_TRANSFER_GAS_LIMIT;
    const { maxFeePerGas, maxPriorityFeePerGas } = await resolveEvmFees(provider, gasPrice);
    const requiredBalance = parsedValue + gasLimit * maxFeePerGas;
    const currentBalance = await provider.getBalance(ethersWallet.address);
    if (currentBalance < requiredBalance) {
      return { hash: '', success: false, status: 'failed', error: 'Insufficient funds for amount and gas' };
    }
    const tx = await ethersWallet.sendTransaction({
      to,
      value: parsedValue,
      gasLimit,
      maxFeePerGas,
      maxPriorityFeePerGas,
    });
    const receipt = await tx.wait();
    return { hash: receipt?.hash || tx.hash, success: receipt?.status === 1 };
  } catch (error: any) {
    return { hash: '', success: false, error: error?.message || 'Transaction failed' };
  }
}

export default sendTransaction;
