'use client';

import React, { useState } from 'react';
import { KeyRound, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import styles from './VaultModals.module.css';

interface PinRotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const PinRotationModal: React.FC<PinRotationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { rotatePin, isDeriving } = useVault();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPin.length < 6) {
      setError('PIN must be at least 6 digits long.');
      return;
    }
    if (newPin !== confirmPin) {
      setError('PINs do not match.');
      return;
    }

    try {
      await rotatePin(newPin);
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        setNewPin('');
        setConfirmPin('');
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rotate PIN.');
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
            <span className={styles.derivingText}>Updating PIN...</span>
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>
              <RefreshCw size={18} color="var(--brand-color, #2563eb)" />
              <span>Change Vault PIN</span>
            </h3>
            <p className={styles.subtitle}>Set a new 6+ digit PIN for your vault</p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            {successMsg ? (
              <div className={`${styles.alertBox} ${styles.alertBoxSuccess}`}>
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>
                  <strong>PIN updated.</strong> You can now unlock your vault with your new PIN.
                </span>
              </div>
            ) : (
              <>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    <span>New 6+ Digit Master PIN *</span>
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={12}
                    className={`${styles.input} ${styles.pinInput}`}
                    placeholder="••••••"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    autoFocus
                    required
                  />
                </div>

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

                {error && (
                  <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
                    <span>{error}</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={successMsg}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={newPin.length < 6 || newPin !== confirmPin || isDeriving || successMsg}
            >
              <KeyRound size={15} />
              <span>Update PIN</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

