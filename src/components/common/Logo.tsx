import React from 'react';
import styles from './Logo.module.css';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  showText = true 
}) => {
  return (
    <div className={`${styles.logoGroup} ${className}`}>
      <div className={styles.logoSquare} />
      {showText && <span className={styles.brandTitle}>ManageMe</span>}
    </div>
  );
};
