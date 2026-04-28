/**
 * Sei Blockchain Module
 */

import 'react-native-get-random-values';
import SeiService from '../../services/sei.service';

export { default as SeiService } from '../../services/sei.service';
export type {
    ISeiService, SeiWallet, TransactionParams,
    TransactionResponse
} from '../../types/wallet.types';

export const seiModule = {
  service: SeiService,
  chain: 'sei',
};
