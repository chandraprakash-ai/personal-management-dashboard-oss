import { generateMnemonic, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';

/**
 * Normalizes a BIP-39 mnemonic phrase:
 * - Trims leading/trailing whitespace
 * - Collapses multiple spaces/newlines into a single space
 * - Lowercases all words
 * - Applies Unicode Normalization Form KD (NFKD)
 */
export function normalizeMnemonic(phrase: string): string {
  if (!phrase) return '';
  return phrase
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .normalize('NFKD');
}

/**
 * Generates a cryptographically secure 12-word BIP-39 mnemonic (128 bits entropy).
 */
export function generateVaultMnemonic(): string {
  // 128 bits strength produces a standard 12-word mnemonic
  return generateMnemonic(wordlist, 128);
}

/**
 * Validates whether the given string is a valid 12 or 24-word BIP-39 mnemonic.
 */
export function validateVaultMnemonic(phrase: string): boolean {
  try {
    const normalized = normalizeMnemonic(phrase);
    if (!normalized) return false;
    return validateMnemonic(normalized, wordlist);
  } catch {
    return false;
  }
}

