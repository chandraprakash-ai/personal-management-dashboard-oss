'use client';

import React, { useState } from 'react';
import styles from './DeleteAccountModal.module.css';
import { X, AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEmailProvider: boolean;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  isEmailProvider,
}) => {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [phrase, setPhrase] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSendCode = async () => {
    setIsSendingCode(true);
    setError('');
    try {
      const res = await fetch('/api/account/send-code', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send code.');
      setCodeSent(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (phrase !== 'delete my account') {
      setError('Please type the exact phrase to confirm.');
      return;
    }

    if (isEmailProvider && !password) {
      setError('Please enter your password.');
      return;
    }

    if (!isEmailProvider && !code) {
      setError('Please enter the confirmation code sent to your email.');
      return;
    }

    setIsDeleting(true);
    try {
      const payload: any = { password, code };
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete account.');
      }

      // Successful deletion. Redirect to login with deleted notice.
      if (typeof window !== 'undefined') {
        localStorage.clear();
        window.location.href = '/login?deleted=1';
      }
    } catch (err: any) {
      setError(err.message);
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>Delete Account</h2>
          <button className={styles.closeBtn} onClick={onClose} disabled={isDeleting}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleDelete}>
          <div className={styles.content}>
            <div className={styles.warningBox}>
              <p>
                <strong>Warning:</strong> This will permanently delete your account, jobs, resumes, and all associated data. This action cannot be undone.
              </p>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {isEmailProvider ? (
              <div className={styles.inputGroup}>
                <label htmlFor="password">Confirm your password</label>
                <input
                  id="password"
                  type="password"
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your current password"
                  disabled={isDeleting}
                />
              </div>
            ) : (
              <div className={styles.inputGroup}>
                <label htmlFor="code">Confirmation Code</label>
                <div className={styles.codeGroup}>
                  <input
                    id="code"
                    type="text"
                    className={styles.input}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="6-digit code"
                    maxLength={6}
                    disabled={isDeleting}
                  />
                  <button
                    type="button"
                    className={styles.sendCodeBtn}
                    onClick={handleSendCode}
                    disabled={isSendingCode || codeSent || isDeleting}
                  >
                    {isSendingCode ? 'Sending...' : codeSent ? 'Sent!' : 'Send Code'}
                  </button>
                </div>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label htmlFor="phrase">
                Type <strong>delete my account</strong> to confirm
              </label>
              <input
                id="phrase"
                type="text"
                className={styles.input}
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="delete my account"
                disabled={isDeleting}
              />
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.deleteBtn}
              disabled={isDeleting || phrase !== 'delete my account' || (isEmailProvider ? !password : !code)}
            >
              {isDeleting ? 'Deleting...' : 'Permanently Delete'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
