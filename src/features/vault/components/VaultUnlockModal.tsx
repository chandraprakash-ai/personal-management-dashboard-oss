'use client';

import React, { useState } from 'react';
import { Lock, X, KeyRound, LifeBuoy } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import styles from './VaultModals.module.css';

interface VaultUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRecovery?: () => void;
  onSuccess?: () => void;
}

export const VaultUnlockModal: React.FC<VaultUnlockModalProps> = ({
  isOpen,
  onClose,
  onOpenRecovery,
  onSuccess,
}) => {
  const { unlockWithPin, isDeriving } = useVault();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin.length < 6) {
      setError('PIN must be at least 6 digits.');
      return;
    }

    try {
      const success = await unlockWithPin(pin);
      if (success) {
        setPin('');
        onClose();
        if (onSuccess) onSuccess();
      } else {
        setError('Incorrect PIN. Authentication tag mismatch.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed. Please verify your PIN.');
    }
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div 
        className={styles.modal} 
        onClick={(e) => e.stopPropagation()} 
        role="dialog" 
        aria-modal="true"
      >
        {isDeriving && (
          <div className={styles.derivingOverlay}>
            <div className={styles.spinner} />
            <span className={styles.derivingText}>Unlocking vault...</span>
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>
              <Lock size={18} color="var(--brand-color, #2563eb)" />
              <span>Unlock Vault</span>
            </h3>
            <p className={styles.subtitle}>Enter your PIN to access saved credentials</p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                <span>Master PIN</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={12}
                className={`${styles.input} ${styles.pinInput}`}
                placeholder="••••••"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  setError(null);
                }}
                autoFocus
                required
              />
              <span className={styles.hint}>Vault stays unlocked for 5 minutes of activity or until tab is closed.</span>
            </div>

            {error && (
              <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
                <span>{error}</span>
              </div>
            )}

            {onOpenRecovery && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4px' }}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => {
                    onClose();
                    onOpenRecovery();
                  }}
                >
                  <LifeBuoy size={14} />
                  <span>Forgot PIN? Recover with 12-Word Phrase</span>
                </button>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={pin.length < 6 || isDeriving}
            >
              <KeyRound size={15} />
              <span>Unlock Vault</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
