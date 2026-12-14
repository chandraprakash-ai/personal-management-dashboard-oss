'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, Trash2, X, Lock, KeyRound, Check } from 'lucide-react';
import styles from '@/app/admin/Admin.module.css';

export type AdminAuthActionType = 'promote_admin' | 'demote_admin' | 'delete_user';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (authConfirmation: string) => Promise<void>;
  actionType: AdminAuthActionType;
  targetUser: {
    id: string;
    fullName: string;
    email: string;
  };
  adminEmail?: string;
  adminProvider?: string;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  actionType,
  targetUser,
  adminEmail = '',
  adminProvider = 'email',
}) => {
  const [authInput, setAuthInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAuthInput('');
      setErrorMsg(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isDelete = actionType === 'delete_user';
  const isPromote = actionType === 'promote_admin';
  const isEmailAdmin = adminProvider === 'email';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authInput.trim()) {
      setErrorMsg(isEmailAdmin ? 'Please enter your administrator password.' : 'Please enter confirmation text.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await onConfirm(authInput.trim());
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalContent}
        style={{ maxWidth: '480px', width: '90%' }}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.modalHeader} style={{ paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isDelete ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                color: isDelete ? '#ef4444' : '#f59e0b',
                flexShrink: 0,
              }}
            >
              {isDelete ? <Trash2 size={20} /> : isPromote ? <ShieldAlert size={20} /> : <Lock size={20} />}
            </div>
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {isDelete
                  ? 'Confirm Account Deletion'
                  : isPromote
                  ? 'Authorize Administrator Promotion'
                  : 'Authorize Privilege Revocation'}
              </h2>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Security Re-Authentication Required
              </div>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeModalBtn}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Summary Card */}
        <div
          style={{
            background: isDelete ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
            border: `1px solid ${isDelete ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
            borderRadius: '8px',
            padding: '12px 14px',
            marginBottom: '1.25rem',
            fontSize: '0.84rem',
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 600, color: isDelete ? '#ef4444' : '#d97706', marginBottom: '4px' }}>
            {isDelete ? 'Destructive Action Notice' : 'Privileged Permission Change'}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>
            {isDelete ? (
              <span>
                Permanently deleting <strong>{targetUser.fullName}</strong> ({targetUser.email}). This purges all resumes, vault documents, and database rows. <strong>This cannot be undone.</strong>
              </span>
            ) : isPromote ? (
              <span>
                Promoting <strong>{targetUser.fullName}</strong> ({targetUser.email}) to Super Administrator. This gives them full access to all tenant records, billing, and system operations.
              </span>
            ) : (
              <span>
                Revoking administrative privileges from <strong>{targetUser.fullName}</strong> ({targetUser.email}). They will return to standard user permissions.
              </span>
            )}
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMsg && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '0.82rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label
              htmlFor="adminAuthInput"
              style={{
                display: 'block',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              {isEmailAdmin ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <KeyRound size={13} />
                  <span>Enter Super Admin Password</span>
                </span>
              ) : (
                <span>
                  Confirm Identity ({adminProvider === 'google' ? 'Google OAuth' : 'SSO'})
                </span>
              )}
            </label>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              {isEmailAdmin ? (
                'Provide your current administrator password to confirm authorization:'
              ) : (
                <>
                  You are signed in via {adminProvider === 'google' ? 'Google' : 'SSO'} as <strong>{adminEmail}</strong>. Type <code>{adminEmail}</code> or <code>CONFIRM</code> to authorize:
                </>
              )}
            </div>

            <input
              id="adminAuthInput"
              type={isEmailAdmin ? 'password' : 'text'}
              autoFocus
              disabled={isSubmitting}
              value={authInput}
              onChange={e => setAuthInput(e.target.value)}
              placeholder={isEmailAdmin ? '••••••••••••' : `Type "${adminEmail}" or "CONFIRM"`}
              className={styles.searchInput}
              style={{ paddingLeft: '12px', width: '100%', fontSize: '0.9rem' }}
            />
          </div>

          {/* Modal Footer Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              className={styles.smallBtn}
              onClick={onClose}
              disabled={isSubmitting}
              style={{ padding: '8px 14px' }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !authInput.trim()}
              className={`${styles.smallBtn} ${isDelete ? styles.dangerBtn : ''}`}
              style={{
                padding: '8px 16px',
                fontWeight: 600,
                background: isDelete ? '#ef4444' : isPromote ? 'var(--brand-color)' : undefined,
                color: '#ffffff',
                border: 'none',
              }}
            >
              {isSubmitting
                ? 'Authenticating...'
                : isDelete
                ? 'Authorize & Delete'
                : isPromote
                ? 'Authorize & Promote'
                : 'Authorize & Revoke'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
