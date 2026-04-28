import { Buffer } from 'buffer';
import 'react-native-get-random-values';

if (!globalThis.Buffer) {
  globalThis.Buffer = Buffer;
}

if (typeof global !== 'undefined' && !global.Buffer) {
  global.Buffer = Buffer;
}

import 'expo-router/entry';
