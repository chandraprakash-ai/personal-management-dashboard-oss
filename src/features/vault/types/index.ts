export type VaultState = 
  | 'loading'
  | 'uninitialized'
  | 'locked'
  | 'unlocked'
  | 'deriving_key';

export interface UserVaultKeysRow {
  user_id: string;
  pin_salt: string;
  daily_iv: string;
  wrapped_mk_daily: string;
  backup_salt: string;
  backup_iv: string;
  wrapped_mk_backup: string;
  created_at?: string;
  updated_at?: string;
}

export type VaultItemType = 'service' | 'demo_persona';

export interface ProjectVaultItemRow {
  id: string;
  project_id: string;
  user_id: string;
  item_type: VaultItemType;
  title: string;
  tag?: string | null;
  display_order?: number;
  data_iv: string;
  encrypted_payload: string;
  created_at?: string;
  updated_at?: string;
}

export interface ServicePayload {
  name: string;
  category: string;
  email?: string;
  url?: string;
  apiKey?: string;
  apiSecret?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface DemoPersonaPayload {
  role: string;
  email: string;
  password?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export type VaultItemPayload = ServicePayload | DemoPersonaPayload;

export interface DecryptedVaultItem<T = VaultItemPayload> {
  id: string;
  projectId: string;
  itemType: VaultItemType;
  title: string;
  tag?: string | null;
  displayOrder?: number;
  payload: T;
  createdAt?: string;
  updatedAt?: string;
}

export interface VaultContextType {
  vaultState: VaultState;
  isUnlocked: boolean;
  isLocked: boolean;
  isUninitialized: boolean;
  isDeriving: boolean;
  idleSecondsRemaining: number;
  
  // Decrypted items cache Map<itemId, DecryptedVaultItem>
  decryptedItems: Map<string, DecryptedVaultItem>;
  
  // Actions
  initializeVault: (pin: string) => Promise<{ mnemonic: string }>;
  completeVaultSetup: () => void;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithRecovery: (phrase: string, newPin?: string) => Promise<boolean>;
  rotatePin: (newPin: string) => Promise<boolean>;
  lockVault: () => void;
  resetVault: () => Promise<void>;
  
  // Item operations
  decryptProjectItems: (projectId: string) => Promise<void>;
  saveVaultItem: (item: {
    id?: string;
    projectId: string;
    itemType: VaultItemType;
    title: string;
    tag?: string;
    payload: VaultItemPayload;
  }) => Promise<string>;
  deleteVaultItem: (itemId: string) => Promise<void>;
  
  // UI Helpers
  copySecretToClipboard: (text: string, label: string) => Promise<boolean>;
  copiedKey: string | null;
}
