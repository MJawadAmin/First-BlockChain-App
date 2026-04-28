/**
 * Ethereum Balance - Get Balance
 */

import { ethers } from 'ethers';

const DEFAULT_RPC = 'https://polygon-bor-rpc.publicnode.com';

export async function getBalance(address: string, rpcUrl: string = DEFAULT_RPC): Promise<string> {
  try {
    if (!ethers.isAddress(address)) {
      return '0.00';
    }
    const provider = new ethers.JsonRpcProvider(rpcUrl, { name: 'polygon', chainId: 137 }, { staticNetwork: true });
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error: any) {
    console.error('[ETH Balance] getBalance failed:', error?.message);
    return '0.00';
  }
}

export default getBalance;
