/**
 * Configuration for Wallet System
 * 
 * RPC endpoints and network settings
 */

export const CONFIG = {
  // Ethereum
  ethereum: {
    rpc: process.env.ETHEREUM_RPC_URL || 'https://polygon-bor-rpc.publicnode.com',
    chainId: 137,
    name: 'Polygon',
    symbol: 'POL',
    decimals: 18,
  },

  // Solana
  solana: {
    rpc: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
    chainId: 0,
    name: 'Solana',
    symbol: 'SOL',
    decimals: 9,
  },

  // Sei
  sei: {
    rpc: process.env.SEI_RPC_URL || 'https://evm-rpc.sei-apis.com',
    chainId: 32905,
    name: 'Sei',
    symbol: 'SEI',
    decimals: 18,
  },

  // Network IDs
  networks: {
    ethereum: {
      mainnet: 1,
      sepolia: 11155111,
      goerli: 5,
    },
    solana: {
      mainnet: 101,
      testnet: 102,
      devnet: 103,
    },
    sei: {
      mainnet: 32905,
      testnet: 32906,
    },
  },

  // Transaction defaults
  transactions: {
    ethereum: {
      gasLimit: '21000',
      gasPriceGwei: '20',
    },
    solana: {
      lamportsPerSignature: 5000,
    },
    sei: {
      gasLimit: '21000',
      gasPriceGwei: '1',
    },
  },

  // Timeouts
  timeouts: {
    transaction: 60000, // 60 seconds
    balance: 10000,     // 10 seconds
    wallet: 5000,       // 5 seconds
  },
};

export default CONFIG;
