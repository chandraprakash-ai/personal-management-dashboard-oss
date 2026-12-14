'use client';

import React, { useState } from 'react';
import { Trash2, X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import styles from './VaultModals.module.css';

const REQUIRED_PHRASE = 'i am deleting vault permanently';

interface VaultResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetComplete?: () => void;
}

export const VaultResetModal: React.FC<VaultResetModalProps> = ({
  isOpen,
  onClose,
  onResetComplete,
}) => {
  const { resetVault } = useVault();
  const [confirmText, setConfirmText] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isConfirmed = confirmText.trim().toLowerCase() === REQUIRED_PHRASE;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfirmed || isResetting) return;

    setIsResetting(true);
    setError(null);
    try {
      const res = await fetch('/api/account/vault/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phrase: confirmText.trim().toLowerCase(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to wipe vault.');
      }

      // Clear local ciphertext & in-memory vault state
      await resetVault();

      setConfirmText('');
      onClose();
      if (onResetComplete) onResetComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset vault.');
    } finally {
      setIsResetting(false);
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
        {isResetting && (
          <div className={styles.derivingOverlay}>
            <div className={styles.spinner} />
            <span className={styles.derivingText}>Wiping Vault Keys &amp; Encrypted Items...</span>
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>
              <ShieldAlert size={20} color="#dc2626" />
              <span>Reset &amp; Wipe Vault</span>
            </h3>
            <p className={styles.subtitle}>
              Permanently destroy your current vault so you can create a new PIN and recovery key
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} disabled={isResetting}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleReset}>
          <div className={styles.body}>
            <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>
                <strong>Irreversible Action:</strong> Resetting your vault permanently deletes your Master Key envelopes and all encrypted project credentials. No old secrets can be recovered or leaked.
              </span>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <span>
                  Type <strong>{REQUIRED_PHRASE}</strong> to confirm *
                </span>
              </label>
              <input
                type="text"
                className={styles.input}
                placeholder={REQUIRED_PHRASE}
                value={confirmText}
                onChange={(e) => {
                  setConfirmText(e.target.value);
                  setError(null);
                }}
                autoFocus
                disabled={isResetting}
                required
              />
              <span className={styles.hint}>
                After wiping, you can immediately set up a brand-new vault PIN and 12-word recovery phrase.
              </span>
            </div>

            {error && (
              <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isResetting}>
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              style={{ background: '#dc2626' }}
              disabled={!isConfirmed || isResetting}
            >
              <Trash2 size={15} />
              <span>Wipe Vault &amp; Start Fresh</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
