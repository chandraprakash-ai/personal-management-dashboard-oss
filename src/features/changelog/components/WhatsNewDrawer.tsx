'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, X, ArrowRight, CheckCheck } from 'lucide-react';
import { useWhatsNew } from '../context/WhatsNewContext';
import styles from './WhatsNewDrawer.module.css';

export const WhatsNewDrawer: React.FC = () => {
  const { isDrawerOpen, closeDrawer, markAllAsRead, items, hasUnread } = useWhatsNew();
  const router = useRouter();

  // Handle ESC key to close drawer
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && isDrawerOpen) {
      closeDrawer();
    }
  }, [isDrawerOpen, closeDrawer]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Lock body scroll when drawer is open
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

  const handleCtaClick = (e: React.MouseEvent, link: string) => {
    e.preventDefault();
    closeDrawer();
    router.push(link);
  };

  const getCategoryClass = (category: string) => {
    switch (category) {
      case 'new':
        return styles.categoryNew;
      case 'improvement':
        return styles.categoryImprovement;
      case 'fix':
        return styles.categoryFix;
      default:
        return styles.categoryNew;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'new':
        return '✨ New';
      case 'improvement':
        return '⚡ Improved';
      case 'fix':
        return '🛠️ Fixed';
      default:
        return category;
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.backdrop} ${isDrawerOpen ? styles.backdropOpen : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`${styles.drawer} ${isDrawerOpen ? styles.drawerOpen : ''}`}
        aria-label="What's New in ManageMe"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.iconWrapper}>
              <Sparkles size={18} />
            </div>
            <h2 className={styles.title}>What&apos;s New</h2>
          </div>

          <div className={styles.headerRight}>
            <button
              className={styles.closeBtn}
              onClick={closeDrawer}
              aria-label="Close drawer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className={styles.content}>
          {items.map((item) => (
            <article key={item.id} className={styles.releaseCard}>
              <div className={styles.cardHeader}>
                <div className={styles.metaGroup}>
                  <span className={styles.versionBadge}>{item.version}</span>
                  <span className={styles.dateText}>{item.displayDate}</span>
                </div>
                <span className={`${styles.categoryPill} ${getCategoryClass(item.category)}`}>
                  {getCategoryLabel(item.category)}
                </span>
              </div>

              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardSummary}>{item.summary}</p>

              {item.details && item.details.length > 0 && (
                <ul className={styles.detailsList}>
                  {item.details.map((detail, idx) => (
                    <li key={idx} className={styles.detailItem}>
                      <span className={styles.bulletDot} />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              )}

              {item.ctaLink && (
                <a
                  href={item.ctaLink}
                  onClick={(e) => handleCtaClick(e, item.ctaLink!)}
                  className={styles.ctaBtn}
                >
                  <span>{item.ctaText || 'Check it out'}</span>
                  <ArrowRight size={14} />
                </a>
              )}
            </article>
          ))}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <Link
            href="/changelog"
            className={styles.fullChangelogLink}
            onClick={closeDrawer}
          >
            <span>View Full Changelog</span>
            <ArrowRight size={14} />
          </Link>

          <button
            type="button"
            className={styles.markReadBtn}
            onClick={markAllAsRead}
            disabled={!hasUnread}
            style={{
              opacity: hasUnread ? 1 : 0.6,
              cursor: hasUnread ? 'pointer' : 'default',
              borderColor: hasUnread ? 'var(--border-subtle)' : 'transparent',
            }}
            title={hasUnread ? 'Mark all updates as read' : 'All updates are marked as read'}
          >
            <CheckCheck size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom', color: hasUnread ? 'inherit' : '#10b981' }} />
            {hasUnread ? 'Mark all read' : 'All read ✓'}
          </button>
        </div>
      </aside>
    </>
  );
};
