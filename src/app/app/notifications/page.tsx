'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Megaphone,
  Sparkles,
  CheckCheck,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useAnnouncements } from '@/context/AnnouncementContext';
import { useWhatsNew } from '@/features/changelog';
import styles from './Notifications.module.css';

type FilterType = 'all' | 'announcements' | 'updates';

export default function NotificationsPage() {
  const { announcement, hasUnseen, markAsSeen } = useAnnouncements();
  const { items, hasUnread, unreadCount, markAllAsRead, lastSeenDate } = useWhatsNew();
  const [filter, setFilter] = useState<FilterType>('all');

  const hasActiveAnnouncement = Boolean(announcement && announcement.isActive);
  const totalUnread = (hasUnseen && hasActiveAnnouncement ? 1 : 0) + unreadCount;

  const handleMarkAllRead = () => {
    markAsSeen();
    markAllAsRead();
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

  const compareDate = lastSeenDate
    ? lastSeenDate.includes('T')
      ? lastSeenDate.split('T')[0]
      : lastSeenDate
    : null;

  const showAnnouncements = filter === 'all' || filter === 'announcements';
  const showUpdates = filter === 'all' || filter === 'updates';

  const announcementsCount = hasActiveAnnouncement ? 1 : 0;
  const updatesCount = items.length;
  const allCount = announcementsCount + updatesCount;

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <div className={styles.headerIconWrap}>
            <Bell size={22} />
          </div>
          <div>
            <h1 className={styles.pageTitle}>
              <span>Notifications</span>
              {totalUnread > 0 && (
                <span className={styles.unreadCountBadge}>
                  {totalUnread} new
                </span>
              )}
            </h1>
            <p className={styles.pageSubtitle}>
              Platform announcements, feature releases, and workspace notifications.
            </p>
          </div>
        </div>

        <button
          type="button"
          className={styles.markAllBtn}
          onClick={handleMarkAllRead}
          disabled={totalUnread === 0}
          title={totalUnread > 0 ? 'Mark all notifications as read' : 'All caught up'}
        >
          <CheckCheck size={16} color={totalUnread === 0 ? '#10b981' : 'inherit'} />
          <span>{totalUnread > 0 ? 'Mark all as read' : 'All read'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className={styles.filterTabs}>
        <button
          type="button"
          className={`${styles.filterTab} ${filter === 'all' ? styles.filterTabActive : ''}`}
          onClick={() => setFilter('all')}
        >
          <span>All</span>
          <span className={styles.filterTabBadge}>{allCount}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterTab} ${filter === 'announcements' ? styles.filterTabActive : ''}`}
          onClick={() => setFilter('announcements')}
        >
          <Megaphone size={14} />
          <span>Announcements</span>
          <span className={styles.filterTabBadge}>{announcementsCount}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterTab} ${filter === 'updates' ? styles.filterTabActive : ''}`}
          onClick={() => setFilter('updates')}
        >
          <Sparkles size={14} />
          <span>Updates &amp; Releases</span>
          <span className={styles.filterTabBadge}>{updatesCount}</span>
        </button>
      </div>

      {/* Notifications List */}
      <div className={styles.notificationList}>
        {/* 1. Official Broadcast Announcement */}
        {showAnnouncements && hasActiveAnnouncement && announcement && (
          <article
            className={`${styles.notificationCard} ${styles.announcementCardHighlight} ${
              hasUnseen ? styles.unreadCardHighlight : ''
            }`}
          >
            <div className={styles.cardTopRow}>
              <div className={styles.badgeGroup}>
                <span className={styles.announcementPill}>
                  {announcement.highlight || 'OFFICIAL ANNOUNCEMENT'}
                </span>
                {hasUnseen && <span className={styles.newPill}>NEW</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
                <CheckCircle2 size={13} />
                <span>Live Broadcast</span>
              </div>
            </div>

            <h2 className={styles.cardTitle}>Platform Broadcast</h2>
            <p className={styles.cardMessage}>{announcement.message}</p>

            <div className={styles.cardActionRow}>
              {announcement.ctaHref ? (
                <Link href={announcement.ctaHref} className={styles.ctaLinkBtn}>
                  <span>{announcement.ctaText || 'Learn more'}</span>
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <div />
              )}

              {hasUnseen && (
                <button
                  type="button"
                  onClick={markAsSeen}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Mark as seen
                </button>
              )}
            </div>
          </article>
        )}

        {/* 2. Changelog & System Releases */}
        {showUpdates &&
          items.map(item => {
            const isUnreadItem = compareDate ? item.date > compareDate : true;

            return (
              <article
                key={item.id}
                className={`${styles.notificationCard} ${isUnreadItem ? styles.unreadCardHighlight : ''}`}
              >
                <div className={styles.cardTopRow}>
                  <div className={styles.badgeGroup}>
                    <span className={styles.versionBadge}>{item.version}</span>
                    <span className={`${styles.categoryPill} ${getCategoryClass(item.category)}`}>
                      {getCategoryLabel(item.category)}
                    </span>
                    {isUnreadItem && <span className={styles.newPill}>NEW</span>}
                  </div>
                  <span className={styles.cardDate}>{item.displayDate}</span>
                </div>

                <h2 className={styles.cardTitle}>{item.title}</h2>
                <p className={styles.cardMessage}>{item.summary}</p>

                {item.details && item.details.length > 0 && (
                  <ul className={styles.detailsList}>
                    {item.details.map((detail, idx) => (
                      <li key={idx} className={styles.detailItem}>
                        {detail}
                      </li>
                    ))}
                  </ul>
                )}

                {item.ctaLink && (
                  <div className={styles.cardActionRow}>
                    <Link href={item.ctaLink} className={styles.ctaLinkBtn}>
                      <span>{item.ctaText || 'Check it out'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </article>
            );
          })}

        {/* Empty State for Filters */}
        {showAnnouncements && !hasActiveAnnouncement && filter === 'announcements' && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIconWrap}>
              <CheckCircle2 size={28} />
            </div>
            <h3 className={styles.emptyTitle}>No Active Announcements</h3>
            <p className={styles.emptyText}>
              There are currently no active system-wide announcements. Check back later for updates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
