# Quick Reference Guide - Multi-Chain Wallet System

## 🎯 Most Common Tasks

### Create a Multi-Chain Wallet

```typescript
import { createMultiChainWallet } from './src';

const wallet = await createMultiChainWallet();
console.log('ETH:', wallet.ethereum.address);
console.log('SOL:', wallet.solana.address);
console.log('SEI:', wallet.sei.address);
```

### Use in React Component

```tsx
import { useWallet } from './src';

function MyApp() {
  const { wallet, createWallet, isLoading } = useWallet();
  
  return (
    <div>
      <button onClick={createWallet} disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create Wallet'}
      </button>
      {wallet && <p>Wallet: {wallet.ethereum.address}</p>}
    </div>
  );
}
```

### Send a Transaction

```typescript
import { SendTransaction, useWallet } from './src';

// In component
<SendTransaction wallet={wallet} />

// Or manually
const tx = await ethereumService.sendTransaction(wallet.ethereum, {
  to: '0x742d35Cc6634C0532925a3b844Bc3e4303f6e63',
  value: '0.1',
  gas: '21000',
  gasPrice: '20'
});
```

### Get Balance

```typescript
const balance = await ethereumService.getBalance(wallet.ethereum.address);
console.log('Balance:', balance, 'ETH');
```

### Display Wallet Card

```tsx
import { WalletCard } from './src';

<WalletCard wallet={wallet.ethereum} />
<WalletCard wallet={wallet.solana} />
```

---

## 📚 Imports Cheat Sheet

### Services
```typescript
import { WalletService, EthereumService, SolanaService, SeiService } from './src';
```

### Hooks
```typescript
import { useWallet, useEthereum, useSolana, useSei } from './src';
```

### Components
```typescript
import { WalletManager, WalletCard, SendTransaction } from './src';
```

### Types
```typescript
import { MultiChainWallet, ChainType, TransactionParams } from './src';
```

### Utilities
```typescript
import {
  generateMnemonic,
  isValidEthereumAddress,
  generateRandomPrivateKey,
  privateKeyToAddress
} from './src';
```

### Store
```typescript
import { walletStore } from './src';
```

---

## 🔧 Configuration

### Set Custom RPC Endpoints

```typescript
const walletService = new WalletService(
  'https://your-eth-rpc.com',
  'https://your-sol-rpc.com',
  'https://your-sei-rpc.com'
);
```

### Or via Environment Variables
```bash
ETHEREUM_RPC_URL=https://...
SOLANA_RPC_URL=https://...
SEI_RPC_URL=https://...
```

---

## 💾 Global Store Usage

```typescript
// Subscribe to changes
walletStore.subscribe((state) => {
  console.log(state.wallet);
  console.log(state.isLoading);
  console.log(state.error);
});

// Update state
walletStore.setWallet(newWallet);
walletStore.setLoading(true);
walletStore.setError('Error message');
walletStore.reset();
```

---

## 🧪 TypeScript Types

### All Chain Types
```typescript
enum ChainType {
  ETHEREUM = 'ethereum',
  SEI = 'sei',
  SOLANA = 'solana'
}
```

### Wallet Types
```typescript
interface MultiChainWallet {
  ethereum: EthereumWallet;
  sei: SeiWallet;
  solana: SolanaWallet;
}

interface EthereumWallet {
  chain: ChainType;
  address: string;
  privateKey: string;
  publicKey: string;
}

interface SolanaWallet {
  chain: ChainType;
  address: string;
  publicKey: string;
  secretKey: Uint8Array;
}
```

### Transaction Types
```typescript
interface TransactionParams {
  to: string;
  value: string;
  gas?: string;
  gasPrice?: string;
  data?: string;
}

interface SolanaTransactionParams {
  from: string;
  to: string;
  lamports: number;
}

interface TransactionResponse {
  hash: string;
  success: boolean;
  error?: string;
}
```

---

## 🎯 Hook API Reference

### useWallet()
```typescript
const {
  wallet,           // MultiChainWallet | null
  isLoading,       // boolean
  error,           // string | null
  createWallet,    // () => Promise<void>
  reset            // () => void
} = useWallet();
```

### useEthereum()
```typescript
const {
  wallet,             // EthereumWallet | null
  isLoading,         // boolean
  error,             // string | null
  balance,           // string | null
  createWallet,      // () => Promise<void>
  sendTransaction,   // (wallet, params) => Promise<void>
  getBalance         // (address: string) => Promise<void>
} = useEthereum();
```

### useSolana() / useSei()
```typescript
// Same interface as useEthereum()
```

---

## 🚀 Common Patterns

### Handle Wallet Creation
```typescript
try {
  await createWallet();
  console.log('Wallet created:', wallet.ethereum.address);
} catch (error) {
  console.error('Failed:', error.message);
}
```

### Conditional Rendering
```tsx
{isLoading && <p>Loading...</p>}
{error && <p>Error: {error}</p>}
{wallet && <WalletCard wallet={wallet.ethereum} />}
```

### Form Validation
```typescript
function validateTransaction(to: string, amount: string) {
  if (!isValidEthereumAddress(to)) {
    throw new Error('Invalid recipient address');
  }
  
  const num = parseFloat(amount);
  if (isNaN(num) || num <= 0) {
    throw new Error('Invalid amount');
  }
}
```

### Chain Detection
```typescript
if (wallet.chain === ChainType.ETHEREUM) {
  // Handle Ethereum
}
```

---

## 🔐 Security Tips

```typescript
// ✅ DO: Keep private keys in services only
const privateKey = wallet.ethereum.privateKey;  // Only in backend

// ❌ DON'T: Never expose in UI
return <div>{privateKey}</div>;  // NEVER!

// ✅ DO: Use environment variables
const rpc = process.env.ETHEREUM_RPC_URL;

// ✅ DO: Validate inputs
if (!isValidEthereumAddress(address)) return;

// ✅ DO: Handle errors
try { /* ... */ } catch (error) { /* handle */ }
```

---

## 🧪 Testing Examples

### Run Examples
```bash
npm run wallet:example
```

### Build Check
```bash
npm run wallet:build
```

### Run Tests
```bash
npm run wallet:test
```

---

## 🐛 Debugging

### Enable Detailed Logging
```typescript
try {
  const wallet = await createMultiChainWallet();
} catch (error) {
  console.error('Full error:', error);
  console.error('Message:', error.message);
  console.error('Stack:', error.stack);
}
```

### Check RPC Connection
```typescript
const service = new EthereumService('https://your-rpc.com');
try {
  const balance = await service.getBalance('0x' + 'a'.repeat(40));
  console.log('RPC working');
} catch {
  console.log('RPC failed');
}
```

### Validate Wallet Format
```typescript
if (wallet && wallet.ethereum && wallet.solana && wallet.sei) {
  console.log('Valid multi-chain wallet');
}
```

---

## 📖 Documentation Links

| Document | Purpose |
|----------|---------|
| [README_WALLET_SYSTEM.md](./README_WALLET_SYSTEM.md) | Complete API reference |
| [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) | Detailed integration guide |
| [EXPO_INTEGRATION_GUIDE.md](./EXPO_INTEGRATION_GUIDE.md) | React Native/Expo setup |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Project overview |
| [src/examples.ts](./src/examples.ts) | Runnable code examples |

---

## 🎓 Learning Path

1. **Basics** - Read [README_WALLET_SYSTEM.md](./README_WALLET_SYSTEM.md)
2. **Integration** - Follow [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
3. **Expo Setup** - Check [EXPO_INTEGRATION_GUIDE.md](./EXPO_INTEGRATION_GUIDE.md)
4. **Examples** - Run `npm run wallet:example`
5. **Advanced** - Read through source code in `src/`

---

## 💡 Pro Tips

```typescript
// Tip 1: Create service once, reuse
const service = new WalletService();
const wallet1 = await service.createWallet();
const wallet2 = await service.createWallet();

// Tip 2: Batch operations with Promise.all()
const [eth, sol, sei] = await Promise.all([
  ethereumService.createWallet(),
  solanaService.createWallet(),
  seiService.createWallet()
]);

// Tip 3: Use factory functions for simplicity
const wallet = await createMultiChainWallet();

// Tip 4: Subscribe to store for app-wide updates
walletStore.subscribe(state => {
  if (state.wallet) updateUI(state.wallet);
});
```

---

## 🚨 Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "Module not found" | Missing dependency | `npm install` |
| "Private key undefined" | Wallet not created | Call `createWallet()` first |
| "Invalid address" | Wrong format | Use `isValidEthereumAddress()` |
| "RPC connection failed" | Bad endpoint | Check `ETHEREUM_RPC_URL` |
| "Transaction failed" | Insufficient balance | Check balance before sending |

---

## 📱 Component File Structure

Every component follows this pattern:

```
ComponentName/
├── ComponentName.tsx              # Component code
├── ComponentName.styles.ts        # Styling
├── ComponentName.test.ts          # Tests  
├── useComponentName.ts            # Custom hook
└── index.tsx                      # Exports
```

This ensures consistency and maintainability across the system.

---

## ✅ Pre-Deployment Checklist

- [ ] Dependencies installed: `npm install`
- [ ] No TypeScript errors: `npm run wallet:build`
- [ ] Examples run: `npm run wallet:example`
- [ ] Private keys not exposed
- [ ] RPC endpoints configured
- [ ] Error handling implemented
- [ ] Input validation in place
- [ ] Tests written and passing
- [ ] Documentation reviewed

---

**Quick Links:**
- 🏠 [Home](./README_WALLET_SYSTEM.md)
- 📖 [API Docs](./README_WALLET_SYSTEM.md)
- 🚀 [Getting Started](./IMPLEMENTATION_GUIDE.md)
- 📱 [Expo Setup](./EXPO_INTEGRATION_GUIDE.md)
- 📊 [Project Status](./PROJECT_SUMMARY.md)

---

*Last Updated: April 20, 2026*
