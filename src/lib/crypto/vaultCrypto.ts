import { argon2id } from 'hash-wasm';

export const ARGON2_CONFIG = {
  iterations: 3,
  memorySize: 65536, // 64 MB
  parallelism: 1,
  hashLength: 32, // 256 bits
};

/**
 * Generate cryptographically secure random bytes using CSPRNG.
 */
export function generateRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

/**
 * Encodes a Uint8Array to a Base64 string safely across browser and Node.
 */
export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decodes a Base64 string to a Uint8Array safely across browser and Node.
 */
export function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Derives a 256-bit AES-GCM wrapping CryptoKey from a secret (PIN or Mnemonic)
 * using memory-hard Argon2id.
 */
export async function deriveArgon2Key(secret: string, salt: Uint8Array): Promise<CryptoKey> {
  const rawKeyBytes = await argon2id({
    password: secret,
    salt: salt,
    iterations: ARGON2_CONFIG.iterations,
    memorySize: ARGON2_CONFIG.memorySize,
    parallelism: ARGON2_CONFIG.parallelism,
    hashLength: ARGON2_CONFIG.hashLength,
    outputType: 'binary',
  });

  return crypto.subtle.importKey(
    'raw',
    rawKeyBytes as unknown as BufferSource,
    { name: 'AES-GCM' },
    false, // wrapping key does not need to be extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Imports 32 raw bytes into a Master CryptoKey.
 */
export async function importMasterKey(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    raw as unknown as BufferSource,
    { name: 'AES-GCM' },
    true, // extractable so it can be re-wrapped during PIN rotation
    ['encrypt', 'decrypt']
  );
}

/**
 * Exports the raw 32 bytes of an extractable Master CryptoKey.
 */
export async function exportMasterKey(key: CryptoKey): Promise<Uint8Array> {
  const rawBuffer = await crypto.subtle.exportKey('raw', key);
  return new Uint8Array(rawBuffer);
}

/**
 * Generates a fresh random 256-bit Master Key.
 * Returns both the CryptoKey object and raw bytes for immediate wrapping.
 */
export async function generateMasterKey(): Promise<{ key: CryptoKey; raw: Uint8Array }> {
  const raw = generateRandomBytes(32);
  const key = await importMasterKey(raw);
  return { key, raw };
}

/**
 * Wraps raw 32-byte Master Key with a wrapping key (Key_PIN or Key_Recovery)
 * using AES-256-GCM. Returns 48 bytes (32B ciphertext + 16B auth tag).
 */
export async function wrapKeyGCM(
  rawKeyToWrap: Uint8Array,
  wrappingKey: CryptoKey,
  iv: Uint8Array
): Promise<Uint8Array> {
  const wrappedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource, tagLength: 128 },
    wrappingKey,
    rawKeyToWrap as unknown as BufferSource
  );
  return new Uint8Array(wrappedBuffer);
}

/**
 * Unwraps a 48-byte wrapped Master Key using a wrapping key (Key_PIN or Key_Recovery).
 * Throws an OperationError if authentication tag verification fails.
 */
export async function unwrapKeyGCM(
  wrappedData: Uint8Array,
  wrappingKey: CryptoKey,
  iv: Uint8Array
): Promise<Uint8Array> {
  const unwrappedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource, tagLength: 128 },
    wrappingKey,
    wrappedData as unknown as BufferSource
  );
  return new Uint8Array(unwrappedBuffer);
}

/**
 * Encrypts a plaintext string (JSON payload) using the Master Key and a 12-byte IV.
 * Returns ciphertext + 16B authentication tag.
 */
export async function encryptPayloadGCM(
  plaintext: string,
  key: CryptoKey,
  iv: Uint8Array
): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource, tagLength: 128 },
    key,
    encoded as unknown as BufferSource
  );
  return new Uint8Array(cipherBuffer);
}

/**
 * Decrypts a ciphertext + auth tag using the Master Key and a 12-byte IV.
 * Throws if authentication fails or ciphertext was tampered with.
 */
export async function decryptPayloadGCM(
  ciphertext: Uint8Array,
  key: CryptoKey,
  iv: Uint8Array
): Promise<string> {
  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource, tagLength: 128 },
    key,
    ciphertext as unknown as BufferSource
  );
  return new TextDecoder().decode(decryptedBuffer);
}
