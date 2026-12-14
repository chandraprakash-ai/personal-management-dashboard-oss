'use client';

import React from 'react';
import styles from './FeatureBadge.module.css';

interface FeatureBadgeProps {
  label?: string;
  variant?: 'gradient' | 'subtle';
  withPulse?: boolean;
  className?: string;
}

export const FeatureBadge: React.FC<FeatureBadgeProps> = ({
  label = 'NEW',
  variant = 'gradient',
  withPulse = true,
  className = '',
}) => {
  const variantClass = variant === 'subtle' ? styles.subtle : styles.gradient;

  return (
    <span className={`${styles.badge} ${variantClass} ${className}`}>
      {withPulse && <span className={styles.pulseDot} />}
      <span>{label}</span>
    </span>
  );
};
