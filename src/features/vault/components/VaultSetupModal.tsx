'use client';

import React, { useState } from 'react';
import { ShieldCheck, X, Copy, Check, AlertTriangle, KeyRound, ArrowRight } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import styles from './VaultModals.module.css';

interface VaultSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const VaultSetupModal: React.FC<VaultSetupModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const { initializeVault, completeVaultSetup, isDeriving } = useVault();

  const [step, setStep] = useState<'pin' | 'mnemonic'>('pin');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [generatedMnemonic, setGeneratedMnemonic] = useState<string>('');
  const [hasCopied, setHasCopied] = useState(false);
  const [hasConfirmedBackup, setHasConfirmedBackup] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin.length < 6) {
      setError('PIN must be at least 6 digits long.');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs do not match. Please re-enter carefully.');
      return;
    }

    try {
      const { mnemonic } = await initializeVault(pin);
      setPin('');
      setConfirmPin('');
      setGeneratedMnemonic(mnemonic);
      setStep('mnemonic');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize vault');
    }
  };

  const handleClose = () => {
    setPin('');
    setConfirmPin('');
    setGeneratedMnemonic('');
    setHasCopied(false);
    setHasConfirmedBackup(false);
    setStep('pin');
    setError(null);
    onClose();
  };

  const handleCopyMnemonic = async () => {
    try {
      await navigator.clipboard.writeText(generatedMnemonic);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
    } catch {
      setError('Failed to copy to clipboard.');
    }
  };

  const handleFinish = () => {
    if (!hasConfirmedBackup) return;
    completeVaultSetup();
    handleClose();
    if (onComplete) onComplete();
  };

  const words = generatedMnemonic.split(' ').filter(Boolean);

  return (
    <div className={styles.backdrop} onClick={handleClose}>
      <div 
        className={styles.modal} 
        onClick={(e) => e.stopPropagation()} 
        role="dialog" 
        aria-modal="true"
      >
        {isDeriving && (
          <div className={styles.derivingOverlay}>
            <div className={styles.spinner} />
            <span className={styles.derivingText}>Setting up your vault...</span>
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>
              <ShieldCheck size={20} color="#10b981" />
              <span>{step === 'pin' ? 'Set Up Credential Vault' : 'Save Your Recovery Phrase'}</span>
            </h3>
            <p className={styles.subtitle}>
              {step === 'pin' 
                ? 'Create a 6+ digit PIN to protect your saved credentials'
                : '12-word backup phrase in case you forget your PIN'}
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        {step === 'pin' ? (
          <form onSubmit={handlePinSubmit}>
            <div className={styles.body}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <span>Enter 6+ Digit Master PIN *</span>
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={12}
                  className={`${styles.input} ${styles.pinInput}`}
                  placeholder="••••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  required
                />
                <span className={styles.hint}>Used to quickly unlock your vault on this device.</span>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <span>Confirm Master PIN *</span>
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
            </div>

            <div className={styles.actions}>
              <button type="button" className={styles.cancelBtn} onClick={handleClose}>
                Cancel
              </button>
              <button 
                type="submit" 
                className={styles.submitBtn}
                disabled={pin.length < 6 || pin !== confirmPin || isDeriving}
              >
                <span>Continue to Backup Phrase</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className={styles.body}>
              <div className={`${styles.alertBox} ${styles.alertBoxWarning}`}>
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Write this phrase down and store it offline.</strong> If you ever forget your PIN, this is the <em>only</em> way to unwrap your Master Key and recover your credentials.
                </span>
              </div>

              <div className={styles.mnemonicGrid}>
                {words.map((word, idx) => (
                  <div key={idx} className={styles.mnemonicWord}>
                    <span className={styles.mnemonicWordNumber}>{idx + 1}.</span>
                    <span className={styles.mnemonicWordText}>{word}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={handleCopyMnemonic}
                >
                  {hasCopied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  <span>{hasCopied ? 'Copied to Clipboard!' : 'Copy Recovery Phrase'}</span>
                </button>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '2px' }}
                  checked={hasConfirmedBackup}
                  onChange={(e) => setHasConfirmedBackup(e.target.checked)}
                />
                <span>I have safely written down or backed up my 12-word recovery phrase. I understand ManageMe cannot restore my vault if lost.</span>
              </label>

              {error && (
                <div className={`${styles.alertBox} ${styles.alertBoxDanger}`}>
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.submitBtn}
                disabled={!hasConfirmedBackup}
                onClick={handleFinish}
              >
                <KeyRound size={15} />
                <span>Finish &amp; Enter Vault</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

