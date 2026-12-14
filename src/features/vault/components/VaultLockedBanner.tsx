'use client';

import React, { useState } from 'react';
import { Lock, ShieldCheck, KeyRound, Sparkles } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { VaultUnlockModal } from './VaultUnlockModal';
import { VaultSetupModal } from './VaultSetupModal';
import { VaultRecoveryModal } from './VaultRecoveryModal';
import styles from './VaultModals.module.css';

interface VaultLockedBannerProps {
  onUnlocked?: () => void;
  message?: string;
}

export const VaultLockedBanner: React.FC<VaultLockedBannerProps> = ({
  onUnlocked,
  message,
}) => {
  const { isUninitialized } = useVault();
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);

  return (
    <>
      <div className={styles.lockedBanner}>
        <div className={styles.lockedBannerIcon}>
          {isUninitialized ? <Sparkles size={22} /> : <Lock size={22} />}
        </div>
        <h3 className={styles.lockedBannerTitle}>
          {isUninitialized ? 'Set Up Vault' : 'Vault Locked'}
        </h3>
        <p className={styles.lockedBannerText}>
          {message || (isUninitialized
            ? 'Create a 6+ digit PIN to protect your project credentials and test accounts.'
            : 'Enter your PIN to view and copy saved credentials.')}
        </p>

        <div className={styles.lockedBannerActions}>
          {isUninitialized ? (
            <button
              type="button"
              className={styles.submitBtn}
              onClick={() => setIsSetupOpen(true)}
            >
              <ShieldCheck size={16} />
              <span>Set Up Vault</span>
            </button>
          ) : (
            <button
              type="button"
              className={styles.submitBtn}
              onClick={() => setIsUnlockOpen(true)}
            >
              <KeyRound size={16} />
              <span>Unlock Vault</span>
            </button>
          )}
        </div>
      </div>

      <VaultUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
        onOpenRecovery={() => setIsRecoveryOpen(true)}
        onSuccess={onUnlocked}
      />

      <VaultSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        onComplete={onUnlocked}
      />

      <VaultRecoveryModal
        isOpen={isRecoveryOpen}
        onClose={() => setIsRecoveryOpen(false)}
        onSuccess={onUnlocked}
      />
    </>
  );
};
