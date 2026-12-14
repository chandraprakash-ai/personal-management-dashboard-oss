'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { usePathname } from 'next/navigation';
import { Menu, Sparkles, Bell } from 'lucide-react';
import styles from './Header.module.css';
import { useWhatsNew } from '@/features/changelog';
import { useAnnouncements } from '@/context/AnnouncementContext';
import { useProfile } from '@/context/ProfileContext';
import { useSettingsModal } from '@/context/SettingsModalContext';
import { VaultStatusBadge } from '@/features/vault';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { openDrawer, hasUnread } = useWhatsNew();
  const { openAnnouncements, hasUnseen } = useAnnouncements();
  const { profile } = useProfile();
  const { openSettings } = useSettingsModal();

  // Basic route mapping
  const routeNames: Record<string, string> = {
    '/app/dashboard': 'Dashboard',
    '/app/jobs': 'Job Tracker',
    '/app/resumes': 'Resume Manager',
    '/app/vault': 'Document Vault',
    '/app/projects': 'Projects & Creds',
    '/app/tasks': 'Task Tracker',
    '/app/transfer': 'QuickDrop',
    '/app/links': 'Link Manager',
    '/app/settings': 'Settings',
    '/app/notifications': 'Notifications',
  };

  // Check if detail route (like /jobs/[id], /projects/[id], /resumes/[id])
  const getPageTitle = () => {
    if (pathname.startsWith('/app/jobs/') && pathname !== '/app/jobs') {
      return 'Job Details';
    }
    if (pathname.startsWith('/app/projects/') && pathname !== '/app/projects') {
      return 'Project Details';
    }
    if (pathname.startsWith('/app/resumes/') && pathname !== '/app/resumes') {
      return 'Resume Details';
    }
    return routeNames[pathname] || 'Overview';
  };

  const toggleMobileSidebar = (e: React.MouseEvent) => {
    e.stopPropagation();
    document.body.classList.toggle('sidebar-mobile-open');
  };

  const initial = (profile.fullName || profile.email || 'U').charAt(0).toUpperCase();

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button 
          className={styles.menuBtn} 
          onClick={toggleMobileSidebar}
          aria-label="Open Sidebar"
        >
          <Menu size={20} strokeWidth={1.5} />
        </button>
        <Logo />
      </div>

      <div className={styles.center}>
        <h2 className={styles.pageTitle}>{getPageTitle()}</h2>
      </div>

      <div className={styles.right}>
        <VaultStatusBadge />
        <Link
          href="/app/notifications"
          className={styles.whatsNewBtn}
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={18} strokeWidth={1.5} />
          {hasUnseen && <span className={styles.unreadDot} />}
        </Link>

        <button
          type="button"
          className={styles.whatsNewBtn}
          onClick={openDrawer}
          aria-label="What's New updates"
          title="What's New"
        >
          <Sparkles size={18} strokeWidth={1.5} />
          {hasUnread && <span className={styles.unreadDot} />}
        </button>

        <button
          type="button"
          data-tour="header-profile"
          onClick={() => openSettings('account')}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          title={`${profile.fullName || 'User'} - Settings`}
          aria-label="Open Settings"
        >
          {profile.avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              className={styles.avatar}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={styles.avatarFallback}>
              {initial}
            </div>
          )}
        </button>
      </div>
    </header>
  );
};
