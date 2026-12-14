export type ChangelogCategory = 'new' | 'improvement' | 'fix';

export interface ChangelogItem {
  id: string;
  version: string;
  title: string;
  date: string; // YYYY-MM-DD
  displayDate: string;
  category: ChangelogCategory;
  badges?: string[];
  summary: string;
  details: string[];
  ctaLink?: string;
  ctaText?: string;
  isMajor?: boolean;
  image?: string;
}

export interface AnnouncementBannerConfig {
  id: string;
  message: string;
  highlight?: string;
  ctaText?: string;
  ctaHref?: string;
  isActive: boolean;
  variant?: 'default' | 'gradient' | 'accent';
}

export interface WhatsNewContextType {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  hasUnread: boolean;
  unreadCount: number;
  markAllAsRead: () => void;
  lastSeenDate: string | null;
  items: ChangelogItem[];
}
