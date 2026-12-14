'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SiteAnnouncementConfig } from '@/features/admin/types';

interface AnnouncementContextType {
  announcement: SiteAnnouncementConfig | null;
  isLoading: boolean;
  hasUnseen: boolean;
  isBannerDismissed: boolean;
  isDrawerOpen: boolean;
  openAnnouncements: () => void;
  closeAnnouncements: () => void;
  dismissBanner: () => void;
  markAsSeen: () => void;
  refetchAnnouncements: () => Promise<void>;
}

const AnnouncementContext = createContext<AnnouncementContextType | undefined>(undefined);

export const AnnouncementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [announcement, setAnnouncement] = useState<SiteAnnouncementConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasUnseen, setHasUnseen] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchAnnouncement = useCallback(async () => {
    try {
      const res = await fetch('/api/announcements');
      if (res.ok) {
        const data = await res.json();
        const banner: SiteAnnouncementConfig | null = data.announcement || null;
        setAnnouncement(banner);

        if (banner && banner.isActive) {
          // Check if seen
          try {
            const seen = localStorage.getItem(`manageme_announcement_seen_${banner.id}`);
            setHasUnseen(!seen);

            const dismissed = localStorage.getItem(`manageme_dismissed_banner_${banner.id}`);
            setIsBannerDismissed(Boolean(dismissed));
          } catch {
            setHasUnseen(true);
          }
        } else {
          setHasUnseen(false);
        }
      }
    } catch (err) {
      console.warn('[AnnouncementContext] Failed to fetch announcement:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncement();
  }, [fetchAnnouncement]);

  const markAsSeen = useCallback(() => {
    if (!announcement) return;
    try {
      localStorage.setItem(`manageme_announcement_seen_${announcement.id}`, 'true');
    } catch {
      // Ignore
    }
    setHasUnseen(false);
  }, [announcement]);

  const openAnnouncements = useCallback(() => {
    setIsDrawerOpen(true);
    markAsSeen();
  }, [markAsSeen]);

  const closeAnnouncements = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const dismissBanner = useCallback(() => {
    setIsBannerDismissed(true);
    if (!announcement) return;
    try {
      localStorage.setItem(`manageme_dismissed_banner_${announcement.id}`, 'true');
    } catch {
      // Ignore
    }
  }, [announcement]);

  return (
    <AnnouncementContext.Provider
      value={{
        announcement,
        isLoading,
        hasUnseen,
        isBannerDismissed,
        isDrawerOpen,
        openAnnouncements,
        closeAnnouncements,
        dismissBanner,
        markAsSeen,
        refetchAnnouncements: fetchAnnouncement,
      }}
    >
      {children}
    </AnnouncementContext.Provider>
  );
};

export const useAnnouncements = (): AnnouncementContextType => {
  const context = useContext(AnnouncementContext);
  if (!context) {
    throw new Error('useAnnouncements must be used within an AnnouncementProvider');
  }
  return context;
};
