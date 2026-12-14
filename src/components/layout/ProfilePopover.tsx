'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings,
  Sparkles,
  HelpCircle,
  RefreshCw,
  LogOut,
  Palette,
  Check,
  Compass,
  Bell,
} from 'lucide-react';
import styles from './ProfilePopover.module.css';
import { useProfile } from '@/context/ProfileContext';
import { useTheme, ThemeId } from '@/context/ThemeContext';
import { useSettingsModal } from '@/context/SettingsModalContext';
import { useWhatsNew } from '@/features/changelog';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAnnouncements } from '@/context/AnnouncementContext';
import { createClient } from '@/lib/supabase/client';

interface ProfilePopoverProps {
  isOpen: boolean;
  onClose: () => void;
  jobCount?: number;
  resumeCount?: number;
}

export const ProfilePopover: React.FC<ProfilePopoverProps> = ({
  isOpen,
  onClose,
  jobCount = 0,
  resumeCount = 0,
}) => {
  const router = useRouter();
  const popoverRef = useRef<HTMLDivElement>(null);
  const { profile } = useProfile();
  const { theme, setTheme, availableThemes } = useTheme();
  const { openSettings } = useSettingsModal();
  const { openDrawer } = useWhatsNew();
  const { hasUnseen, openAnnouncements } = useAnnouncements();
  const [syncStatus, setSyncStatus] = useState<string>('Synced just now');
  const [isSyncing, setIsSyncing] = useState(false);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.('[class*="tooltipBubble"]') ||
        target?.closest?.('[class*="tourRoot"]') ||
        target?.closest?.('[class*="userProfileContainer"]')
      ) {
        return;
      }
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSync = () => {
    setIsSyncing(true);
    setSyncStatus('Syncing...');
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus('Synced just now');
    }, 600);
  };

  const handleLogout = async () => {
    onClose();
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('sb-access-token');
    localStorage.removeItem('manageme_user_profile');
    localStorage.removeItem('manageme_user_avatar');
    localStorage.removeItem('manageme_projects_data_v1');
    router.push('/login');
    router.refresh();
  };

  const handleOpenSettings = (tab: 'account' | 'theme' = 'account') => {
    onClose();
    openSettings(tab);
  };

  const handleOpenWhatsNew = () => {
    onClose();
    openDrawer();
  };

  const { startTour } = useOnboarding();

  const handleHelp = () => {
    onClose();
    router.push('/help');
  };

  const handleStartTour = () => {
    onClose();
    startTour();
  };

  const initial = (profile.fullName || profile.email || 'U').charAt(0).toUpperCase();

  return (
    <>
      <div className={styles.popoverOverlay} onClick={onClose} />
      <div className={styles.popover} ref={popoverRef} data-tour="profile-popover">
        {/* Header with User Info */}
        <div className={styles.header}>
          <div className={styles.avatarContainer}>
            {profile.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className={styles.avatarImage}
              />
            ) : (
              <span>{initial}</span>
            )}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName} title={profile.fullName}>
              {profile.fullName || 'User'}
            </div>
            <div className={styles.userSub}>
              {jobCount > 0 || resumeCount > 0
                ? `${jobCount} jobs · ${resumeCount} resumes`
                : profile.email || 'ManageMe Member'}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className={styles.menuList}>
          {/* Settings */}
          <button
            type="button"
            className={styles.menuItem}
            onClick={() => handleOpenSettings('account')}
          >
            <div className={styles.menuItemLeft}>
              <Settings size={15} strokeWidth={1.5} className={styles.menuIcon} />
              <span>Settings</span>
            </div>
            <span className={styles.shortcut}>O then S</span>
          </button>

          {/* Theme Quick Switcher Section */}
          <div className={styles.separator} />

          <div className={styles.themeSection}>
            <div className={styles.themeSectionTitle}>
              <Palette size={12} strokeWidth={1.5} />
              <span>Theme</span>
            </div>
            <div className={styles.themePills}>
              {availableThemes.map((t) => {
                const isActive = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`${styles.themePill} ${isActive ? styles.themePillActive : ''}`}
                    onClick={() => setTheme(t.id as ThemeId)}
                    title={t.name}
                  >
                    <div
                      className={styles.swatchCircle}
                      style={{ background: t.colors.accent }}
                    />
                    <span className={styles.themePillLabel}>
                      {t.id === 'default'
                        ? 'Default'
                        : t.id === 'classic-steel'
                        ? 'Steel'
                        : t.id === 'warm-terracotta'
                        ? 'Terracotta'
                        : t.id === 'warm-amber'
                        ? 'Amber'
                        : t.id === 'prentus-green'
                        ? 'Forest'
                        : t.id === 'ocean-sapphire'
                        ? 'Sapphire'
                        : t.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.separator} />

          {/* Notifications */}
          <button
            type="button"
            className={styles.menuItem}
            onClick={() => {
              onClose();
              router.push('/app/notifications');
            }}
          >
            <div className={styles.menuItemLeft}>
              <Bell size={15} strokeWidth={1.5} className={styles.menuIcon} />
              <span>Notifications</span>
            </div>
            {hasUnseen && (
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--brand-color, #6366f1)',
                  display: 'inline-block',
                }}
              />
            )}
          </button>

          {/* What's New */}
          <button
            type="button"
            className={styles.menuItem}
            onClick={handleOpenWhatsNew}
          >
            <div className={styles.menuItemLeft}>
              <Sparkles size={15} strokeWidth={1.5} className={styles.menuIcon} />
              <span>What&apos;s new</span>
            </div>
          </button>

          {/* Product Tour */}
          <button
            type="button"
            className={styles.menuItem}
            onClick={handleStartTour}
          >
            <div className={styles.menuItemLeft}>
              <Compass size={15} strokeWidth={1.5} className={styles.menuIcon} />
              <span>Product Tour</span>
            </div>
          </button>

          <div className={styles.separator} />

          {/* Sync */}
          <button
            type="button"
            className={styles.menuItem}
            onClick={handleSync}
          >
            <div className={styles.menuItemLeft}>
              <RefreshCw
                size={15}
                strokeWidth={1.5}
                className={styles.menuIcon}
                style={{
                  animation: isSyncing ? 'spin 1s linear infinite' : 'none',
                }}
              />
              <span>Sync</span>
            </div>
            <span className={styles.shortcut}>{syncStatus}</span>
          </button>

          {/* Log out */}
          <button
            type="button"
            className={`${styles.menuItem} ${styles.logoutBtn}`}
            onClick={handleLogout}
          >
            <div className={styles.menuItemLeft}>
              <LogOut size={15} strokeWidth={1.5} className={styles.menuIcon} />
              <span>Log out</span>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <span>v2.2 (beta)</span>
          <button
            type="button"
            className={styles.changelogLink}
            onClick={handleOpenWhatsNew}
          >
            Changelog
          </button>
        </div>
      </div>
    </>
  );
};
