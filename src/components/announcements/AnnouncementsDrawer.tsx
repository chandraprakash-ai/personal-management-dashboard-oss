'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Megaphone, X, ArrowRight, CheckCheck, CheckCircle2, BellRing, Sparkles } from 'lucide-react';
import { useAnnouncements } from '@/context/AnnouncementContext';
import styles from './AnnouncementsDrawer.module.css';

export const AnnouncementsDrawer: React.FC = () => {
  const { isDrawerOpen, closeAnnouncements, announcement, markAsSeen } = useAnnouncements();
  const router = useRouter();

  // Handle ESC key to close
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeAnnouncements();
      }
    },
    [isDrawerOpen, closeAnnouncements]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Lock body scroll when open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen]);

  const handleCtaClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    closeAnnouncements();
    router.push(href);
  };

  const hasActiveAnnouncement = Boolean(announcement && announcement.isActive);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.backdrop} ${isDrawerOpen ? styles.backdropOpen : ''}`}
        onClick={closeAnnouncements}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className={`${styles.drawer} ${isDrawerOpen ? styles.drawerOpen : ''}`}
        aria-label="Platform Announcements"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.iconWrapper}>
              <Megaphone size={18} />
            </div>
            <h2 className={styles.title}>Announcements</h2>
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeAnnouncements}
            aria-label="Close announcements"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {hasActiveAnnouncement && announcement ? (
            <div className={styles.announcementCard}>
              <div className={styles.cardHighlightBar} />
              <div className={styles.cardHeader}>
                {announcement.highlight ? (
                  <span className={styles.highlightPill}>{announcement.highlight}</span>
                ) : (
                  <span className={styles.highlightPill}>ANNOUNCEMENT</span>
                )}
                <span className={styles.statusPill}>
                  <CheckCircle2 size={13} /> Active Broadcast
                </span>
              </div>

              <p className={styles.messageText}>{announcement.message}</p>

              {announcement.ctaHref && (
                <a
                  href={announcement.ctaHref}
                  onClick={e => handleCtaClick(e, announcement.ctaHref!)}
                  className={styles.ctaButton}
                >
                  <span>{announcement.ctaText || 'Learn More'}</span>
                  <ArrowRight size={14} />
                </a>
              )}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <CheckCircle2 size={24} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 6px 0', color: 'var(--text-primary)' }}>
                You&apos;re all caught up!
              </h3>
              <p style={{ fontSize: '0.84rem', margin: 0 }}>
                No active announcements right now. Check back later for site updates and news.
              </p>
            </div>
          )}

          {/* Quick link to changelog / releases */}
          <div
            style={{
              marginTop: 'auto',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-input, rgba(0,0,0,0.03))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <Sparkles size={15} color="var(--brand-color)" />
              <span>Looking for version releases?</span>
            </div>
            <Link
              href="/changelog"
              onClick={closeAnnouncements}
              style={{
                color: 'var(--brand-color)',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              Changelog <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.markReadBtn}
            onClick={() => {
              markAsSeen();
              closeAnnouncements();
            }}
          >
            <CheckCheck size={14} />
            <span>Mark all read</span>
          </button>

          <button
            type="button"
            className={styles.markReadBtn}
            onClick={closeAnnouncements}
            style={{ background: 'var(--brand-color)', color: '#fff', borderColor: 'var(--brand-color)' }}
          >
            Got it
          </button>
        </div>
      </aside>
    </>
  );
};
