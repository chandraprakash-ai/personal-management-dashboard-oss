'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  LifeBuoy,
  Megaphone,
  Activity,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { AdminTab, AdminStats } from '@/features/admin/types';
import { useProfile } from '@/context/ProfileContext';
import styles from '@/components/layout/Sidebar.module.css';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  stats: AdminStats | null;
  userCount: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  stats,
  userCount,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { profile } = useProfile();
  const openTickets = (stats?.inquiriesByStatus?.open || 0) + (stats?.inquiriesByStatus?.inProgress || 0);
  const initial = (profile.fullName || profile.email || 'A').charAt(0).toUpperCase();

  const getNavLinkClass = (tab: AdminTab) => {
    return `${styles.navLink} ${activeTab === tab ? styles.navLinkActive : ''}`;
  };

  const getNavBadgeClass = (tab: AdminTab) => {
    return `${styles.navBadge} ${activeTab === tab ? styles.navBadgeActive : ''}`;
  };

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.topSection}>
        {/* Brand */}
        <div className={styles.brand}>
          {isCollapsed ? (
            <button
              type="button"
              className={`${styles.logoButton} ${styles.interactiveLogo}`}
              onClick={onToggleCollapse}
              aria-label="Expand Sidebar"
              title="Expand Sidebar"
            >
              <div className={styles.logoSquare} />
              <div className={styles.collapseIconWrapper}>
                <PanelLeftOpen size={16} strokeWidth={1.5} />
              </div>
            </button>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Logo showText={true} />
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: 'var(--brand-color-light, rgba(99, 102, 241, 0.1))',
                    color: 'var(--brand-color)',
                    border: '1px solid var(--border-subtle)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  ADMIN
                </span>
              </div>
              <button
                type="button"
                className={styles.collapseBtn}
                onClick={onToggleCollapse}
                aria-label="Collapse Sidebar"
                title="Collapse Sidebar"
              >
                <PanelLeftClose size={16} strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>

        {/* Exit to App Button */}
        <div className={styles.newProjectContainer}>
          <Link
            href="/app/dashboard"
            className={styles.newProjectBtn}
            style={{ textDecoration: 'none' }}
            title="Return to user workspace"
          >
            <ArrowLeft size={15} strokeWidth={1.75} />
            <span>Back to App</span>
          </Link>
        </div>
      </div>

      {/* Navigation List */}
      <div className={styles.navScrollArea}>
        <nav className={styles.navSection}>
          <ul className={styles.navList}>
            {/* 1. Overview */}
            <li>
              <button
                type="button"
                className={getNavLinkClass('overview')}
                onClick={() => onSelectTab('overview')}
              >
                <div className={styles.navLinkLeft}>
                  <LayoutDashboard size={16} strokeWidth={1.5} className={styles.navIcon} />
                  <span className={styles.linkText}>Overview</span>
                </div>
              </button>
            </li>

            {/* 2. Users & Access */}
            <li>
              <button
                type="button"
                className={getNavLinkClass('users')}
                onClick={() => onSelectTab('users')}
              >
                <div className={styles.navLinkLeft}>
                  <Users size={16} strokeWidth={1.5} className={styles.navIcon} />
                  <span className={styles.linkText}>Users &amp; Access</span>
                </div>
                {userCount > 0 && (
                  <span className={getNavBadgeClass('users')}>
                    {userCount}
                  </span>
                )}
              </button>
            </li>

            {/* 3. Diagnostics (Swapped position) */}
            <li>
              <button
                type="button"
                className={getNavLinkClass('health')}
                onClick={() => onSelectTab('health')}
              >
                <div className={styles.navLinkLeft}>
                  <Activity size={16} strokeWidth={1.5} className={styles.navIcon} />
                  <span className={styles.linkText}>Diagnostics</span>
                </div>
              </button>
            </li>

            {/* 4. Site Controls */}
            <li>
              <button
                type="button"
                className={getNavLinkClass('site-controls')}
                onClick={() => onSelectTab('site-controls')}
              >
                <div className={styles.navLinkLeft}>
                  <Megaphone size={16} strokeWidth={1.5} className={styles.navIcon} />
                  <span className={styles.linkText}>Site Banners</span>
                </div>
              </button>
            </li>

            {/* 5. Support Inbox (Swapped position) */}
            <li>
              <button
                type="button"
                className={getNavLinkClass('inquiries')}
                onClick={() => onSelectTab('inquiries')}
              >
                <div className={styles.navLinkLeft}>
                  <LifeBuoy size={16} strokeWidth={1.5} className={styles.navIcon} />
                  <span className={styles.linkText}>Support Inbox</span>
                </div>
                {openTickets > 0 && (
                  <span className={getNavBadgeClass('inquiries')}>
                    {openTickets}
                  </span>
                )}
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Admin Profile Footer */}
      <div className={styles.userProfileContainer} style={{ borderTop: '1px solid var(--border-subtle)', padding: '10px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--brand-color)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
                flexShrink: 0,
              }}
            >
              {initial}
            </div>
          )}

          {!isCollapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {profile.fullName || 'Admin User'}
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--brand-color)', fontWeight: 600 }}>
                Super Administrator
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
