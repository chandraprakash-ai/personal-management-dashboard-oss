'use client';

import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Save,
  Check,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { SiteAnnouncementConfig } from '../types';
import styles from '@/app/admin/Admin.module.css';

export const SiteControls: React.FC = () => {
  const [config, setConfig] = useState<SiteAnnouncementConfig>({
    id: 'announcement-banner-v1',
    message: 'ManageMe v2.2 is live! Explore our streamlined navigation & themes.',
    highlight: 'NEW UPDATE',
    ctaText: 'View What’s New',
    ctaHref: '/app/dashboard',
    isActive: true,
    variant: 'gradient',
  });

  const [isSaved, setIsSaved] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchCurrentBanner = async () => {
      try {
        const res = await fetch('/api/announcements');
        if (res.ok) {
          const data = await res.json();
          if (data.announcement) {
            setConfig(data.announcement);
            localStorage.setItem('manageme_admin_banner_config', JSON.stringify(data.announcement));
            return;
          }
        }
      } catch {
        // Network error, fall back to local storage
      }

      try {
        const saved = localStorage.getItem('manageme_admin_banner_config');
        if (saved) {
          setConfig(JSON.parse(saved));
        }
      } catch {
        // Ignore
      }
    };

    fetchCurrentBanner();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('manageme_admin_banner_config', JSON.stringify(config));
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.announcement) {
          setConfig(data.announcement);
        }
      }
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (e) {
      console.warn('Failed saving banner config', e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      {/* Header Description */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px 0' }}>
          Site Controls &amp; Announcements
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
          Manage global site-wide announcement banners and broadcast alerts in real-time.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {/* Banner Editor Card */}
        <div className={styles.metricCard} style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Megaphone size={18} color="var(--brand-color)" />
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Top Announcement Banner</h3>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={config.isActive}
                onChange={e => setConfig({ ...config, isActive: e.target.checked })}
                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--brand-color)' }}
              />
              <span style={{ color: config.isActive ? '#10b981' : 'var(--text-muted)' }}>
                {config.isActive ? 'Active on Live Site' : 'Disabled'}
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Highlight Badge (e.g. &quot;NEW&quot;, &quot;UPDATE&quot;, &quot;PROMO&quot;)
              </label>
              <input
                type="text"
                className={styles.searchInput}
                style={{ padding: '8px 12px' }}
                value={config.highlight || ''}
                onChange={e => setConfig({ ...config, highlight: e.target.value })}
                placeholder="NEW RELEASE"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Main Banner Message
              </label>
              <input
                type="text"
                className={styles.searchInput}
                style={{ padding: '8px 12px' }}
                value={config.message}
                onChange={e => setConfig({ ...config, message: e.target.value })}
                placeholder="Enter announcement text..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Call-to-Action Text
                </label>
                <input
                  type="text"
                  className={styles.searchInput}
                  style={{ padding: '8px 12px' }}
                  value={config.ctaText || ''}
                  onChange={e => setConfig({ ...config, ctaText: e.target.value })}
                  placeholder="Learn more"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Link URL Destination
                </label>
                <input
                  type="text"
                  className={styles.searchInput}
                  style={{ padding: '8px 12px' }}
                  value={config.ctaHref || ''}
                  onChange={e => setConfig({ ...config, ctaHref: e.target.value })}
                  placeholder="/playbook"
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Styling Variant
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {(['gradient', 'accent', 'default'] as const).map(v => (
                  <button
                    key={v}
                    type="button"
                    className={styles.smallBtn}
                    style={{
                      background: config.variant === v ? 'var(--brand-color)' : 'var(--bg-card)',
                      color: config.variant === v ? '#fff' : 'var(--text-primary)',
                      textTransform: 'capitalize',
                    }}
                    onClick={() => setConfig({ ...config, variant: v })}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div style={{ marginTop: '12px' }}>
              <button
                type="button"
                className={styles.smallBtn}
                disabled={isSaving}
                style={{
                  background: 'var(--brand-color)',
                  color: '#fff',
                  padding: '10px 20px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  width: '100%',
                  justifyContent: 'center',
                  opacity: isSaving ? 0.7 : 1,
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                }}
                onClick={handleSave}
              >
                {isSaved ? <Check size={16} /> : <Save size={16} />}
                <span>
                  {isSaving
                    ? 'Saving & Broadcasting...'
                    : isSaved
                    ? 'Settings Saved & Broadcast!'
                    : 'Save Announcement'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className={styles.metricCard} style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
            <Eye size={18} color="#10b981" />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Live Preview</h3>
          </div>

          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            This is how the banner will render on the top of user dashboards and landing pages:
          </p>

          {/* Render Banner Mockup */}
          {config.isActive ? (
            <div
              style={{
                borderRadius: '8px',
                padding: '10px 14px',
                background:
                  config.variant === 'gradient'
                    ? 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)'
                    : config.variant === 'accent'
                    ? 'var(--brand-color, #6366f1)'
                    : 'var(--bg-input, #f3f4f6)',
                color: config.variant === 'default' ? 'var(--text-primary)' : '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontSize: '0.82rem',
                boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                flexWrap: 'wrap',
                textAlign: 'center',
              }}
            >
              {config.highlight && (
                <span
                  style={{
                    background: 'rgba(255, 255, 255, 0.25)',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: '0.04em',
                  }}
                >
                  {config.highlight}
                </span>
              )}
              <span style={{ fontWeight: 500 }}>{config.message}</span>
              {config.ctaText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 700,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  {config.ctaText} <ArrowRight size={12} />
                </span>
              )}
            </div>
          ) : (
            <div
              style={{
                border: '2px dashed var(--border-subtle)',
                borderRadius: '8px',
                padding: '2rem 1rem',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.84rem',
              }}
            >
              Banner is currently disabled. Toggle &quot;Active on Live Site&quot; to preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
