'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useProjects } from '../context/ProjectsContext';
import { useVault } from '@/features/vault';
import { usePlan } from '@/features/plans/context/PlanContext';
import { ServiceCategory, ProjectService } from '../types';
import styles from './AddServiceModal.module.css';

interface AddServiceModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  serviceToEdit?: ProjectService | null;
}

export const AddServiceModal: React.FC<AddServiceModalProps> = ({ 
  projectId, 
  isOpen, 
  onClose,
  serviceToEdit
}) => {
  const { addService, updateService } = useProjects();
  const { isUnlocked, saveVaultItem, decryptedItems } = useVault();
  const { canAddMoreVaultItems, vaultItemLimit, plan, openUpgradeModal } = usePlan();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('hosting');
  const [email, setEmail] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (serviceToEdit) {
      setName(serviceToEdit.name || '');
      setCategory(serviceToEdit.category || 'hosting');
      setEmail(serviceToEdit.email || '');
      setUrl(serviceToEdit.url || '');
      setNotes(serviceToEdit.notes || '');
    } else {
      setName('');
      setCategory('hosting');
      setEmail('');
      setUrl('');
      setNotes('');
    }
  }, [serviceToEdit, isOpen]);

  if (!isOpen) return null;

  const popularPresets: Array<{ name: string; category: ServiceCategory; url: string }> = [
    { name: 'Supabase', category: 'database', url: 'https://supabase.com' },
    { name: 'Vercel', category: 'hosting', url: 'https://vercel.com' },
    { name: 'Stripe', category: 'payments', url: 'https://stripe.com' },
    { name: 'PostHog', category: 'analytics', url: 'https://posthog.com' },
    { name: 'Sentry', category: 'monitoring', url: 'https://sentry.io' },
    { name: 'Cloudflare', category: 'hosting', url: 'https://cloudflare.com' },
    { name: 'Resend', category: 'email', url: 'https://resend.com' },
    { name: 'OpenAI', category: 'ai', url: 'https://openai.com' },
    { name: 'Firebase', category: 'auth', url: 'https://firebase.google.com' },
    { name: 'Redis', category: 'database', url: 'https://redis.io' },
  ];

  const handleSelectPreset = (preset: typeof popularPresets[0]) => {
    setName(preset.name);
    setCategory(preset.category);
    setUrl(preset.url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      category,
      email: email.trim() || undefined,
      url: url.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (isUnlocked) {
      const isEditing = Boolean(serviceToEdit && uuidRegex.test(serviceToEdit.id));
      if (!isEditing && !canAddMoreVaultItems(decryptedItems.size)) {
        onClose();
        openUpgradeModal(`You've reached your ${plan.name} limit of ${vaultItemLimit} vault items. Upgrade to add more.`);
        return;
      }
      await saveVaultItem({
        id: isEditing ? serviceToEdit!.id : undefined,
        projectId,
        itemType: 'service',
        title: name.trim(),
        payload,
      });
      onClose();
      return;
    }

    if (serviceToEdit) {
      updateService(projectId, {
        id: serviceToEdit.id,
        ...payload,
      });
    } else {
      addService(projectId, payload);
    }

    onClose();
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
            <h3 className={styles.title}>
              {serviceToEdit ? 'Edit Service / Infrastructure' : 'Add Service / Infrastructure'}
            </h3>
            <p className={styles.subtitle}>
              {serviceToEdit 
                ? 'Update configuration, provider category, or associated credentials.' 
                : 'Link third-party platforms, hosting, databases, and APIs used.'}
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Quick Presets */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Quick Presets</label>
            <div className={styles.presetsRow}>
              {popularPresets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  className={styles.presetChip}
                  onClick={() => handleSelectPreset(preset)}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Service Name */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Service Name *</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Supabase, Vercel, Stripe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Category */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Category</label>
            <select
              className={styles.select}
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
            >
              <option value="hosting">Cloud &amp; Hosting</option>
              <option value="database">Database &amp; Storage</option>
              <option value="auth">Authentication</option>
              <option value="payments">Payments &amp; Billing</option>
              <option value="analytics">Product Analytics</option>
              <option value="monitoring">Error &amp; Performance Monitoring</option>
              <option value="email">Email &amp; Messaging</option>
              <option value="ai">AI &amp; LLM APIs</option>
              <option value="other">Other Infrastructure</option>
            </select>
          </div>

          {/* Account Email */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Account Email</label>
            <input
              type="email"
              className={styles.input}
              placeholder="e.g. dev@company.com or founder@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Console / Dashboard URL */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Console / Dashboard URL</label>
            <input
              type="url"
              className={styles.input}
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          {/* Notes */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Notes (Optional)</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Production project ref, free tier quota"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={!name.trim()}>
              {serviceToEdit ? 'Save Changes' : 'Attach Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
