'use client';

import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Sparkles,
  Mail,
  Trash2,
  Copy,
  Check,
  Calendar,
  Clock,
  KeyRound,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  FileText,
  Briefcase,
  Archive,
  FolderGit2,
  AlertTriangle,
} from 'lucide-react';
import { AdminUser, UserRole, PlanTier } from '../types';
import { UserAvatar } from './UserAvatar';
import { AdminAuthModal, AdminAuthActionType } from './AdminAuthModal';
import styles from '@/app/admin/Admin.module.css';

interface UserDetailDrawerProps {
  user: AdminUser | null;
  onClose: () => void;
  onUpdateUser: (
    userId: string,
    updates: { role?: UserRole; plan?: PlanTier; isBeta?: boolean; authConfirmation?: string }
  ) => Promise<void>;
  onDeleteUser: (userId: string, email: string, authConfirmation?: string) => Promise<void>;
  currentAdminId?: string;
  currentAdminEmail?: string;
  currentAdminProvider?: string;
}

type AuthAction =
  | { type: 'promote_admin' | 'demote_admin'; targetRole: UserRole }
  | { type: 'delete_user' }
  | null;

export const UserDetailDrawer: React.FC<UserDetailDrawerProps> = ({
  user,
  onClose,
  onUpdateUser,
  onDeleteUser,
  currentAdminId,
  currentAdminEmail = '',
  currentAdminProvider = 'email',
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [recoveryLink, setRecoveryLink] = useState<string | null>(null);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [showRawMeta, setShowRawMeta] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [pendingAuthAction, setPendingAuthAction] = useState<AuthAction>(null);

  if (!user) return null;

  const isCurrent = user.id === currentAdminId;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyRecovery = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleGenerateRecovery = async () => {
    setIsGeneratingLink(true);
    try {
      const res = await fetch('/api/admin/users/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      });
      const data = await res.json();
      if (res.ok && data.recoveryUrl) {
        setRecoveryLink(data.recoveryUrl);
      } else {
        alert(data.error || 'Failed to generate recovery link');
      }
    } catch (e: any) {
      alert(e.message || 'Error generating link');
    } finally {
      setIsGeneratingLink(false);
    }
  };

  // Regular non-privileged actions (Plan, Beta access)
  const handleAction = async (updates: { role?: UserRole; plan?: PlanTier; isBeta?: boolean }) => {
    setIsUpdating(true);
    try {
      await onUpdateUser(user.id, updates);
    } finally {
      setIsUpdating(false);
    }
  };

  // Privileged actions handled via re-authentication modal
  const handleAuthConfirm = async (authConfirmation: string) => {
    if (!pendingAuthAction) return;

    setIsUpdating(true);
    try {
      if (pendingAuthAction.type === 'promote_admin' || pendingAuthAction.type === 'demote_admin') {
        await onUpdateUser(user.id, {
          role: pendingAuthAction.targetRole,
          authConfirmation,
        });
      } else if (pendingAuthAction.type === 'delete_user') {
        await onDeleteUser(user.id, user.email, authConfirmation);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <div className={styles.modalBackdrop} onClick={onClose}>
        <div
          className={styles.modalContent}
          style={{ maxWidth: '620px', maxHeight: '92vh', overflowY: 'auto' }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className={styles.modalHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <UserAvatar src={user.avatarUrl} name={user.fullName} size={44} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>{user.fullName}</h2>
                  {isCurrent && (
                    <span
                      style={{
                        fontSize: '0.65rem',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(99, 102, 241, 0.12)',
                        color: 'var(--brand-color)',
                        fontWeight: 700,
                      }}
                    >
                      YOU
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{user.email}</div>
              </div>
            </div>

            <button type="button" className={styles.closeModalBtn} onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          {/* User Identity Key Info */}
          <div
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '0.84rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>User UUID:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <code style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{user.id}</code>
                <button
                  type="button"
                  onClick={() => handleCopy(user.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  title="Copy User ID"
                >
                  {copiedId ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Auth Provider:</span>
              <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{user.provider}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Joined ManageMe:</span>
              <span>{new Date(user.createdAt).toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Last Seen:</span>
              <span>{user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleString() : 'Never logged in'}</span>
            </div>
          </div>

          {/* Super-Admin Action Controls */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px' }}>
              Subscription &amp; Privileges
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {/* Plan Switcher */}
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px',
                  background: 'var(--bg-card)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Plan Tier</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className={`${styles.badge} ${user.plan === 'pro' ? styles.badgePro : styles.badgeFree}`}>
                    {user.plan.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={isUpdating}
                    onClick={() => handleAction({ plan: user.plan === 'pro' ? 'free' : 'pro' })}
                  >
                    <Sparkles size={12} color="var(--brand-color)" />
                    <span>{user.plan === 'pro' ? 'Switch to Free' : 'Grant Pro Tier'}</span>
                  </button>
                </div>
              </div>

              {/* Role Switcher (requires authentication) */}
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px',
                  background: 'var(--bg-card)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  System Role (Auth Required)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className={`${styles.badge} ${user.role === 'admin' ? styles.badgeAdmin : styles.badgeUser}`}>
                    {user.role.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={isUpdating || isCurrent}
                    onClick={() =>
                      setPendingAuthAction(
                        user.role === 'admin'
                          ? { type: 'demote_admin', targetRole: 'user' }
                          : { type: 'promote_admin', targetRole: 'admin' }
                      )
                    }
                    title="Requires administrator authentication"
                  >
                    <ShieldCheck size={12} color={user.role === 'admin' ? '#ef4444' : '#10b981'} />
                    <span>{user.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Beta Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                background: 'var(--bg-card)',
              }}
            >
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Beta Features Access</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Enable unreleased preview features for this account
                </div>
              </div>
              <button
                type="button"
                className={styles.smallBtn}
                disabled={isUpdating}
                onClick={() => handleAction({ isBeta: !user.isBeta })}
              >
                {user.isBeta ? 'Disable Beta' : 'Enable Beta'}
              </button>
            </div>
          </div>

          {/* Resource Usage & Plan Limits Monitoring */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                Resource Usage vs Plan Limits
              </h3>
              {user.isOverLimit ? (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#ef4444',
                    background: 'rgba(239, 68, 68, 0.12)',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <AlertTriangle size={12} /> Limit Exceeded
                </span>
              ) : (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#10b981',
                    background: 'rgba(16, 185, 129, 0.1)',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                  }}
                >
                  Within Quota
                </span>
              )}
            </div>

            {/* Over-Limit Bug / Exploit Warning Banner */}
            {user.isOverLimit && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.06)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  marginBottom: '12px',
                  fontSize: '0.8rem',
                  lineHeight: 1.4,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  color: 'var(--text-primary)',
                }}
              >
                <AlertTriangle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#ef4444' }}>Quota Policy Violation Detected:</strong>{' '}
                  This account is on the <strong>{user.plan.toUpperCase()}</strong> plan but has exceeded allowed resource quotas. This may indicate a client-side limit bypass, a system race condition bug, or data retained after a plan downgrade.
                </div>
              </div>
            )}

            {/* 4-Item Usage Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {/* Resumes */}
              {(() => {
                const count = user.usage?.resumes ?? 0;
                const max = user.limits?.maxResumes ?? 2;
                const isOver = count > max;
                const pct = Math.min(100, Math.round((count / max) * 100));
                return (
                  <div
                    style={{
                      border: `1px solid ${isOver ? 'rgba(239, 68, 68, 0.35)' : 'var(--border-subtle)'}`,
                      borderRadius: '8px',
                      padding: '10px 12px',
                      background: isOver ? 'rgba(239, 68, 68, 0.03)' : 'var(--bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} />
                        <span>Resumes</span>
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isOver ? '#ef4444' : 'var(--text-primary)' }}>
                        {count} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/ {max}</span>
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '5px', borderRadius: '9999px', background: 'var(--bg-input)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : 'var(--brand-color)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                    </div>
                    {isOver && <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 600 }}>+{count - max} over limit!</div>}
                  </div>
                );
              })()}

              {/* Jobs */}
              {(() => {
                const count = user.usage?.jobs ?? 0;
                const max = user.limits?.maxJobs ?? 15;
                const isOver = count > max;
                const pct = Math.min(100, Math.round((count / max) * 100));
                return (
                  <div
                    style={{
                      border: `1px solid ${isOver ? 'rgba(239, 68, 68, 0.35)' : 'var(--border-subtle)'}`,
                      borderRadius: '8px',
                      padding: '10px 12px',
                      background: isOver ? 'rgba(239, 68, 68, 0.03)' : 'var(--bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Briefcase size={14} />
                        <span>Job Tracker</span>
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isOver ? '#ef4444' : 'var(--text-primary)' }}>
                        {count} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/ {max}</span>
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '5px', borderRadius: '9999px', background: 'var(--bg-input)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : 'var(--brand-color)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                    </div>
                    {isOver && <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 600 }}>+{count - max} over limit!</div>}
                  </div>
                );
              })()}

              {/* Vault Docs */}
              {(() => {
                const count = user.usage?.vaultDocs ?? 0;
                const max = user.limits?.maxVaultDocuments ?? 5;
                const isOver = count > max;
                const pct = Math.min(100, Math.round((count / max) * 100));
                return (
                  <div
                    style={{
                      border: `1px solid ${isOver ? 'rgba(239, 68, 68, 0.35)' : 'var(--border-subtle)'}`,
                      borderRadius: '8px',
                      padding: '10px 12px',
                      background: isOver ? 'rgba(239, 68, 68, 0.03)' : 'var(--bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Archive size={14} />
                        <span>Vault Docs</span>
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isOver ? '#ef4444' : 'var(--text-primary)' }}>
                        {count} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/ {max}</span>
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '5px', borderRadius: '9999px', background: 'var(--bg-input)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : 'var(--brand-color)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                    </div>
                    {isOver && <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 600 }}>+{count - max} over limit!</div>}
                  </div>
                );
              })()}

              {/* Projects */}
              {(() => {
                const count = user.usage?.projects ?? 0;
                const max = user.limits?.maxProjects ?? 3;
                const isOver = count > max;
                const pct = Math.min(100, Math.round((count / max) * 100));
                return (
                  <div
                    style={{
                      border: `1px solid ${isOver ? 'rgba(239, 68, 68, 0.35)' : 'var(--border-subtle)'}`,
                      borderRadius: '8px',
                      padding: '10px 12px',
                      background: isOver ? 'rgba(239, 68, 68, 0.03)' : 'var(--bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FolderGit2 size={14} />
                        <span>Projects</span>
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isOver ? '#ef4444' : 'var(--text-primary)' }}>
                        {count} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/ {max}</span>
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '5px', borderRadius: '9999px', background: 'var(--bg-input)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : 'var(--brand-color)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                    </div>
                    {isOver && <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 600 }}>+{count - max} over limit!</div>}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Security & Access Actions */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px' }}>
              Account Security Operations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* Generate Password Reset Link */}
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px',
                  background: 'var(--bg-card)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: recoveryLink ? '10px' : '0',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <KeyRound size={14} />
                      <span>Password Recovery</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Generate a direct password reset URL for this user
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={isGeneratingLink}
                    onClick={handleGenerateRecovery}
                  >
                    <span>{isGeneratingLink ? 'Generating...' : 'Generate Reset Link'}</span>
                  </button>
                </div>

                {recoveryLink && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'var(--bg-input)',
                      padding: '8px',
                      borderRadius: '6px',
                    }}
                  >
                    <input
                      type="text"
                      readOnly
                      value={recoveryLink}
                      style={{
                        flex: 1,
                        border: 'none',
                        background: 'none',
                        fontSize: '0.75rem',
                        fontFamily: 'monospace',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <button
                      type="button"
                      className={styles.smallBtn}
                      onClick={() => handleCopyRecovery(recoveryLink)}
                    >
                      {copiedLink ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                      <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Collapsible Raw Metadata */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setShowRawMeta(!showRawMeta)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                padding: '4px 0',
              }}
            >
              {showRawMeta ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <span>Inspect Raw Metadata JSON</span>
            </button>

            {showRawMeta && (
              <pre
                style={{
                  marginTop: '8px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '0.78rem',
                  fontFamily: 'monospace',
                  overflowX: 'auto',
                  maxHeight: '220px',
                }}
              >
                {JSON.stringify({ user_metadata: user.rawUserMetadata, app_metadata: user.rawAppMetadata }, null, 2)}
              </pre>
            )}
          </div>

          {/* Danger Zone (requires authentication) */}
          {!isCurrent && (
            <div
              style={{
                border: '1px solid rgba(239, 68, 68, 0.25)',
                background: 'rgba(239, 68, 68, 0.04)',
                borderRadius: '8px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ef4444' }}>
                  Permanently Delete User (Auth Required)
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Purge account, Cloudinary resumes, and database records
                </div>
              </div>
              <button
                type="button"
                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                disabled={isUpdating}
                onClick={() => setPendingAuthAction({ type: 'delete_user' })}
                title="Requires administrator authentication"
              >
                <Trash2 size={13} />
                <span>Delete Account</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Security Re-Authentication Modal */}
      {pendingAuthAction && (
        <AdminAuthModal
          isOpen={Boolean(pendingAuthAction)}
          onClose={() => setPendingAuthAction(null)}
          onConfirm={handleAuthConfirm}
          actionType={pendingAuthAction.type}
          targetUser={{
            id: user.id,
            fullName: user.fullName,
            email: user.email,
          }}
          adminEmail={currentAdminEmail}
          adminProvider={currentAdminProvider}
        />
      )}
    </>
  );
};
