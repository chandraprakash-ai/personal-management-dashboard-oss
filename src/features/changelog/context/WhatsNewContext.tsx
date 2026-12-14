'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { WhatsNewContextType, ChangelogItem } from '../types';
import { changelogData } from '../data/changelogData';

const LOCAL_STORAGE_KEY = 'manageme_last_seen_changelog_date';

const WhatsNewContext = createContext<WhatsNewContextType | undefined>(undefined);

export const WhatsNewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastSeenDate, setLastSeenDate] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Initialize from localStorage safely on client mount
  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setLastSeenDate(stored);
      }
    } catch {
      // localStorage may fail in private browsing mode
    }
  }, []);

  const latestDate = changelogData[0]?.date || '';

  // Calculate unread count based on items released after lastSeenDate
  const unreadCount = useMemo(() => {
    if (!mounted) return 0;
    if (!lastSeenDate) {
      // For first-time visitors, showcase the latest release as an unread badge
      return 1;
    }
    const compareDate = lastSeenDate.includes('T') ? lastSeenDate.split('T')[0] : lastSeenDate;
    return changelogData.filter(item => item.date > compareDate).length;
  }, [mounted, lastSeenDate]);

  const hasUnread = unreadCount > 0;

  const markAllAsRead = useCallback(() => {
    const nowIso = new Date().toISOString();
    setLastSeenDate(nowIso);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, nowIso);
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const openDrawer = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const toggleDrawer = useCallback(() => {
    if (isDrawerOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }, [isDrawerOpen, closeDrawer, openDrawer]);

  return (
    <WhatsNewContext.Provider
      value={{
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        hasUnread,
        unreadCount,
        markAllAsRead,
        lastSeenDate,
        items: changelogData,
      }}
    >
      {children}
    </WhatsNewContext.Provider>
  );
};

export const useWhatsNew = (): WhatsNewContextType => {
  const context = useContext(WhatsNewContext);
  if (!context) {
    throw new Error('useWhatsNew must be used within a WhatsNewProvider');
  }
  return context;
};
