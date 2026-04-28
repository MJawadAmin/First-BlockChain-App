/**
 * Solana Blockchain Module
 */

import 'react-native-get-random-values';
import SolanaService from '../../services/solana.service';

export { default as SolanaService } from '../../services/solana.service';
export type {
    ISolanaService,
    SolanaTransactionParams, SolanaWallet, TransactionResponse
} from '../../types/wallet.types';

export const solanaModule = {
  service: SolanaService,
  chain: 'solana',
};
