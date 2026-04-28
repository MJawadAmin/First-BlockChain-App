# Multi-Chain Wallet System

> Production-ready TypeScript multi-chain wallet engine supporting Ethereum, Sei, and Solana with strict modular architecture.

## 🎯 Features

- ✅ **Multi-Chain Support**: Ethereum, Sei (EVM-compatible), and Solana
- ✅ **Wallet Generation**: Create wallets for any supported blockchain
- ✅ **Transaction Layer**: Send transactions across all chains
- ✅ **React Hooks**: `useWallet`, `useEthereum`, `useSolana`, `useSei`
- ✅ **UI Components**: Pre-built, production-ready components
- ✅ **Type Safety**: Full TypeScript support with strict typing
- ✅ **Modular Architecture**: Fully scalable, enterprise-grade structure
- ✅ **Store Management**: Integrated state management with wallet store

## 📦 Installation

```bash
npm install ethers @solana/web3.js bip39 hdkey
# or
yarn add ethers @solana/web3.js bip39 hdkey
```

## 🚀 Quick Start

### Basic Usage

```typescript
import { createMultiChainWallet } from '@wallet-system';

// Create a complete multi-chain wallet
const wallet = await createMultiChainWallet();

console.log('Ethereum:', wallet.ethereum.address);
console.log('Sei:      ', wallet.sei.address);
console.log('Solana:   ', wallet.solana.address);
```

### Using React Hooks

```tsx
import { useWallet } from '@wallet-system';

function MyComponent() {
  const { wallet, isLoading, error, createWallet } = useWallet();

  return (
    <div>
      <button onClick={createWallet} disabled={isLoading}>
        Create Wallet
      </button>
      
      {wallet && (
        <div>
          <p>Ethereum: {wallet.ethereum.address}</p>
          <p>Solana: {wallet.solana.address}</p>
        </div>
      )}
      
      {error && <p>Error: {error}</p>}
    </div>
  );
}
```

### Using Pre-built Components

```tsx
import { WalletManager, SendTransaction } from '@wallet-system';

function App() {
  return (
    <div>
      <WalletManager />
      {/* SendTransaction component appears after wallet is created */}
    </div>
  );
}
```

## 📂 Project Structure

```
src/
├── components/              # React components
│   ├── WalletManager/      # Main wallet management UI
│   ├── WalletCard/         # Individual wallet display
│   └── SendTransaction/    # Transaction form
│
├── hooks/                  # Custom React hooks
│   ├── useWallet.ts        # Multi-chain wallet hook
│   ├── useEthereum.ts      # Ethereum-specific hook
│   ├── useSolana.ts        # Solana-specific hook
│   └── useSei.ts           # Sei-specific hook
│
├── services/               # Business logic layer
│   ├── wallet.service.ts   # Main wallet orchestrator
│   ├── ethereum.service.ts # Ethereum implementation
│   ├── solana.service.ts   # Solana implementation
│   └── sei.service.ts      # Sei implementation
│
├── blockchain/             # Blockchain-specific modules
│   ├── ethereum/
│   ├── solana/
│   └── sei/
│
├── store/                  # State management
│   └── wallet.store.ts     # Global wallet store
│
├── types/                  # TypeScript type definitions
│   └── wallet.types.ts     # Core types
│
├── utils/                  # Utility functions
│   └── crypto.utils.ts     # Cryptographic helpers
│
└── index.ts               # Main exports
```

## 🔌 API Reference

### Services

#### WalletService

```typescript
import { WalletService } from '@wallet-system';

const walletService = new WalletService(
  ethereumRpcUrl,  // Optional
  solanaRpcUrl,    // Optional
  seiRpcUrl        // Optional
);

// Create multi-chain wallet
const wallet = await walletService.createWallet();

// Get chain-specific service
const ethService = walletService.getEthereumService();
const solService = walletService.getSolanaService();
const seiService = walletService.getSeiService();
```

#### EthereumService

```typescript
import { EthereumService } from '@wallet-system';

const ethService = new EthereumService(rpcUrl);

// Create wallet
const wallet = await ethService.createWallet();
// Returns: { chain, address, privateKey, publicKey }

// Send transaction
const tx = await ethService.sendTransaction(wallet, {
  to: '0x...',
  value: '1.5',      // In ETH
  gas: '21000',
  gasPrice: '20'     // In Gwei
});

// Get balance
const balance = await ethService.getBalance('0x...');
```

#### SolanaService

```typescript
import { SolanaService } from '@wallet-system';

const solService = new SolanaService(rpcUrl);

// Create wallet
const wallet = await solService.createWallet();
// Returns: { chain, address, publicKey, secretKey }

// Send transaction
const tx = await solService.sendTransaction(wallet, {
  from: wallet.address,
  to: 'recipient...',
  lamports: 1_000_000_000  // 1 SOL in lamports
});

// Get balance
const balance = await solService.getBalance('address...');
// Returns balance in SOL
```

#### SeiService

```typescript
import { SeiService } from '@wallet-system';

const seiService = new SeiService(rpcUrl);

// Same interface as EthereumService
// (EVM-compatible chain)
```

### Hooks

#### useWallet

```typescript
const {
  wallet,              // MultiChainWallet | null
  isLoading,          // boolean
  error,              // string | null
  createWallet,       // () => Promise<void>
  reset               // () => void
} = useWallet(ethereumRpcUrl, solanaRpcUrl, seiRpcUrl);
```

#### useEthereum

```typescript
const {
  wallet,             // EthereumWallet | null
  isLoading,          // boolean
  error,              // string | null
  balance,            // string | null
  createWallet,       // () => Promise<void>
  sendTransaction,    // (wallet, params) => Promise<void>
  getBalance          // (address) => Promise<void>
} = useEthereum(rpcUrl);
```

#### useSolana

```typescript
const {
  wallet,             // SolanaWallet | null
  isLoading,          // boolean
  error,              // string | null
  balance,            // number | null (in SOL)
  createWallet,       // () => Promise<void>
  sendTransaction,    // (wallet, params) => Promise<void>
  getBalance          // (address) => Promise<void>
} = useSolana(rpcUrl);
```

#### useSei

```typescript
// Same interface as useEthereum
const { wallet, isLoading, error, balance, createWallet, sendTransaction, getBalance } = useSei(rpcUrl);
```

### Components

#### WalletManager

Fully-featured wallet management UI component.

```tsx
import { WalletManager } from '@wallet-system';

<WalletManager />
```

**Features:**
- Create multi-chain wallet
- Display all chain addresses
- Reset wallet
- Error handling
- Loading states

#### WalletCard

Individual wallet display component.

```tsx
import { WalletCard } from '@wallet-system';

<WalletCard 
  wallet={wallet.ethereum}
  onDelete={() => console.log('Delete')}
/>
```

**Features:**
- Chain-specific styling
- Copy address to clipboard
- Optional delete callback

#### SendTransaction

Complete transaction form component.

```tsx
import { SendTransaction } from '@wallet-system';

<SendTransaction wallet={multiChainWallet} />
```

**Features:**
- Chain selector
- Recipient address input
- Amount input
- Gas price (for EVM chains)
- Transaction confirmation
- Transaction hash display

### Factory Functions

```typescript
import {
  createMultiChainWallet,
  createEthereumWallet,
  createSolanaWallet,
  createSeiWallet
} from '@wallet-system';

// Multi-chain
const wallet = await createMultiChainWallet();

// Single chain
const ethWallet = await createEthereumWallet();
const solWallet = await createSolanaWallet();
const seiWallet = await createSeiWallet();
```

### Utility Functions

```typescript
import {
  generateMnemonic,
  mnemonicToSeed,
  deriveHDWallet,
  generateRandomPrivateKey,
  privateKeyToAddress,
  hashData,
  isValidEthereumAddress,
  isValidPrivateKey,
  encryptSensitiveData,
  decryptSensitiveData
} from '@wallet-system';

// Generate mnemonic
const mnemonic = generateMnemonic();

// Validate addresses
if (isValidEthereumAddress(address)) {
  // Valid address
}

// Create address from private key
const address = privateKeyToAddress(privateKey);
```

## 🔐 Security Considerations

⚠️ **IMPORTANT**: Never expose private keys in UI code.

- ✅ Private keys are generated and stored in backend services
- ✅ UI components only receive addresses, never private keys
- ✅ All sensitive operations isolated in service layer
- ✅ Encryption utilities provided for production use
- ✅ Never commit private keys to version control

## 📝 Type Definitions

### MultiChainWallet

```typescript
interface MultiChainWallet {
  ethereum: EthereumWallet;
  sei: SeiWallet;
  solana: SolanaWallet;
}
```

### ChainType

```typescript
enum ChainType {
  ETHEREUM = 'ethereum',
  SEI = 'sei',
  SOLANA = 'solana'
}
```

### TransactionParams (EVM)

```typescript
interface TransactionParams {
  to: string;
  value: string;
  gas?: string;
  gasPrice?: string;
  data?: string;
}
```

### SolanaTransactionParams

```typescript
interface SolanaTransactionParams {
  from: string;
  to: string;
  lamports: number;
}
```

## 🧪 Testing

Component test files are provided as templates in each component folder:

- `WalletManager.test.ts`
- `WalletCard.test.ts`
- `SendTransaction.test.ts`

Implement tests using your preferred testing framework (Jest, Vitest, etc).

## 🎨 Styling

All components use inline CSS objects via `*.styles.ts` files for easy customization.

```typescript
// components/WalletManager/WalletManager.styles.ts
export const styles = {
  container: { /* ... */ },
  button: { /* ... */ },
  // ... customize as needed
};
```

## 📚 Examples

### Example 1: Create and Display Wallet

```typescript
import { useWallet, WalletCard } from '@wallet-system';

function WalletDisplay() {
  const { wallet, createWallet, isLoading } = useWallet();

  return (
    <div>
      <button onClick={createWallet} disabled={isLoading}>
        Create Wallet
      </button>
      {wallet && (
        <div>
          <WalletCard wallet={wallet.ethereum} />
          <WalletCard wallet={wallet.solana} />
          <WalletCard wallet={wallet.sei} />
        </div>
      )}
    </div>
  );
}
```

### Example 2: Send Transaction

```typescript
import { useEthereum } from '@wallet-system';

function SendEth() {
  const { wallet, sendTransaction, isLoading, error } = useEthereum();

  const handleSend = async () => {
    if (!wallet) return;
    
    await sendTransaction(wallet, {
      to: '0x742d35Cc6634C0532925a3b844Bc3e4303f6e63',
      value: '0.1'
    });
  };

  return (
    <div>
      <button onClick={handleSend} disabled={isLoading || !wallet}>
        Send 0.1 ETH
      </button>
      {error && <p>Error: {error}</p>}
    </div>
  );
}
```

### Example 3: Custom Wallet Service

```typescript
import { WalletService, ChainType } from '@wallet-system';

async function createChainSpecificWallet() {
  const service = new WalletService();
  
  const ethereumWallet = await service.getWallet(ChainType.ETHEREUM);
  const solanaWallet = await service.getWallet(ChainType.SOLANA);
  
  return { ethereumWallet, solanaWallet };
}
```

## 🤝 Contributing

This is a production-ready template. Extend it by:

1. Adding more blockchain networks
2. Implementing additional transaction types
3. Adding NFT support
4. Creating token swap functionality
5. Adding staking features

## 📄 License

MIT License - See LICENSE file for details

## 🔗 Resources

- [ethers.js Documentation](https://docs.ethers.org)
- [Solana Web3.js Docs](https://solana-labs.github.io/solana-web3.js)
- [Sei Network Docs](https://docs.sei.io)

---

**Built with ❤️ for Web3 developers**
