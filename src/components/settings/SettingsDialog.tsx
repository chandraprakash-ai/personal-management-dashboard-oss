'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  User,
  Settings as SettingsIcon,
  CreditCard,
  Palette,
  CheckSquare,
  CloudDownload,
  FileText,
  Plus,
  Check,
  AlertCircle,
  Upload,
  Lock,
  Trash2,
  ExternalLink,
  Shield,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  LifeBuoy,
} from 'lucide-react';
import styles from './SettingsDialog.module.css';
import { useProfile } from '@/context/ProfileContext';
import { useTheme, ThemeId } from '@/context/ThemeContext';
import { usePlan } from '@/features/plans/context/PlanContext';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { useProjects } from '@/features/projects/context/ProjectsContext';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { DeleteAccountModal } from './DeleteAccountModal';
import {
  useVault,
  VaultResetModal,
  VaultSetupModal,
  VaultUnlockModal,
  VaultRecoveryModal,
  PinRotationModal,
} from '@/features/vault';

export type SettingsTabId = 'account' | 'general' | 'vault' | 'subscription' | 'theme' | 'productivity' | 'backups' | 'legal';

interface SettingsDialogProps {
  isModal?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  initialTab?: SettingsTabId;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  isModal = true,
  isOpen = true,
  onClose,
  initialTab = 'account',
}) => {
  const { profile, updateProfile, updateAvatar } = useProfile();
  const { theme, setTheme, availableThemes } = useTheme();
  const {
    plan,
    tier,
    subscriptionStatus,
    trialEndsAt,
    hasUsedTrial,
    resumeLimit,
    jobLimit,
    projectLimit,
    vaultItemLimit,
    openUpgradeModal,
  } = usePlan();
  const { jobs } = useJobs();
  const { resumes } = useResumes();
  const { projects } = useProjects();

  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [email, setEmail] = useState(profile.email || '');

  // Password update form state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // General tab fields
  const [targetRole, setTargetRole] = useState(profile.targetRole || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [location, setLocation] = useState(profile.location || '');
  const [portfolioUrl, setPortfolioUrl] = useState(profile.portfolioUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl || '');
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl || '');
  const [targetSalary, setTargetSalary] = useState(profile.targetSalary || '');

  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isVaultResetModalOpen, setIsVaultResetModalOpen] = useState(false);
  const [isVaultSetupOpen, setIsVaultSetupOpen] = useState(false);
  const [isVaultUnlockOpen, setIsVaultUnlockOpen] = useState(false);
  const [isVaultRecoveryOpen, setIsVaultRecoveryOpen] = useState(false);
  const [isVaultRotatePinOpen, setIsVaultRotatePinOpen] = useState(false);
  const [isEmailProvider, setIsEmailProvider] = useState(true);

  const {
    isUnlocked: isVaultUnlocked,
    isLocked: isVaultLocked,
    isUninitialized: isVaultUninitialized,
    idleSecondsRemaining: vaultIdleSeconds,
    decryptedItems: vaultDecryptedItems,
    lockVault,
  } = useVault();

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
    
    // Determine provider for deletion logic
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        const user = data.user;
        if (user) {
          const emailProv = user.app_metadata?.provider === 'email' || 
                            !user.app_metadata?.provider ||
                            user.identities?.some((i: any) => i.provider === 'email');
          setIsEmailProvider(!!emailProv);
        }
      });
    }
  }, [initialTab]);

  useEffect(() => {
    setFullName(profile.fullName || '');
    setEmail(profile.email || '');
    setTargetRole(profile.targetRole || '');
    setBio(profile.bio || '');
    setLocation(profile.location || '');
    setPortfolioUrl(profile.portfolioUrl || '');
    setLinkedinUrl(profile.linkedinUrl || '');
    setGithubUrl(profile.githubUrl || '');
    setTargetSalary(profile.targetSalary || '');
  }, [profile]);

  if (isModal && !isOpen) return null;

  const tabs: { id: SettingsTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'account', label: 'Account', icon: <User size={16} strokeWidth={1.5} /> },
    { id: 'general', label: 'General', icon: <SettingsIcon size={16} strokeWidth={1.5} /> },
    { id: 'vault', label: 'Credential Vault', icon: <ShieldCheck size={16} strokeWidth={1.5} /> },
    { id: 'theme', label: 'Theme', icon: <Palette size={16} strokeWidth={1.5} /> },
    { id: 'productivity', label: 'Productivity', icon: <CheckSquare size={16} strokeWidth={1.5} /> },
    { id: 'backups', label: 'Backups', icon: <CloudDownload size={16} strokeWidth={1.5} /> },
    { id: 'legal', label: 'Legal & Privacy', icon: <FileText size={16} strokeWidth={1.5} /> },
  ];

  const filteredTabs = tabs.filter(t =>
    t.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      setStatus({ type: 'error', message: 'Photo must be under 4MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      await updateAvatar(result);
      setStatus({ type: 'success', message: 'Profile photo updated!' });
      setTimeout(() => setStatus(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async () => {
    await updateAvatar(null);
    setStatus({ type: 'success', message: 'Photo removed.' });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleSaveAccount = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setStatus(null);

    try {
      await updateProfile({
        fullName: fullName.trim(),
        targetRole,
        bio,
        location,
        portfolioUrl,
        linkedinUrl,
        githubUrl,
        targetSalary,
      });

      setStatus({ type: 'success', message: 'Account details saved successfully!' });
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Failed to save changes.' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setStatus(null), 3500);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setStatus({ type: 'error', message: 'Password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'Passwords do not match.' });
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Supabase client unavailable.');

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
      setStatus({ type: 'success', message: 'Password updated successfully!' });
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Failed to update password.' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setStatus(null), 3500);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleteModalOpen(true);
  };

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      user: { email, profile },
      jobs,
      resumes,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manageme-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const headers = ['Company', 'Role', 'Status', 'Location', 'Salary', 'Date Applied', 'Resume Used', 'Notes'];
    const rows = jobs.map(j => [
      `"${(j.company || '').replace(/"/g, '""')}"`,
      `"${(j.role || '').replace(/"/g, '""')}"`,
      `"${j.status}"`,
      `"${(j.location || '').replace(/"/g, '""')}"`,
      `"${(j.salary || '').replace(/"/g, '""')}"`,
      `"${j.dateApplied || ''}"`,
      `"${(j.resumeUsed || '').replace(/"/g, '""')}"`,
      `"${(j.notes || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manageme-jobs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const initial = (fullName || email || 'U').charAt(0).toUpperCase();

  const content = (
    <div className={isModal ? styles.modalWindow : styles.pageWindow}>
      {/* Hidden File Input for Avatar */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Left Sidebar */}
      <aside className={styles.leftSidebar}>
        <div className={styles.settingsTitle}>Settings</div>

        <div className={styles.searchContainer}>
          <Search size={14} strokeWidth={1.5} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <ul className={styles.tabsList}>
          {filteredTabs.map(t => (
            <li key={t.id}>
              <button
                type="button"
                className={`${styles.tabItem} ${activeTab === t.id ? styles.tabItemActive : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <span className={styles.tabIcon}>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className={styles.addTeamBtn}
          onClick={() => setActiveTab('subscription')}
        >
          <Plus size={14} strokeWidth={1.5} />
          <span>Add team</span>
        </button>
      </aside>

      {/* Right Content Pane */}
      <main className={styles.rightPane}>
        {/* Header */}
        <div className={styles.contentHeader}>
          <h2 className={styles.contentTitle}>
            {tabs.find(t => t.id === activeTab)?.label || 'Settings'}
          </h2>
          {isModal && onClose && (
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close Settings"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className={styles.contentBody}>
          {status && (
            <div className={status.type === 'success' ? styles.alertSuccess : styles.alertError}>
              {status.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
              <span>{status.message}</span>
            </div>
          )}

          {/* TAB 1: ACCOUNT (Exact Match to Todoist Image 1) */}
          {activeTab === 'account' && (
            <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Plan Row */}
              <div className={styles.planRow}>
                <div>
                  <div className={styles.sectionLabel}>Plan</div>
                  <div className={styles.planName}>{plan.name}</div>
                </div>
                <button
                  type="button"
                  className={styles.managePlanBtn}
                  onClick={() => setActiveTab('subscription')}
                >
                  Manage plan
                </button>
              </div>

              {/* Photo Section */}
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Photo</div>
                <div className={styles.photoRow}>
                  {profile.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={profile.avatarUrl}
                      alt={fullName}
                      className={styles.avatarLarge}
                    />
                  ) : (
                    <div className={styles.avatarLargeFallback}>
                      {initial}
                    </div>
                  )}
                  <div className={styles.photoActions}>
                    <div className={styles.photoButtons}>
                      <button
                        type="button"
                        className={styles.btnPrimaryOutline}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Change photo
                      </button>
                      {profile.avatarUrl && (
                        <button
                          type="button"
                          className={styles.btnRemovePhoto}
                          onClick={handleRemovePhoto}
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                    <div className={styles.sectionSubtext}>
                      Pick a photo up to 4MB. Your avatar photo will be public.
                    </div>
                  </div>
                </div>
              </div>

              {/* Name Section with 24/255 character counter */}
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Name</div>
                <div className={styles.inputWithCounter}>
                  <input
                    type="text"
                    value={fullName}
                    maxLength={255}
                    onChange={e => setFullName(e.target.value)}
                    className={styles.textInput}
                    placeholder="Enter your name"
                  />
                  <span className={styles.charCounter}>
                    {fullName.length}/255
                  </span>
                </div>
              </div>

              {/* Email Section */}
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Email</div>
                <div className={styles.emailValue}>{email || 'No email registered'}</div>
                <button
                  type="button"
                  className={styles.btnPrimaryOutline}
                  style={{ width: 'fit-content' }}
                  onClick={() => alert('To update your email, please update your Supabase Auth credentials or contact support.')}
                >
                  Change email
                </button>
              </div>

              {/* Password Section */}
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Password</div>
                {!showPasswordForm ? (
                  <button
                    type="button"
                    className={styles.btnPrimaryOutline}
                    style={{ width: 'fit-content' }}
                    onClick={() => setShowPasswordForm(true)}
                  >
                    Change password
                  </button>
                ) : (
                  <div className={styles.passwordExpandBox}>
                    <input
                      type="password"
                      placeholder="New password (min. 6 chars)"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className={styles.textInput}
                    />
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className={styles.textInput}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={handleUpdatePassword}
                        className={styles.saveButton}
                        disabled={isSaving}
                      >
                        Save password
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPasswordForm(false)}
                        className={styles.btnPrimaryOutline}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Danger Zone: Delete Account */}
              <div className={styles.settingSection} style={{ marginTop: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
                <div className={styles.sectionLabel} style={{ color: '#ef4444' }}>Danger Zone</div>
                <div className={styles.sectionSubtext} style={{ marginBottom: '12px' }}>
                  Permanently delete your account and all associated data. This action cannot be undone.
                </div>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className={styles.saveButton}
                  style={{ background: '#ef4444', color: '#fff' }}
                  disabled={isSaving}
                >
                  Delete Account
                </button>
              </div>

              {/* Connected Accounts */}
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Connected accounts</div>
                <div className={styles.sectionSubtext}>
                  Log in to ManageMe with your Google, GitHub, or Email account.
                </div>
                <div className={styles.connectedBadge}>
                  <Shield size={14} />
                  <span>Email &amp; Social Provider Connected</span>
                </div>
              </div>

              {/* Save Button */}
              <div style={{ paddingTop: '12px' }}>
                <button
                  type="submit"
                  className={styles.saveButton}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving changes...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: GENERAL (Career Profile & Details) */}
          {activeTab === 'general' && (
            <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Target Job Role</div>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className={styles.textInput}
                />
              </div>

              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Bio / Summary</div>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="A short summary for your applications..."
                  className={styles.textInput}
                  style={{ height: '80px', padding: '10px', resize: 'vertical' }}
                />
              </div>

              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Location</div>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className={styles.textInput}
                />
              </div>

              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Portfolio URL</div>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={e => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.com"
                  className={styles.textInput}
                />
              </div>

              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>LinkedIn URL</div>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={e => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className={styles.textInput}
                />
              </div>

              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>GitHub URL</div>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className={styles.textInput}
                />
              </div>

              <div>
                <button type="submit" className={styles.saveButton} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save preferences'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: THEME (Interactive Multi-Theme Selector) */}
          {activeTab === 'theme' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div className={styles.sectionSubtext}>
                  Choose your preferred visual atmosphere. ManageMe will remember your choice across devices.
                </div>
                <a
                  href="/theme-tester"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--brand-color, #3368A0)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    textDecoration: 'none',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: 'var(--brand-color-light, #C8DFDB)',
                  }}
                >
                  <span>Open Theme Tester Studio ↗</span>
                </a>
              </div>

              <div className={styles.themeGrid}>
                {availableThemes.map(t => {
                  const isActive = theme === t.id;
                  return (
                    <div
                      key={t.id}
                      className={`${styles.themeCard} ${isActive ? styles.themeCardActive : ''}`}
                      onClick={() => setTheme(t.id as ThemeId)}
                    >
                      {/* Visual Preview */}
                      <div
                        className={styles.themeCardPreview}
                        style={{ background: t.colors.bg }}
                      >
                        {/* Fake Sidebar */}
                        <div
                          className={styles.themePreviewSidebar}
                          style={{
                            background: t.colors.sidebar,
                            borderColor: t.colors.border,
                          }}
                        >
                          <div className={styles.themePreviewSidebarItem} />
                          <div
                            className={styles.themePreviewSidebarItem}
                            style={{ background: t.colors.accent, opacity: 0.8 }}
                          />
                          <div className={styles.themePreviewSidebarItem} />
                        </div>

                        {/* Fake Content Area */}
                        <div
                          className={styles.themePreviewContent}
                          style={{
                            background: '#ffffff',
                            borderColor: t.colors.border,
                          }}
                        >
                          <div
                            className={styles.themePreviewHeader}
                            style={{ background: t.colors.text, opacity: 0.7 }}
                          />
                          <div
                            style={{
                              height: '4px',
                              width: '80%',
                              borderRadius: '2px',
                              background: t.colors.border,
                            }}
                          />
                          <div
                            className={styles.themePreviewButton}
                            style={{ background: t.colors.accent }}
                          />
                        </div>
                      </div>

                      {/* Card Info */}
                      <div className={styles.themeCardInfo}>
                        <div className={styles.themeCardHeader}>
                          <span className={styles.themeCardName}>{t.name}</span>
                          {isActive && <Check size={16} color="var(--brand-color)" />}
                        </div>
                        <span className={styles.themeCardDesc}>{t.description}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: PRODUCTIVITY */}
          {activeTab === 'productivity' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className={styles.sectionLabel}>Application Metrics</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Total Jobs Tracked</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{jobs.length}</div>
                </div>
                <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Resume Versions</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{resumes.length}</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: BACKUPS */}
          {activeTab === 'backups' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Export Data</div>
                <div className={styles.sectionSubtext}>
                  Download an offline snapshot of your job applications, profile details, and resume metadata.
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button type="button" onClick={handleExportJSON} className={styles.saveButton}>
                    Export JSON
                  </button>
                  <button type="button" onClick={handleExportCSV} className={styles.btnPrimaryOutline}>
                    Export CSV (Spreadsheet)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: LEGAL */}
          {activeTab === 'legal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.sectionLabel}>Legal Policies</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link
                  href="/privacy"
                  className={styles.btnPrimaryOutline}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', width: 'fit-content' }}
                >
                  <span>Privacy Policy</span>
                  <ExternalLink size={14} />
                </Link>
                <Link
                  href="/terms"
                  className={styles.btnPrimaryOutline}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', width: 'fit-content' }}
                >
                  <span>Terms of Service</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          )}

          {/* TAB: CREDENTIAL VAULT */}
          {activeTab === 'vault' && (
            <div className={styles.accountForm}>
              <div className={styles.settingSection}>
                <div className={styles.sectionLabel}>Vault Status</div>
                <div className={styles.sectionSubtext}>
                  {isVaultUnlocked
                    ? `Unlocked • ${vaultDecryptedItems.size} items • Auto-locks in ${Math.floor(vaultIdleSeconds / 60)}m ${vaultIdleSeconds % 60 < 10 ? '0' : ''}${vaultIdleSeconds % 60}s`
                    : isVaultLocked
                    ? 'Locked • Enter your PIN to view or save project credentials (auto-locks after 5m idle)'
                    : 'Not Set Up • Create a 6+ digit PIN to protect your project credentials'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                  {isVaultUnlocked ? (
                    <button
                      type="button"
                      className={styles.btnPrimaryOutline}
                      onClick={lockVault}
                    >
                      <Lock size={14} />
                      <span>Lock Vault Now</span>
                    </button>
                  ) : isVaultLocked ? (
                    <button
                      type="button"
                      className={styles.saveButton}
                      onClick={() => setIsVaultUnlockOpen(true)}
                    >
                      <KeyRound size={14} />
                      <span>Unlock Vault</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.saveButton}
                      onClick={() => setIsVaultSetupOpen(true)}
                    >
                      <ShieldCheck size={14} />
                      <span>Set Up Vault</span>
                    </button>
                  )}
                </div>
              </div>

              {isVaultUnlocked && (
                <div className={styles.settingSection}>
                  <div className={styles.sectionLabel}>Change Vault PIN</div>
                  <div className={styles.sectionSubtext}>
                    Update your PIN without affecting your saved credentials.
                  </div>
                  <button
                    type="button"
                    className={styles.btnPrimaryOutline}
                    style={{ width: 'fit-content' }}
                    onClick={() => setIsVaultRotatePinOpen(true)}
                  >
                    <RefreshCw size={14} />
                    <span>Change PIN</span>
                  </button>
                </div>
              )}

              {isVaultLocked && (
                <div className={styles.settingSection}>
                  <div className={styles.sectionLabel}>Recover Access</div>
                  <div className={styles.sectionSubtext}>
                    Forgot your PIN? Use your 12-word recovery phrase to restore access and set a new PIN.
                  </div>
                  <button
                    type="button"
                    className={styles.btnPrimaryOutline}
                    style={{ width: 'fit-content' }}
                    onClick={() => setIsVaultRecoveryOpen(true)}
                  >
                    <LifeBuoy size={14} />
                    <span>Recover with Phrase</span>
                  </button>
                </div>
              )}

              {!isVaultUninitialized && (
                <div className={styles.settingSection} style={{ marginTop: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
                  <div className={styles.sectionLabel} style={{ color: '#ef4444' }}>Reset &amp; Wipe Vault</div>
                  <div className={styles.sectionSubtext}>
                    Permanently delete your vault keys and all saved items so you can start fresh with a new PIN.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsVaultResetModalOpen(true)}
                    className={styles.btnPrimaryOutline}
                    style={{ borderColor: '#ef4444', color: '#ef4444', width: 'fit-content' }}
                  >
                    <Trash2 size={14} />
                    <span>Reset &amp; Wipe Vault</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <DeleteAccountModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        isEmailProvider={isEmailProvider} 
      />

      <VaultSetupModal
        isOpen={isVaultSetupOpen}
        onClose={() => setIsVaultSetupOpen(false)}
      />

      <VaultUnlockModal
        isOpen={isVaultUnlockOpen}
        onClose={() => setIsVaultUnlockOpen(false)}
        onOpenRecovery={() => setIsVaultRecoveryOpen(true)}
      />

      <VaultRecoveryModal
        isOpen={isVaultRecoveryOpen}
        onClose={() => setIsVaultRecoveryOpen(false)}
      />

      <PinRotationModal
        isOpen={isVaultRotatePinOpen}
        onClose={() => setIsVaultRotatePinOpen(false)}
      />

      <VaultResetModal
        isOpen={isVaultResetModalOpen}
        onClose={() => setIsVaultResetModalOpen(false)}
        onResetComplete={() => {
          setStatus({ type: 'success', message: 'Vault wiped cleanly. You can now set up a new vault PIN.' });
          setTimeout(() => setStatus(null), 4000);
          setIsVaultSetupOpen(true);
        }}
      />
    </div>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
};
