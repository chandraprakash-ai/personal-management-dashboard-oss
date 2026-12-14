'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import styles from './FeatureSpotlight.module.css';

interface FeatureSpotlightProps {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export const FeatureSpotlight: React.FC<FeatureSpotlightProps> = ({
  id,
  title,
  description,
  children,
}) => {
  const [isDismissed, setIsDismissed] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(`manageme_spotlight_${id}`);
      if (!dismissed) {
        setIsDismissed(false);
      }
    } catch {
      setIsDismissed(true);
    }
  }, [id]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissed(true);
    setIsOpen(false);
    try {
      localStorage.setItem(`manageme_spotlight_${id}`, 'true');
    } catch {
      // Ignore
    }
  };

  const handleBeaconClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      {children}

      {!isDismissed && (
        <>
          <div
            className={styles.beacon}
            onClick={handleBeaconClick}
            title={title}
            aria-label={`Highlight: ${title}`}
            role="button"
            tabIndex={0}
          />

          {isOpen && (
            <div className={styles.popover} role="tooltip">
              <div className={styles.popoverTitle}>
                <Sparkles size={14} color="#818cf8" />
                <span>{title}</span>
              </div>
              <p className={styles.popoverText}>{description}</p>
              <div className={styles.popoverFooter}>
                <button
                  type="button"
                  className={styles.gotItBtn}
                  onClick={handleDismiss}
                >
                  Got it!
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
