import React from 'react';
import styles from './CategoryCard.module.css';

interface CategoryCardProps {
  title: string;
  count: number;
  icon: React.ReactNode;
  color: 'purple' | 'pink' | 'blue' | 'green' | 'red' | 'yellow';
  onClick?: () => void;
  isActive?: boolean;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ title, count, icon, color, onClick, isActive }) => {
  return (
    <div 
      className={`${styles.card} ${isActive ? styles.activeCard : ''}`} 
      onClick={onClick}
    >
      <div className={`${styles.iconContainer} ${styles[`color-${color}`]}`}>
        {icon}
      </div>
      <div className={styles.info}>
        <div className={styles.title}>{title}</div>
        <div className={styles.count}>{count} files</div>
      </div>
    </div>
  );
};
