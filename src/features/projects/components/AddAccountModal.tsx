'use client';

import React, { useState } from 'react';
import { X, Sparkles, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useVault, VaultUnlockModal, VaultSetupModal } from '@/features/vault';
import { usePlan } from '@/features/plans/context/PlanContext';
import styles from './AddAccountModal.module.css';

interface AddAccountModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({ projectId, isOpen, onClose }) => {
  const { isUnlocked, isUninitialized, saveVaultItem, decryptedItems } = useVault();
  const { canAddMoreVaultItems, vaultItemLimit, plan, openUpgradeModal } = usePlan();

  const [role, setRole] = useState('Admin User');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  if (!isOpen) return null;

  const rolePresets = ['Admin User', 'Standard Tester', 'Read-Only Auditor', 'Customer Persona', 'VIP Client'];

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*';
    let generated = '';
    for (let i = 0; i < 16; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generated);
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !role.trim() || isSaving) return;
    if (!isUnlocked) {
      setError('Please unlock or set up your Zero-Knowledge Vault before saving credentials.');
      return;
    }
    if (!canAddMoreVaultItems(decryptedItems.size)) {
      onClose();
      openUpgradeModal(`You've reached your ${plan.name} limit of ${vaultItemLimit} vault credentials. Upgrade to add more.`);
      return;
    }

    setIsSaving(true);
    setError(null);
    const payload = {
      role: role.trim(),
      email: email.trim(),
      password: password.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      await saveVaultItem({
        projectId,
        itemType: 'demo_persona',
        title: role.trim(),
        payload,
      });

      // Reset and close
      setRole('Admin User');
      setEmail('');
      setPassword('');
      setNotes('');
      setShowPassword(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encrypt and save account.');
    } finally {
      setIsSaving(false);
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
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h3 className={styles.title}>Add Test Account / Demo User</h3>
            <p className={styles.subtitle}>Store testing credentials safely for development &amp; walkthroughs.</p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {isUnlocked ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#059669', background: 'rgba(16, 185, 129, 0.08)', padding: '6px 12px', borderRadius: '6px' }}>
              <ShieldCheck size={14} />
              <span>Vault unlocked</span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#d97706', background: 'rgba(245, 158, 11, 0.08)', padding: '6px 12px', borderRadius: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={14} />
                <span>Vault is {isUninitialized ? 'uninitialized' : 'locked'}</span>
              </div>
              <button
                type="button"
                onClick={() => (isUninitialized ? setIsSetupOpen(true) : setIsUnlockOpen(true))}
                style={{ background: 'none', border: 'none', color: 'var(--brand-color, #2563eb)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                {isUninitialized ? 'Set Up Vault' : 'Unlock Now'}
              </button>
            </div>
          )}

          {/* Persona / Role */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Persona / Role Label *</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Admin User, QA Tester, Customer Persona"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
            <div className={styles.presetsRow}>
              {rolePresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={styles.presetChip}
                  onClick={() => setRole(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Email / Username */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Email / Username *</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. admin@demo.internal or test_user_01"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className={styles.formGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>Password</label>
              <button
                type="button"
                className={styles.generateBtn}
                onClick={generatePassword}
              >
                <Sparkles size={12} />
                <span>Generate Strong</span>
              </button>
            </div>
            <div className={styles.inputWrap}>
              <input
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Enter password or click Generate"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Notes / Permissions */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Access Notes / Permissions</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Full admin panel privileges, bypass MFA"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ fontSize: '0.78rem', color: '#dc2626', background: 'rgba(239, 68, 68, 0.08)', padding: '8px 12px', borderRadius: '6px' }}>
              {error}
            </div>
          )}

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={!isUnlocked || !email.trim() || !role.trim() || isSaving}>
              {isSaving ? 'Encrypting & Saving...' : 'Save Account'}
            </button>
          </div>
        </form>
      </div>

      <VaultUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
      />

      <VaultSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
      />
    </div>
  );
};
