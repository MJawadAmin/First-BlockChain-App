/**
 * Ethereum Transactions - Send ERC20 Token
 */

import { ethers } from 'ethers';
import { EthereumWallet, TransactionResponse } from '../../../types/wallet.types';

const DEFAULT_RPC = 'https://polygon-bor-rpc.publicnode.com';
const MIN_PRIORITY_FEE_GWEI = 25n;

const ERC20_ABI = ['function transfer(address to, uint256 amount) returns (bool)'];

const resolveEvmFees = async (provider: ethers.JsonRpcProvider, gasPrice?: string) => {
  const feeData = await provider.getFeeData();
  const requestedTip = gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : 0n;
  const minTip = ethers.parseUnits(MIN_PRIORITY_FEE_GWEI.toString(), 'gwei');
  const maxPriorityFeePerGas = requestedTip > minTip ? requestedTip : minTip;
  const baseMaxFee = feeData.maxFeePerGas ?? feeData.gasPrice ?? maxPriorityFeePerGas;
  const maxFeePerGas = baseMaxFee > maxPriorityFeePerGas * 2n ? baseMaxFee : maxPriorityFeePerGas * 2n;
  return { maxFeePerGas, maxPriorityFeePerGas };
};

export async function sendERC20Token(
  wallet: EthereumWallet,
  to: string,
  tokenAddress: string,
  amount: string,
  decimals: number = 18,
  gasPrice?: string,
  rpcUrl: string = DEFAULT_RPC
): Promise<TransactionResponse> {
  try {
    if (!ethers.isAddress(to) || !ethers.isAddress(tokenAddress)) {
      return { hash: '', success: false, status: 'failed', error: 'Invalid recipient or token address' };
    }
    const provider = new ethers.JsonRpcProvider(rpcUrl, { name: 'polygon', chainId: 137 }, { staticNetwork: true });
    const signer = new ethers.Wallet(wallet.privateKey, provider);
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
    const baseUnits = ethers.parseUnits(amount, decimals);
    const { maxFeePerGas, maxPriorityFeePerGas } = await resolveEvmFees(provider, gasPrice);
    const tx = await contract.transfer(to, baseUnits, { gasLimit: 120000n, maxFeePerGas, maxPriorityFeePerGas });
    const receipt = await tx.wait();
    return { hash: receipt?.hash || tx.hash, success: receipt?.status === 1, status: receipt?.status === 1 ? 'success' : 'failed' };
  } catch (error: any) {
    return { hash: '', success: false, status: 'failed', error: error?.message || 'Token transfer failed' };
  }
}

export default sendERC20Token;
