'use client';

import React, { useState } from 'react';
import { Lock, Unlock, ShieldAlert } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { VaultUnlockModal } from './VaultUnlockModal';
import { VaultSetupModal } from './VaultSetupModal';
import { VaultRecoveryModal } from './VaultRecoveryModal';
import styles from './VaultModals.module.css';

export const VaultStatusBadge: React.FC = () => {
  const { vaultState, isUnlocked, isLocked, isUninitialized, idleSecondsRemaining, lockVault } = useVault();

  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleBadgeClick = () => {
    if (isUnlocked) {
      lockVault();
    } else if (isLocked) {
      setIsUnlockOpen(true);
    } else if (isUninitialized) {
      setIsSetupOpen(true);
    }
  };

  if (vaultState === 'loading' || !isUnlocked) {
    return null;
  }

  return (
    <>
      <div 
        className={`${styles.badgeContainer} ${
          isUnlocked 
            ? styles.badgeUnlocked 
            : isLocked 
            ? styles.badgeLocked 
            : styles.badgeUninitialized
        }`}
        title={
          isUnlocked
            ? 'Vault is Unlocked. Click to Lock now.'
            : isLocked
            ? 'Vault is Locked. Click to Unlock.'
            : 'Vault is not set up. Click to configure.'
        }
      >
        <button
          type="button"
          className={styles.badgeBtn}
          onClick={handleBadgeClick}
        >
          {isUnlocked ? (
            <>
              <Unlock size={13} />
              <span>Vault Unlocked</span>
              <span className={styles.badgeTimer}>{formatTimer(idleSecondsRemaining)}</span>
            </>
          ) : isLocked ? (
            <>
              <Lock size={13} />
              <span>Vault Locked</span>
            </>
          ) : (
            <>
              <ShieldAlert size={13} />
              <span>Set Up Vault</span>
            </>
          )}
        </button>
      </div>

      <VaultUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
        onOpenRecovery={() => setIsRecoveryOpen(true)}
      />

      <VaultSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
      />

      <VaultRecoveryModal
        isOpen={isRecoveryOpen}
        onClose={() => setIsRecoveryOpen(false)}
      />
    </>
  );
};

