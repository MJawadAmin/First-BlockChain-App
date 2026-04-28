# Implementation Guide - Multi-Chain Wallet System

> Complete guide for integrating and using the production-ready multi-chain wallet system.

## 📋 Table of Contents

1. [Installation](#installation)
2. [Quick Start](#quick-start)
3. [Architecture Overview](#architecture-overview)
4. [Core Concepts](#core-concepts)
5. [Integration Guide](#integration-guide)
6. [Advanced Usage](#advanced-usage)
7. [Troubleshooting](#troubleshooting)
8. [Security Best Practices](#security-best-practices)

---

## 🔧 Installation

### Prerequisites

- Node.js 16+
- React 18+
- TypeScript 5+

### Setup

```bash
# Install dependencies
npm install

# Verify installation
npm run wallet:build

# Run examples
npm run wallet:example
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Blockchain RPC Endpoints (Optional - defaults to public endpoints)
ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SEI_RPC_URL=https://evm-rpc-sei-mainnet.allthatnode.com
```

---

## 🚀 Quick Start

### 1. Basic Wallet Creation

```typescript
import { createMultiChainWallet } from './src';

async function getWallet() {
  const wallet = await createMultiChainWallet();
  
  console.log('Ethereum:', wallet.ethereum.address);
  console.log('Solana:  ', wallet.solana.address);
  console.log('Sei:     ', wallet.sei.address);
}
```

### 2. React Component Usage

```tsx
import React from 'react';
import { WalletManager } from './src';

export function App() {
  return (
    <div>
      <h1>My Wallet App</h1>
      <WalletManager />
    </div>
  );
}
```

### 3. Using Custom Hooks

```tsx
import { useWallet, useEthereum } from './src';

function MyComponent() {
  const wallet = useWallet();
  const ethereum = useEthereum();

  return (
    <div>
      {wallet.wallet && (
        <div>
          <p>Wallet: {wallet.wallet.ethereum.address}</p>
          <button onClick={() => ethereum.getBalance(wallet.wallet.ethereum.address)}>
            Check Balance
          </button>
        </div>
      )}
    </div>
  );
}
```

---

## 🏗️ Architecture Overview

### Layer-Based Architecture

```
┌─────────────────────────────────────────┐
│         React Components (UI)           │
│  WalletManager, WalletCard, Send Tx    │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      Custom Hooks (State/Logic)         │
│  useWallet, useEthereum, etc.          │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      Global Store (State Management)    │
│            walletStore                  │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│    Services (Business Logic)            │
│  WalletService, Ethereum, Solana, Sei  │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│  Blockchain Libraries (RPC Calls)       │
│     ethers.js, @solana/web3.js         │
└─────────────────────────────────────────┘
```

### Modular Structure

Each blockchain has its own isolated module:

```
blockchain/
├── ethereum/
│   └── Ethereum-specific implementations
├── solana/
│   └── Solana-specific implementations
└── sei/
    └── Sei-specific implementations
```

This allows:
- ✅ Easy addition of new blockchains
- ✅ Independent scaling per chain
- ✅ Clear separation of concerns
- ✅ Type-safe implementations

---

## 💡 Core Concepts

### 1. **Wallet Types**

```typescript
// Multi-chain wallet with all chains
const wallet: MultiChainWallet = {
  ethereum: { address, privateKey, publicKey, chain },
  sei: { address, privateKey, publicKey, chain },
  solana: { address, secretKey, publicKey, chain }
};

// Access individual wallets
wallet.ethereum.address  // 0x...
wallet.solana.address    // Base58 address
wallet.sei.address       // 0x... (EVM compatible)
```

### 2. **Service Layer**

Services handle all blockchain interactions:

```typescript
const service = new WalletService();

// Create wallets (non-custodial)
const wallet = await service.createWallet();

// Send transactions
const tx = await service.getEthereumService()
  .sendTransaction(wallet.ethereum, params);

// Get balances
const balance = await service.getEthereumService()
  .getBalance(wallet.ethereum.address);
```

### 3. **State Management**

Simple subscription-based store:

```typescript
import { walletStore } from './src';

// Subscribe to changes
walletStore.subscribe((state) => {
  console.log('Wallet:', state.wallet);
  console.log('Loading:', state.isLoading);
  console.log('Error:', state.error);
});

// Update state
walletStore.setWallet(newWallet);
walletStore.setLoading(true);
walletStore.setError(null);
```

### 4. **Custom Hooks**

Provide React integration with lifecycle management:

```typescript
const { wallet, isLoading, error, createWallet } = useWallet();

// Hook manages:
// - State subscriptions
// - Error handling
// - Loading states
// - Resource cleanup
```

---

## 🔗 Integration Guide

### Step 1: Import Components

```tsx
import {
  WalletManager,
  WalletCard,
  SendTransaction,
  useWallet
} from './src';
```

### Step 2: Create Wallet Management Page

```tsx
import React, { useState } from 'react';
import { WalletManager, SendTransaction } from './src';

export function WalletPage() {
  const [showSend, setShowSend] = useState(false);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <WalletManager />
      
      {showSend && (
        <div style={{ marginTop: '40px' }}>
          <SendTransaction wallet={wallet} />
        </div>
      )}
    </div>
  );
}
```

### Step 3: Add Route (Next.js/Expo Router)

```tsx
// app/(tabs)/wallet.tsx
import { WalletPage } from '../components/WalletPage';

export default WalletPage;
```

### Step 4: Test with Examples

```bash
npm run wallet:example
```

---

## 🔬 Advanced Usage

### Custom RPC Endpoints

```typescript
const walletService = new WalletService(
  'https://your-eth-rpc.com',
  'https://your-sol-rpc.com',
  'https://your-sei-rpc.com'
);

const wallet = await walletService.createWallet();
```

### Handle Transaction Confirmations

```typescript
const { handleSendTransaction, lastTxHash } = useSendTransaction(wallet);

const handleSend = async () => {
  await handleSendTransaction({
    chain: 'ethereum',
    to: '0x...',
    amount: '0.1'
  });

  if (lastTxHash) {
    console.log('Transaction confirmed:', lastTxHash);
    // Poll for confirmation
    checkTransactionStatus(lastTxHash);
  }
};
```

### Create Custom Wallet Component

```tsx
import { useWallet } from './src';

function CustomWallet() {
  const { wallet, createWallet, isLoading } = useWallet();

  if (!wallet) {
    return (
      <button onClick={createWallet} disabled={isLoading}>
        Create Wallet
      </button>
    );
  }

  return (
    <div>
      <p>ETH: {wallet.ethereum.address}</p>
      <p>SOL: {wallet.solana.address}</p>
    </div>
  );
}
```

### Extend with Additional Chains

```typescript
// 1. Create service
class PolygonService implements IEthereumService {
  // Use Ethereum interface - EVM compatible
  // Implement create, send, getBalance
}

// 2. Add to wallet service
class ExtendedWalletService extends WalletService {
  private polygonService: PolygonService;

  async createWallet() {
    const multi = await super.createWallet();
    const polygon = await this.polygonService.createWallet();
    
    return { ...multi, polygon };
  }
}
```

---

## 🐛 Troubleshooting

### Issue: "Module not found"

**Solution:** Ensure all dependencies are installed

```bash
npm install ethers @solana/web3.js bip39 hdkey
npm install --save-dev @types/bip39 @types/hdkey
```

### Issue: Private key undefined

**Solution:** Ensure wallet is created first

```typescript
if (!wallet) {
  await createWallet();
  return;
}

// Now use wallet.ethereum.privateKey
```

### Issue: RPC connection failed

**Solution:** Check environment variables and network connectivity

```typescript
// Verify RPC
const service = new EthereumService('https://your-rpc-url.com');

try {
  const balance = await service.getBalance('0x...');
  console.log('RPC connected:', balance);
} catch (error) {
  console.log('RPC error:', error.message);
}
```

### Issue: Transaction fails

**Possible causes:**
- Insufficient gas
- Invalid recipient address
- Network congestion
- Insufficient balance

```typescript
// Validate before sending
if (!isValidEthereumAddress(to)) {
  throw new Error('Invalid address');
}

if (parseFloat(amount) <= 0) {
  throw new Error('Invalid amount');
}

// Send with proper gas
await sendTransaction(wallet, {
  to,
  value: amount,
  gas: '21000',
  gasPrice: '20' // in Gwei
});
```

---

## 🔐 Security Best Practices

### 1. **Never Expose Private Keys**

```typescript
// ❌ DON'T
return <div>{wallet.ethereum.privateKey}</div>;

// ✅ DO
return <div>{wallet.ethereum.address}</div>;
```

### 2. **Use Environment Variables**

```typescript
// ❌ DON'T
const RPC_URL = 'https://eth-rpc.com';

// ✅ DO
const RPC_URL = process.env.ETHEREUM_RPC_URL;
```

### 3. **Validate All Inputs**

```typescript
import { isValidEthereumAddress } from './src';

function validateTransaction(to: string, amount: string) {
  if (!isValidEthereumAddress(to)) {
    throw new Error('Invalid address');
  }

  const num = parseFloat(amount);
  if (isNaN(num) || num <= 0) {
    throw new Error('Invalid amount');
  }
}
```

### 4. **Encrypt Sensitive Data**

```typescript
import { encryptSensitiveData, decryptSensitiveData } from './src';

// Store encrypted private key
const encrypted = encryptSensitiveData(privateKey, password);
localStorage.setItem('wallet_key', encrypted);

// Retrieve and decrypt
const encrypted = localStorage.getItem('wallet_key');
const decrypted = decryptSensitiveData(encrypted, password);
```

### 5. **Handle Errors Gracefully**

```typescript
try {
  await createWallet();
} catch (error: any) {
  // Don't expose full error details to UI
  console.error('Error details:', error);
  setError('Failed to create wallet. Please try again.');
}
```

### 6. **Implement Rate Limiting**

```typescript
// Use hooks to prevent rapid requests
const [lastRequest, setLastRequest] = useState(0);

const handleCreateWallet = async () => {
  const now = Date.now();
  if (now - lastRequest < 3000) {
    return; // Prevent rapid calls
  }
  
  setLastRequest(now);
  await createWallet();
};
```

---

## 📚 Additional Resources

- [ethers.js Documentation](https://docs.ethers.org)
- [Solana Web3.js API](https://solana-labs.github.io/solana-web3.js)
- [Sei Network Documentation](https://docs.sei.io)
- [Web3 Security Best Practices](https://github.com/guylando/KnowledgeLists/blob/master/EthereumSecurityBestPractices.md)

---

## 🎓 Examples Repository Structure

```
src/
├── examples.ts              # Runnable examples
├── config.ts                # Configuration values
└── [rest of system...]

# To run examples:
npm run wallet:example
```

Each example demonstrates:
- Wallet creation
- Transaction sending
- Balance checking
- Component usage
- State management

---

**Need Help?** Check [README_WALLET_SYSTEM.md](./README_WALLET_SYSTEM.md) for API reference.
