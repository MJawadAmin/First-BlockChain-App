/**
 * Example Usage - Multi-Chain Wallet System
 * 
 * This file demonstrates various ways to use the wallet system.
 * Run with: tsx examples/usage.ts
 */

import {
    createEthereumWallet,
    createMultiChainWallet,
    createSeiWallet,
    createSolanaWallet,
    WalletService
} from './index';

// ============================================================================
// EXAMPLE 1: Create Multi-Chain Wallet
// ============================================================================
async function example1_createMultiChainWallet() {
  console.log('\n📱 Example 1: Create Multi-Chain Wallet\n');

  const wallet = await createMultiChainWallet();

  console.log('✅ Multi-Chain Wallet Created!');
  console.log('━'.repeat(60));
  console.log('Ethereum Address:', wallet.ethereum.address);
  console.log('Sei Address:     ', wallet.sei.address);
  console.log('Solana Address:  ', wallet.solana.address);
  console.log('━'.repeat(60));

  return wallet;
}

// ============================================================================
// EXAMPLE 2: Create Single-Chain Wallets
// ============================================================================
async function example2_createSingleChainWallets() {
  console.log('\n🔑 Example 2: Create Single-Chain Wallets\n');

  const [ethWallet, solWallet, seiWallet] = await Promise.all([
    createEthereumWallet(),
    createSolanaWallet(),
    createSeiWallet(),
  ]);

  console.log('Ethereum:', ethWallet.address);
  console.log('Solana:  ', solWallet.address);
  console.log('Sei:     ', seiWallet.address);
}

// ============================================================================
// EXAMPLE 3: Use WalletService Directly
// ============================================================================
async function example3_walletService() {
  console.log('\n⚙️  Example 3: Use WalletService Directly\n');

  const walletService = new WalletService();

  // Create complete multi-chain wallet
  const multiWallet = await walletService.createWallet();
  console.log('Created wallet for all chains');

  // Get chain-specific services
  const ethService = walletService.getEthereumService();
  const solService = walletService.getSolanaService();
  const seiService = walletService.getSeiService();

  // Create individual chain wallets if needed
  const ethWallet = await ethService.createWallet();
  console.log('Ethereum wallet:', ethWallet.address);

  return { multiWallet, ethService, solService, seiService };
}

// ============================================================================
// EXAMPLE 4: Get Balance (Requires Valid Addresses)
// ============================================================================
async function example4_getBalance() {
  console.log('\n💰 Example 4: Get Balance\n');

  try {
    const walletService = new WalletService();
    const ethService = walletService.getEthereumService();

    // Use a known address (Vitalik's address for example)
    const vitalikAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';

    const balance = await ethService.getBalance(vitalikAddress);
    console.log(`Balance of ${vitalikAddress}:`, balance, 'ETH');
  } catch (error) {
    console.log('ℹ️  Balance check requires valid RPC connection');
  }
}

// ============================================================================
// EXAMPLE 5: Work with Wallet Store
// ============================================================================
async function example5_walletStore() {
  console.log('\n📦 Example 5: Work with Wallet Store\n');

  import('./store/wallet.store').then(({ walletStore }) => {
    // Subscribe to state changes
    const unsubscribe = walletStore.subscribe((state) => {
      console.log('Store state changed:', {
        walletExists: !!state.wallet,
        isLoading: state.isLoading,
        error: state.error,
      });
    });

    // Simulate state changes
    walletStore.setLoading(true);
    console.log('Set loading: true');

    walletStore.setError(null);
    console.log('Cleared error');

    walletStore.setLoading(false);
    console.log('Set loading: false');

    // Unsubscribe
    unsubscribe();
  });
}

// ============================================================================
// EXAMPLE 6: Display Wallet Information
// ============================================================================
async function example6_displayWalletInfo() {
  console.log('\n📋 Example 6: Display Wallet Information\n');

  const wallet = await createMultiChainWallet();

  const displayWallet = (title: string, w: any) => {
    console.log(`\n${title}`);
    console.log('├─ Address:  ', w.address);
    console.log('├─ PublicKey:', w.publicKey?.substring(0, 30) + '...');
    console.log('└─ Chain:    ', w.chain);
  };

  displayWallet('🔷 Ethereum', wallet.ethereum);
  displayWallet('🟪 Sei', wallet.sei);
  displayWallet('🟩 Solana', wallet.solana);
}

// ============================================================================
// MAIN - Run all examples
// ============================================================================
async function main() {
  console.log('\n');
  console.log('╔' + '═'.repeat(58) + '╗');
  console.log('║' + ' '.repeat(58) + '║');
  console.log('║  🌐 Multi-Chain Wallet System - Examples'.padEnd(59) + '║');
  console.log('║' + ' '.repeat(58) + '║');
  console.log('╚' + '═'.repeat(58) + '╝');

  try {
    // Run examples
    await example1_createMultiChainWallet();
    await example2_createSingleChainWallets();
    await example3_walletService();
    await example4_getBalance();
    await example6_displayWalletInfo();

    console.log('\n✅ All examples completed successfully!\n');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

// Run if this is the main module
if (require.main === module) {
  main().catch(console.error);
}

export { example1_createMultiChainWallet, example2_createSingleChainWallets };
