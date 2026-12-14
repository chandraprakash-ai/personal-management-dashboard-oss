'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, ArrowRight } from 'lucide-react';
import { useAnnouncements } from '@/context/AnnouncementContext';
import styles from './AnnouncementBanner.module.css';

export const AnnouncementBanner: React.FC = () => {
  const pathname = usePathname();
  const { announcement, isBannerDismissed, dismissBanner, isLoading } = useAnnouncements();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !pathname?.startsWith('/app') || isLoading || !announcement || !announcement.isActive || isBannerDismissed) {
    return null;
  }

  const variantClass =
    announcement.variant === 'gradient'
      ? styles.gradient
      : styles.default;

  return (
    <div className={`${styles.banner} ${variantClass}`} role="region" aria-label="Announcement">
      <div className={styles.bannerContent}>
        {announcement.highlight && (
          <span className={styles.highlight}>{announcement.highlight}</span>
        )}
        <span className={styles.message}>{announcement.message}</span>
        {announcement.ctaHref && (
          <Link href={announcement.ctaHref} className={styles.ctaLink}>
            <span>{announcement.ctaText || 'Learn more'}</span>
            <ArrowRight size={13} />
          </Link>
        )}
      </div>

      <button
        onClick={dismissBanner}
        className={styles.dismissBtn}
        aria-label="Dismiss announcement"
        title="Dismiss"
      >
        <X size={15} />
      </button>
    </div>
  );
};
