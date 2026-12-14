'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { WhatsNewProvider, WhatsNewDrawer, AnnouncementBanner } from '@/features/changelog';
import { SettingsDialog } from '@/components/settings/SettingsDialog';
import { CookieConsent } from '@/components/common/CookieConsent';
import { useSettingsModal } from '@/context/SettingsModalContext';
import { OnboardingProvider } from '@/context/OnboardingContext';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';
import { AnnouncementProvider } from '@/context/AnnouncementContext';
import { AnnouncementsDrawer } from '@/components/announcements/AnnouncementsDrawer';
import styles from './layout.module.css';

export const ClientLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const { isOpen, activeTab, closeSettings, openSettings } = useSettingsModal();
  
  // On the landing page, login, privacy, terms, playbook, help, and changelog pages, render public layout
  const isPublicPage =
    pathname === '/' || 
    pathname === '/login' || 
    pathname.startsWith('/login') ||
    pathname.startsWith('/playbook') ||
    pathname.startsWith('/blog') ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/help' ||
    pathname.startsWith('/help') ||
    pathname.startsWith('/theme-tester');

  // Global keyboard shortcut to open settings (Cmd+, or Ctrl+,)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        openSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSettings]);

  // Check for admin console routes - standalone dashboard without main app sidebar/header
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin');

  if (isAdminPage) {
    return (
      <div style={{ minHeight: '100vh', width: '100%', background: 'var(--bg-app)' }}>
        {children}
      </div>
    );
  }

  return (
    <AnnouncementProvider>
      <OnboardingProvider>
        <WhatsNewProvider>
          <AnnouncementBanner />
          {isPublicPage ? (
            <main className={styles.landingWrapper}>
              {children}
            </main>
          ) : (
            <>
              <Header />
              <Sidebar />
              <main className={styles.mainWrapper}>{children}</main>
            </>
          )}
          <WhatsNewDrawer />
          <AnnouncementsDrawer />
          
          {/* Global Settings Modal (active whenever triggered, except on /settings where page version displays) */}
          {pathname !== '/app/settings' && (
            <SettingsDialog
              isModal={true}
              isOpen={isOpen}
              onClose={closeSettings}
              initialTab={activeTab}
            />
          )}
          
          <CookieConsent />
          <OnboardingTour />
        </WhatsNewProvider>
      </OnboardingProvider>
    </AnnouncementProvider>
  );
};
