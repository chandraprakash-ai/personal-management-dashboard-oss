'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  VaultState,
  VaultContextType,
  UserVaultKeysRow,
  ProjectVaultItemRow,
  DecryptedVaultItem,
  VaultItemPayload,
  VaultItemType,
} from '../types';
import {
  deriveArgon2Key,
  generateMasterKey,
  importMasterKey,
  exportMasterKey,
  generateRandomBytes,
  wrapKeyGCM,
  unwrapKeyGCM,
  encryptPayloadGCM,
  decryptPayloadGCM,
  toBase64,
  fromBase64,
} from '@/lib/crypto/vaultCrypto';
import {
  generateVaultMnemonic,
  validateVaultMnemonic,
  normalizeMnemonic,
} from '@/lib/crypto/mnemonic';
import { createClient } from '@/lib/supabase/client';

const AUTO_LOCK_TIMEOUT_SECONDS = 5 * 60; // 5 minutes
const getKeysStorageKey = (userId: string) => `manageme_vault_keys_ciphertext_${userId}`;
const getItemsStorageKey = (userId: string) => `manageme_vault_items_ciphertext_${userId}`;

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vaultState, setVaultState] = useState<VaultState>('loading');
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [keysEnvelope, setKeysEnvelope] = useState<UserVaultKeysRow | null>(null);
  const [decryptedItems, setDecryptedItems] = useState<Map<string, DecryptedVaultItem>>(new Map());
  const [idleSecondsRemaining, setIdleSecondsRemaining] = useState<number>(AUTO_LOCK_TIMEOUT_SECONDS);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const lastActivityRef = useRef<number>(0);
  const masterKeyRef = useRef<CryptoKey | null>(null);
  const currentUserIdRef = useRef<string>('local-user');

  const supabase = createClient();

  useEffect(() => {
    masterKeyRef.current = masterKey;
  }, [masterKey]);

  const loadEnvelopeForCurrentUser = useCallback(async (isCancelledCheck?: () => boolean) => {
    try {
      let userId = 'local-user';
      if (supabase) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          userId = authData.user.id;
          currentUserIdRef.current = userId;

          const { data, error } = await supabase
            .from('user_vault_keys')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();

          if (!isCancelledCheck?.() && !error && data) {
            setKeysEnvelope(data);
            setVaultState('locked');
            return;
          }
        } else {
          currentUserIdRef.current = 'local-user';
        }
      }

      // Check per-user local ciphertext store fallback
      if (typeof window !== 'undefined') {
        // Clean up legacy unscoped keys so they never bleed across accounts
        localStorage.removeItem('manageme_vault_keys_ciphertext');
        localStorage.removeItem('manageme_vault_items_ciphertext');

        const localData = localStorage.getItem(getKeysStorageKey(userId));
        if (localData) {
          const parsed = JSON.parse(localData);
          if (!isCancelledCheck?.()) {
            setKeysEnvelope(parsed);
            setVaultState('locked');
            return;
          }
        }
      }

      if (!isCancelledCheck?.()) {
        setKeysEnvelope(null);
        setVaultState('uninitialized');
      }
    } catch (err) {
      console.warn('[VaultContext] Error checking vault status:', err);
      if (!isCancelledCheck?.()) {
        setVaultState('uninitialized');
      }
    }
  }, [supabase]);

  // 1. Fetch initial envelope and subscribe to auth state changes
  useEffect(() => {
    let isCancelled = false;
    void Promise.resolve().then(() => loadEnvelopeForCurrentUser(() => isCancelled));

    const authListener = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        currentUserIdRef.current = 'local-user';
        setMasterKey(null);
        masterKeyRef.current = null;
        setKeysEnvelope(null);
        setDecryptedItems(new Map());
        setVaultState('uninitialized');
        setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);
      } else if (event === 'SIGNED_IN') {
        setMasterKey(null);
        masterKeyRef.current = null;
        setDecryptedItems(new Map());
        void loadEnvelopeForCurrentUser(() => isCancelled);
      }
    });

    return () => {
      isCancelled = true;
      authListener?.data?.subscription?.unsubscribe();
    };
  }, [supabase, loadEnvelopeForCurrentUser]);

  // 2. Load stored raw encrypted items
  const loadRawItems = useCallback(async (projectId?: string) => {
    try {
      let userId = currentUserIdRef.current || 'local-user';
      if (supabase) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          userId = authData.user.id;
          currentUserIdRef.current = userId;
          let query = supabase.from('project_vault_items').select('*').eq('user_id', userId);
          if (projectId) {
            query = query.eq('project_id', projectId);
          }
          const { data, error } = await query;
          if (!error && data) {
            return data;
          }
        }
      }

      // Fallback per-user local items
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(getItemsStorageKey(userId));
        if (stored) {
          const parsed: ProjectVaultItemRow[] = JSON.parse(stored);
          return projectId ? parsed.filter(i => i.project_id === projectId) : parsed;
        }
      }
    } catch (err) {
      console.warn('[VaultContext] Error loading raw vault items:', err);
    }
    return [];
  }, [supabase]);

  // 3. Eager decryption sweep
  const performDecryptionSweep = useCallback(async (
    key: CryptoKey,
    itemsToDecrypt: ProjectVaultItemRow[]
  ) => {
    const nextMap = new Map<string, DecryptedVaultItem>();
    
    await Promise.all(
      itemsToDecrypt.map(async (row) => {
        try {
          const iv = fromBase64(row.data_iv);
          const ciphertext = fromBase64(row.encrypted_payload);
          const plaintext = await decryptPayloadGCM(ciphertext, key, iv);
          const parsedPayload = JSON.parse(plaintext);

          nextMap.set(row.id, {
            id: row.id,
            projectId: row.project_id,
            itemType: row.item_type,
            title: row.title,
            tag: row.tag,
            displayOrder: row.display_order,
            payload: parsedPayload,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          });
        } catch (e) {
          console.error(`[VaultContext] Failed to decrypt item ${row.id}:`, e);
        }
      })
    );

    setDecryptedItems(prev => {
      const merged = new Map(prev);
      nextMap.forEach((v, k) => merged.set(k, v));
      return merged;
    });
  }, []);

  // 4. Inactivity & Auto-lock handling
  const lockVault = useCallback(() => {
    setMasterKey(null);
    masterKeyRef.current = null;
    setDecryptedItems(new Map());
    setVaultState(prev => (prev === 'uninitialized' ? 'uninitialized' : 'locked'));
    setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);
  }, []);

  // User activity listeners
  useEffect(() => {
    lastActivityRef.current = Date.now();
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, handleActivity, { passive: true }));

    // Hard wipe on window unload
    const handleUnload = () => {
      masterKeyRef.current = null;
    };
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      events.forEach(e => window.removeEventListener(e, handleActivity));
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  // Idle timer countdown check + background tab visibility check
  useEffect(() => {
    if (vaultState !== 'unlocked') return;

    const checkIdle = () => {
      const elapsedSeconds = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      const remaining = Math.max(0, AUTO_LOCK_TIMEOUT_SECONDS - elapsedSeconds);
      setIdleSecondsRemaining(remaining);

      if (remaining <= 0) {
        lockVault();
      }
    };

    const interval = setInterval(checkIdle, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkIdle();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [vaultState, lockVault]);

  // 5. Initialize Vault with Dual Envelopes
  const initializeVault = useCallback(async (pin: string): Promise<{ mnemonic: string }> => {
    if (pin.length < 6) {
      throw new Error('PIN must be at least 6 digits.');
    }

    setVaultState('deriving_key');
    try {
      const mnemonic = generateVaultMnemonic();
      const normalizedPhrase = normalizeMnemonic(mnemonic);

      const pinSalt = generateRandomBytes(16);
      const dailyIv = generateRandomBytes(12);

      const backupSalt = generateRandomBytes(16);
      const backupIv = generateRandomBytes(12);

      // Derive Wrapping Keys
      const keyPin = await deriveArgon2Key(pin, pinSalt);
      const keyRecovery = await deriveArgon2Key(normalizedPhrase, backupSalt);

      // Generate 256-bit Master Key
      const { key: newMK, raw: rawMK } = await generateMasterKey();

      // Dual-Envelope AES-256-GCM Wrap
      const wrappedMkDaily = await wrapKeyGCM(rawMK, keyPin, dailyIv);
      const wrappedMkBackup = await wrapKeyGCM(rawMK, keyRecovery, backupIv);

      let userId = 'local-user';
      if (supabase) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          userId = authData.user.id;
        }
      }

      const envelope: UserVaultKeysRow = {
        user_id: userId,
        pin_salt: toBase64(pinSalt),
        daily_iv: toBase64(dailyIv),
        wrapped_mk_daily: toBase64(wrappedMkDaily),
        backup_salt: toBase64(backupSalt),
        backup_iv: toBase64(backupIv),
        wrapped_mk_backup: toBase64(wrappedMkBackup),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Persist envelope to Supabase or local ciphertext store
      if (supabase && userId !== 'local-user') {
        const { error } = await supabase.from('user_vault_keys').upsert(envelope);
        if (error) {
          throw new Error(`Failed to save envelope to database: ${error.message}`);
        }
      }
      localStorage.setItem(getKeysStorageKey(userId), JSON.stringify(envelope));

      setKeysEnvelope(envelope);
      setMasterKey(newMK);
      masterKeyRef.current = newMK;
      setVaultState('locked');
      lastActivityRef.current = Date.now();
      setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);

      return { mnemonic };
    } catch (err) {
      setVaultState('uninitialized');
      throw err;
    }
  }, [supabase]);

  const completeVaultSetup = useCallback(() => {
    if (masterKeyRef.current) {
      setVaultState('unlocked');
      lastActivityRef.current = Date.now();
      setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);
    }
  }, []);

  // 6. Unlock with PIN
  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    if (!keysEnvelope) {
      throw new Error('Vault is not yet initialized.');
    }

    setVaultState('deriving_key');
    try {
      const pinSalt = fromBase64(keysEnvelope.pin_salt);
      const dailyIv = fromBase64(keysEnvelope.daily_iv);
      const wrappedMkDaily = fromBase64(keysEnvelope.wrapped_mk_daily);

      // Derive Key_PIN via Argon2id
      const keyPin = await deriveArgon2Key(pin, pinSalt);

      // AES-256-GCM Unwrap
      const rawMK = await unwrapKeyGCM(wrappedMkDaily, keyPin, dailyIv);
      const mk = await importMasterKey(rawMK);

      setMasterKey(mk);
      masterKeyRef.current = mk;
      setVaultState('unlocked');
      lastActivityRef.current = Date.now();
      setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);

      // Eagerly decrypt existing raw items in parallel
      const items = await loadRawItems();
      await performDecryptionSweep(mk, items);

      return true;
    } catch (err) {
      console.warn('[VaultContext] Unlock failed (PIN incorrect or tag mismatch):', err);
      setVaultState('locked');
      return false;
    }
  }, [keysEnvelope, loadRawItems, performDecryptionSweep]);

  // 7. Unlock with Recovery Mnemonic
  const unlockWithRecovery = useCallback(async (phrase: string, newPin?: string): Promise<boolean> => {
    if (!keysEnvelope) {
      throw new Error('Vault is not yet initialized.');
    }

    const normalized = normalizeMnemonic(phrase);
    if (!validateVaultMnemonic(normalized)) {
      throw new Error('Invalid recovery phrase. Please check your 12-word mnemonic.');
    }

    setVaultState('deriving_key');
    try {
      const backupSalt = fromBase64(keysEnvelope.backup_salt);
      const backupIv = fromBase64(keysEnvelope.backup_iv);
      const wrappedMkBackup = fromBase64(keysEnvelope.wrapped_mk_backup);

      // Derive Key_Recovery via Argon2id
      const keyRecovery = await deriveArgon2Key(normalized, backupSalt);

      // AES-256-GCM Unwrap
      const rawMK = await unwrapKeyGCM(wrappedMkBackup, keyRecovery, backupIv);
      const mk = await importMasterKey(rawMK);

      // If new PIN provided, re-wrap daily envelope immediately
      let updatedEnvelope = { ...keysEnvelope };
      if (newPin && newPin.length >= 6) {
        const newPinSalt = generateRandomBytes(16);
        const newDailyIv = generateRandomBytes(12);
        const newKeyPin = await deriveArgon2Key(newPin, newPinSalt);
        const newWrappedMkDaily = await wrapKeyGCM(rawMK, newKeyPin, newDailyIv);

        updatedEnvelope = {
          ...keysEnvelope,
          pin_salt: toBase64(newPinSalt),
          daily_iv: toBase64(newDailyIv),
          wrapped_mk_daily: toBase64(newWrappedMkDaily),
          updated_at: new Date().toISOString(),
        };

        if (supabase && updatedEnvelope.user_id !== 'local-user') {
          await supabase.from('user_vault_keys').upsert(updatedEnvelope);
        }
        localStorage.setItem(getKeysStorageKey(updatedEnvelope.user_id || currentUserIdRef.current), JSON.stringify(updatedEnvelope));
        setKeysEnvelope(updatedEnvelope);
      }

      setMasterKey(mk);
      masterKeyRef.current = mk;
      setVaultState('unlocked');
      lastActivityRef.current = Date.now();
      setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);

      // Decrypt items
      const items = await loadRawItems();
      await performDecryptionSweep(mk, items);

      return true;
    } catch (err) {
      console.warn('[VaultContext] Recovery unlock failed:', err);
      setVaultState('locked');
      return false;
    }
  }, [keysEnvelope, supabase, loadRawItems, performDecryptionSweep]);

  // 8. O(1) PIN Rotation Without Touching Vault Items
  const rotatePin = useCallback(async (newPin: string): Promise<boolean> => {
    if (!masterKey || !keysEnvelope) {
      throw new Error('Vault must be unlocked to rotate PIN.');
    }
    if (newPin.length < 6) {
      throw new Error('New PIN must be at least 6 digits.');
    }

    setVaultState('deriving_key');
    try {
      const rawMK = await exportMasterKey(masterKey);
      const newPinSalt = generateRandomBytes(16);
      const newDailyIv = generateRandomBytes(12);

      const newKeyPin = await deriveArgon2Key(newPin, newPinSalt);
      const newWrappedMkDaily = await wrapKeyGCM(rawMK, newKeyPin, newDailyIv);

      const updatedEnvelope: UserVaultKeysRow = {
        ...keysEnvelope,
        pin_salt: toBase64(newPinSalt),
        daily_iv: toBase64(newDailyIv),
        wrapped_mk_daily: toBase64(newWrappedMkDaily),
        updated_at: new Date().toISOString(),
      };

      if (supabase && updatedEnvelope.user_id !== 'local-user') {
        const { error } = await supabase.from('user_vault_keys').upsert(updatedEnvelope);
        if (error) {
          throw new Error(`Failed to update PIN in database: ${error.message}`);
        }
      }
      localStorage.setItem(getKeysStorageKey(updatedEnvelope.user_id || currentUserIdRef.current), JSON.stringify(updatedEnvelope));
      setKeysEnvelope(updatedEnvelope);

      setVaultState('unlocked');
      lastActivityRef.current = Date.now();
      return true;
    } catch (err) {
      console.error('[VaultContext] PIN rotation failed:', err);
      setVaultState('unlocked');
      throw err;
    }
  }, [masterKey, keysEnvelope, supabase]);

  // 9. Decrypt items for a specific project
  const decryptProjectItems = useCallback(async (projectId: string) => {
    const items = await loadRawItems(projectId);
    if (masterKeyRef.current) {
      await performDecryptionSweep(masterKeyRef.current, items);
    }
  }, [loadRawItems, performDecryptionSweep]);

  // 10. Save Item (Client-Side Encrypt & Persist)
  const saveVaultItem = useCallback(async (item: {
    id?: string;
    projectId: string;
    itemType: VaultItemType;
    title: string;
    tag?: string;
    payload: VaultItemPayload;
  }): Promise<string> => {
    if (!masterKey) {
      throw new Error('Vault is locked. Unlock vault before saving items.');
    }

    const itemId = item.id || crypto.randomUUID();
    const dataIv = generateRandomBytes(12);
    const plaintext = JSON.stringify(item.payload);
    const encryptedBytes = await encryptPayloadGCM(plaintext, masterKey, dataIv);

    let userId = 'local-user';
    if (supabase) {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) userId = authData.user.id;
    }

    const row: ProjectVaultItemRow = {
      id: itemId,
      project_id: item.projectId,
      user_id: userId,
      item_type: item.itemType,
      title: item.title,
      tag: item.tag || null,
      data_iv: toBase64(dataIv),
      encrypted_payload: toBase64(encryptedBytes),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Save to Supabase
    if (supabase && userId !== 'local-user') {
      const { error } = await supabase.from('project_vault_items').upsert(row);
      if (error) {
        throw new Error(`Failed to save encrypted vault item: ${error.message}`);
      }
    }

    // Save to per-user local ciphertext cache
    const itemsKey = getItemsStorageKey(userId);
    const stored = localStorage.getItem(itemsKey);
    const parsed: ProjectVaultItemRow[] = stored ? JSON.parse(stored) : [];
    const index = parsed.findIndex(p => p.id === itemId);
    if (index >= 0) {
      parsed[index] = row;
    } else {
      parsed.unshift(row);
    }
    localStorage.setItem(itemsKey, JSON.stringify(parsed));

    // Update decrypted in-memory cache
    setDecryptedItems(prev => {
      const next = new Map(prev);
      next.set(itemId, {
        id: itemId,
        projectId: item.projectId,
        itemType: item.itemType,
        title: item.title,
        tag: item.tag,
        payload: item.payload,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      });
      return next;
    });

    return itemId;
  }, [masterKey, supabase]);

  // 11. Delete Item
  const deleteVaultItem = useCallback(async (itemId: string) => {
    if (supabase) {
      try {
        await supabase.from('project_vault_items').delete().eq('id', itemId);
      } catch (e) {
        console.warn('[VaultContext] Supabase delete item error:', e);
      }
    }

    const itemsKey = getItemsStorageKey(currentUserIdRef.current || 'local-user');
    const stored = localStorage.getItem(itemsKey);
    if (stored) {
      const parsed: ProjectVaultItemRow[] = JSON.parse(stored);
      const filtered = parsed.filter(i => i.id !== itemId);
      localStorage.setItem(itemsKey, JSON.stringify(filtered));
    }

    setDecryptedItems(prev => {
      const next = new Map(prev);
      next.delete(itemId);
      return next;
    });
  }, [supabase]);

  // 12. Copy Secret with 30s auto-clear
  const copySecretToClipboard = useCallback(async (text: string, label: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(label);

      // Auto-clear after 30 seconds
      setTimeout(async () => {
        try {
          // If clipboard still holds our secret, wipe it
          const currentClip = await navigator.clipboard.readText();
          if (currentClip === text) {
            await navigator.clipboard.writeText('');
          }
        } catch {
          // Some browsers restrict readText permissions in background; ignore silently
        }
        setCopiedKey(prev => (prev === label ? null : prev));
      }, 30000);

      // UI tick back to normal copy icon after 2 seconds
      setTimeout(() => {
        setCopiedKey(prev => (prev === label ? null : prev));
      }, 2000);

      return true;
    } catch (err) {
      console.error('[VaultContext] Copy to clipboard failed:', err);
      return false;
    }
  }, []);

  // 13. Reset & Wipe Vault (for lost PIN + lost recovery phrase, or starting fresh)
  const resetVault = useCallback(async () => {
    if (supabase) {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        const { error: itemsErr } = await supabase
          .from('project_vault_items')
          .delete()
          .eq('user_id', authData.user.id);
        if (itemsErr) {
          throw new Error(`Failed to delete vault items: ${itemsErr.message}`);
        }

        const { error: keysErr } = await supabase
          .from('user_vault_keys')
          .delete()
          .eq('user_id', authData.user.id);
        if (keysErr) {
          throw new Error(`Failed to delete vault keys: ${keysErr.message}`);
        }
      }
    }

    if (typeof window !== 'undefined') {
      const userId = currentUserIdRef.current || 'local-user';
      localStorage.removeItem(getKeysStorageKey(userId));
      localStorage.removeItem(getItemsStorageKey(userId));
      localStorage.removeItem('manageme_vault_keys_ciphertext');
      localStorage.removeItem('manageme_vault_items_ciphertext');
    }

    setMasterKey(null);
    masterKeyRef.current = null;
    setKeysEnvelope(null);
    setDecryptedItems(new Map());
    setVaultState('uninitialized');
    setIdleSecondsRemaining(AUTO_LOCK_TIMEOUT_SECONDS);
  }, [supabase]);

  const value: VaultContextType = {
    vaultState,
    isUnlocked: vaultState === 'unlocked',
    isLocked: vaultState === 'locked',
    isUninitialized: vaultState === 'uninitialized',
    isDeriving: vaultState === 'deriving_key',
    idleSecondsRemaining,
    decryptedItems,
    initializeVault,
    completeVaultSetup,
    unlockWithPin,
    unlockWithRecovery,
    rotatePin,
    lockVault,
    resetVault,
    decryptProjectItems,
    saveVaultItem,
    deleteVaultItem,
    copySecretToClipboard,
    copiedKey,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
};

export const useVault = (): VaultContextType => {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
};
