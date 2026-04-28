/**
 * Ethereum Blockchain Module
 */

import 'react-native-get-random-values';
import EthereumService from '../../services/ethereum.service';

export { default as EthereumService } from '../../services/ethereum.service';
export type {
    EthereumWallet,
    IEthereumService,
    TransactionParams,
    TransactionResponse
} from '../../types/wallet.types';

export const ethereumModule = {
  service: EthereumService,
  chain: 'ethereum',
};
