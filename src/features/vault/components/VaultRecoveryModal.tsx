'use client';

import React, { useState } from 'react';
import { LifeBuoy, X, ShieldCheck, AlertTriangle, Trash2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { validateVaultMnemonic, normalizeMnemonic } from '@/lib/crypto/mnemonic';
import { VaultResetModal } from './VaultResetModal';
import styles from './VaultModals.module.css';

interface VaultRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const VaultRecoveryModal: React.FC<VaultRecoveryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { unlockWithRecovery, isDeriving } = useVault();
  const [mnemonic, setMnemonic] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isResetOpen, setIsResetOpen] = useState(false);

  if (!isOpen && !isResetOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = normalizeMnemonic(mnemonic);
    if (!validateVaultMnemonic(normalized)) {
      setError('Invalid recovery phrase. Please check that all 12 words are spelled correctly.');
      return;
    }

    if (newPin) {
      if (newPin.length < 6) {
        setError('New PIN must be at least 6 digits long.');
        return;
      }
      if (newPin !== confirmPin) {
        setError('New PINs do not match.');
        return;
      }
    }

    try {
      const ok = await unlockWithRecovery(normalized, newPin || undefined);
      if (ok) {
        setMnemonic('');
        setNewPin('');
        setConfirmPin('');
        onClose();
        if (onSuccess) onSuccess();
      } else {
        setError('Recovery unwrap failed. This phrase does not match your vault backup envelope.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Emergency recovery failed.');
    }
  };

  return (
    <>
      {isOpen && (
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
            <span className={styles.derivingText}>Unwrapping Master Key with Argon2id...</span>
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>
              <LifeBuoy size={20} color="#f59e0b" />
              <span>Emergency Mnemonic Recovery</span>
            </h3>
            <p className={styles.subtitle}>Restore access to your vault using your 12-word BIP-39 phrase</p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={`${styles.alertBox} ${styles.alertBoxWarning}`}>
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>
                Enter your 12 words separated by spaces. Your Master Key will be unwrapped and you can set a fresh PIN.
              </span>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <span>12-Word Recovery Phrase *</span>
              </label>
              <textarea
                className={styles.input}
                style={{ minHeight: '80px', fontFamily: 'monospace', fontSize: '0.88rem' }}
                placeholder="e.g. apple banana cherry daisy eagle forest garden harbor island jungle kite lemon"
                value={mnemonic}
                onChange={(e) => {
                  setMnemonic(e.target.value);
                  setError(null);
                }}
                autoFocus
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <span>Set New 6+ Digit Master PIN (Optional but recommended)</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={12}
                className={`${styles.input} ${styles.pinInput}`}
                placeholder="••••••"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              />
              <span className={styles.hint}>Configuring a new PIN will immediately re-wrap your daily envelope.</span>
            </div>

            {newPin && (
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <span>Confirm New PIN *</span>
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={12}
                  className={`${styles.input} ${styles.pinInput}`}
                  placeholder="••••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            )}

            {error && (
              <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4px' }}>
              <button
                type="button"
                className={styles.secondaryBtn}
                style={{ color: '#dc2626' }}
                onClick={() => {
                  onClose();
                  setIsResetOpen(true);
                }}
              >
                <Trash2 size={14} />
                <span>Don&apos;t have your recovery phrase? Reset &amp; Wipe Vault</span>
              </button>
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={!mnemonic.trim() || isDeriving}
            >
              <ShieldCheck size={15} />
              <span>Recover &amp; Unlock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
      )}

      <VaultResetModal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
      />
    </>
  );
};
