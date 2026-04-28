# Integration Guide - Adding Wallet System to Expo App

This guide explains how to integrate the multi-chain wallet system into your existing Expo app.

## 📂 Current Project Structure

```
.
├── app/                  # Expo Router app directory
├── components/           # Shared React components
├── hooks/               # Custom React hooks (existing)
├── constants/           # App constants
├── assets/              # Static assets
└── src/                 # NEW: Wallet system
    ├── components/      # Wallet-specific components
    ├── hooks/          # Wallet hooks
    ├── services/       # Blockchain services
    ├── types/          # TypeScript definitions
    ├── blockchain/     # Chain-specific modules
    ├── store/          # State management
    ├── utils/          # Utilities
    ├── config.ts       # Wallet config
    ├── examples.ts     # Examples
    └── index.ts        # Main exports
```

## 🔗 Step-by-Step Integration

### Step 1: Verify Dependencies

Check `package.json` has been updated with:

```json
{
  "dependencies": {
    "ethers": "^6.13.0",
    "@solana/web3.js": "^1.95.0",
    "bip39": "^3.1.0",
    "hdkey": "^2.1.0"
  },
  "devDependencies": {
    "@types/bip39": "^1.0.2",
    "@types/hdkey": "^2.0.4",
    "tsx": "^4.7.0"
  }
}
```

Then install:

```bash
npm install
```

### Step 2: Create Wallet Routes

Create new routes in your Expo app for wallet features:

```tsx
// app/(tabs)/wallet.tsx
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { WalletManager } from '../../src/components/WalletManager';

export default function WalletScreen() {
  return (
    <ScrollView style={styles.container}>
      <WalletManager />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
```

### Step 3: Add Tab Navigation

Update `app/(tabs)/_layout.tsx` to include wallet tab:

```tsx
import { MaterialIcons } from '@expo/vector-icons';

// Add to tabBarOptions:
{
  name: 'wallet',
  options: {
    title: 'Wallet',
    tabBarIcon: ({ color }) => (
      <MaterialIcons name="wallet" size={28} color={color} />
    ),
  },
}
```

### Step 4: Create Wallet Context Provider (Optional)

For app-wide wallet state:

```tsx
// contexts/WalletContext.tsx
import React, { createContext, useContext } from 'react';
import { useWallet } from '../src/hooks/useWallet';
import { MultiChainWallet } from '../src/types/wallet.types';

interface WalletContextType {
  wallet: MultiChainWallet | null;
  isLoading: boolean;
  error: string | null;
  createWallet: () => Promise<void>;
  reset: () => void;
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const wallet = useWallet();

  return (
    <WalletContext.Provider value={wallet}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWalletContext() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWalletContext must be used within WalletProvider');
  }
  return context;
}
```

Then wrap your app:

```tsx
// app/_layout.tsx
import { WalletProvider } from '../contexts/WalletContext';

export default function RootLayout() {
  return (
    <WalletProvider>
      {/* Your app layout */}
    </WalletProvider>
  );
}
```

### Step 5: Create Custom Components for Expo

Adapt wallet components for React Native:

```tsx
// components/WalletCard.tsx
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { EthereumWallet, ChainType } from '../src/types/wallet.types';

export function WalletCard({ wallet }: { wallet: EthereumWallet }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    // Use Expo clipboard
    // await Clipboard.setStringAsync(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.chainName}>
        {wallet.chain === ChainType.ETHEREUM && '⟠ Ethereum'}
        {wallet.chain === ChainType.SEI && '⬗ Sei'}
      </Text>
      
      <View style={styles.addressContainer}>
        <Text style={styles.label}>Address</Text>
        <Text style={styles.address} numberOfLines={1}>
          {wallet.address}
        </Text>
      </View>

      <Pressable 
        style={styles.button}
        onPress={handleCopy}
      >
        <Text style={styles.buttonText}>
          {copied ? '✓ Copied' : '📋 Copy'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  chainName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  addressContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  address: {
    fontFamily: 'monospace',
    fontSize: 12,
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 6,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
});
```

### Step 6: Use Hooks in Components

```tsx
// app/(tabs)/wallet.tsx
import { useWallet } from '../../src/hooks/useWallet';
import WalletCard from '../../components/WalletCard';

export default function WalletScreen() {
  const { wallet, createWallet, isLoading } = useWallet();

  return (
    <View>
      <Button
        title={isLoading ? 'Creating...' : 'Create Wallet'}
        onPress={createWallet}
        disabled={isLoading}
      />

      {wallet && (
        <>
          <WalletCard wallet={wallet.ethereum} />
          <WalletCard wallet={wallet.solana} />
          <WalletCard wallet={wallet.sei} />
        </>
      )}
    </View>
  );
}
```

### Step 7: Configure TypeScript Paths (Optional)

Update `tsconfig.json` for easier imports:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"],
      "@wallet/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@services/*": ["./src/services/*"],
      "@hooks/*": ["./src/hooks/*"]
    }
  }
}
```

Then use shorter imports:

```typescript
import { useWallet } from '@hooks/useWallet';
import { WalletManager } from '@components/WalletManager';
```

## 🎯 Common Integration Tasks

### Add Persistent Storage

```typescript
// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MultiChainWallet } from '../src/types/wallet.types';

export async function saveWallet(wallet: MultiChainWallet) {
  try {
    await AsyncStorage.setItem(
      'user_wallet',
      JSON.stringify(wallet)
    );
  } catch (error) {
    console.error('Failed to save wallet:', error);
  }
}

export async function loadWallet() {
  try {
    const stored = await AsyncStorage.getItem('user_wallet');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to load wallet:', error);
    return null;
  }
}
```

### Add Wallet to Navigation Params

```tsx
// app/(tabs)/wallet.tsx
import { useNavigation } from '@react-navigation/native';

export default function WalletScreen() {
  const navigation = useNavigation();
  const { wallet } = useWallet();

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => wallet && (
        <Text>{wallet.ethereum.address.substring(0, 10)}...</Text>
      ),
    });
  }, [wallet]);
}
```

### Send Transaction with Confirmation

```tsx
// screens/SendScreen.tsx
import { SendTransaction } from '../src/components/SendTransaction';
import { Alert } from 'react-native';

export default function SendScreen({ route }) {
  const { wallet } = route.params;

  const handleSuccess = (txHash: string) => {
    Alert.alert(
      'Success',
      'Transaction sent! Hash: ' + txHash,
      [
        {
          text: 'View',
          onPress: () => {
            // Open block explorer
          },
        },
      ]
    );
  };

  return (
    <SendTransaction 
      wallet={wallet}
      onSuccess={handleSuccess}
    />
  );
}
```

## 🧪 Testing the Integration

1. **Create a test wallet:**
   ```bash
   npm run wallet:example
   ```

2. **Run the app:**
   ```bash
   npm start
   # Select platform: ios, android, or web
   ```

3. **Test wallet creation:**
   - Navigate to Wallet tab
   - Click "Create Wallet"
   - Verify addresses appear

4. **Test balance checking:**
   - Click on a wallet card
   - Try "Check Balance" button

## 📱 Platform-Specific Considerations

### iOS
- Requires proper cryptocurrency handling permissions
- Use secure enclave for key storage in production

### Android
- Ensure proper certificate pinning
- Use Android Keystore for key storage in production

### Web
- Consider using hardware wallets (MetaMask, etc.)
- Implement proper CORS handling

## 🔒 Production Deployment Checklist

- [ ] Private keys are never logged or exposed
- [ ] Environment variables are configured
- [ ] RPC endpoints are validated
- [ ] Error messages don't leak sensitive info
- [ ] Transaction signing is confirmed by user
- [ ] Rate limiting is implemented
- [ ] Input validation is in place
- [ ] Tests pass (npm test)
- [ ] TypeScript has no errors (npm run wallet:build)

## 📚 File Structure After Integration

```
app/
├── (tabs)/
│   ├── _layout.tsx          # Added wallet tab
│   ├── explore.tsx
│   ├── index.tsx
│   └── wallet.tsx           # NEW: Wallet screen
│
components/
├── WalletCard.tsx           # NEW: React Native version
├── [existing components]
│
contexts/
├── WalletContext.tsx        # NEW: Global wallet context
│
screens/
├── SendScreen.tsx           # NEW: Send transaction screen
│
src/                         # ← Wallet system (complete)
```

## 🐛 Troubleshooting Integration

**Issue: Module resolution errors**
```bash
npm install
npm run wallet:build
```

**Issue: Crypto module not found**
- Add to package.json:
```json
"crypto": "crypto-browserify"
```

**Issue: React Native compatibility**
- Use conditional imports:
```typescript
import type { MultiChainWallet } from '../src/types/wallet.types';

// UI components use different imports than hooks
```

## ✅ Verification Steps

1. ✅ Dependencies installed
2. ✅ TypeScript compiles without errors
3. ✅ Wallet tab appears in navigation
4. ✅ Can create wallet
5. ✅ Addresses display correctly
6. ✅ No console errors
7. ✅ Responsive on mobile devices

---

**Integration complete!** Your Expo app now has a fully functional multi-chain wallet system.

For questions, see [README_WALLET_SYSTEM.md](./README_WALLET_SYSTEM.md) or [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md).
