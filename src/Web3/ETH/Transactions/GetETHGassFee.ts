/**
 * Ethereum Transactions - Get Gas Fee
 */

import { ethers } from 'ethers';

const DEFAULT_RPC = 'https://polygon-bor-rpc.publicnode.com';
const MIN_PRIORITY_FEE_GWEI = 25n;

export async function resolveEvmFees(gasPrice?: string, rpcUrl: string = DEFAULT_RPC) {
  const provider = new ethers.JsonRpcProvider(rpcUrl, { name: 'polygon', chainId: 137 }, { staticNetwork: true });
  const feeData = await provider.getFeeData();
  const requestedTip = gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : 0n;
  const minTip = ethers.parseUnits(MIN_PRIORITY_FEE_GWEI.toString(), 'gwei');
  const maxPriorityFeePerGas = requestedTip > minTip ? requestedTip : minTip;
  const baseMaxFee = feeData.maxFeePerGas ?? feeData.gasPrice ?? maxPriorityFeePerGas;
  const maxFeePerGas = baseMaxFee > maxPriorityFeePerGas * 2n ? baseMaxFee : maxPriorityFeePerGas * 2n;
  return { maxFeePerGas, maxPriorityFeePerGas };
}

export default resolveEvmFees;
