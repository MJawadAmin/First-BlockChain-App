import { Buffer } from 'buffer';

if (!(globalThis as any).Buffer) {
  (globalThis as any).Buffer = Buffer;
}

if (!(global as any).Buffer) {
  (global as any).Buffer = Buffer;
}
