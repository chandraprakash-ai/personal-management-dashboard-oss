'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import styles from './KebabMenu.module.css';

export interface MenuItemOption {
  label?: string;
  icon?: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  danger?: boolean;
  divider?: boolean;
}

export interface KebabMenuProps {
  items: MenuItemOption[];
  ariaLabel?: string;
  iconSize?: number;
  triggerIcon?: React.ReactNode;
  inline?: boolean;
  align?: 'auto' | 'bottom-left' | 'bottom-right' | 'horizontal';
  className?: string;
}

export const KebabMenu: React.FC<KebabMenuProps> = ({
  items,
  ariaLabel = 'Toggle menu',
  iconSize = 20,
  triggerIcon,
  inline = false,
  align = 'auto',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [alignRightSide, setAlignRightSide] = useState(true);

  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleMouseEnter = () => {
    setIsOpen(true);
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceRight = window.innerWidth - rect.left;
      // If we have at least 190px of space to the right, open to the right side
      setAlignRightSide(spaceRight > 190);
    }
  };

  const handleMouseLeave = () => {
    setIsOpen(false);
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceRight = window.innerWidth - rect.left;
      setAlignRightSide(spaceRight > 190);
    }
    setIsOpen(prev => !prev);
  };

  const getAlignmentClass = () => {
    if (align === 'bottom-left') return styles.alignBottomLeft;
    if (align === 'bottom-right') return styles.alignBottomRight;
    return alignRightSide ? styles.alignRightSide : styles.alignLeftSide;
  };

  return (
    <div 
      className={`${inline ? styles.inlineContainer : styles.menuContainer} ${className}`} 
      ref={menuRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => e.stopPropagation()}
    >
      <button 
        ref={btnRef}
        type="button" 
        className={`${styles.kebabBtn} ${isOpen ? styles.btnActive : ''}`} 
        aria-label={ariaLabel}
        onClick={handleToggleClick}
      >
        {triggerIcon || <MoreVertical size={iconSize} />}
      </button>

      {isOpen && (
        <div className={`${styles.dropdownMenu} ${getAlignmentClass()}`}>
          {items.map((item, idx) => {
            if (item.divider) {
              return <div key={`div-${idx}`} className={styles.divider} />;
            }
            return (
              <button
                key={item.label || idx}
                type="button"
                className={`${styles.dropdownItem} ${item.danger ? styles.dangerItem : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  item.onClick?.(e);
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
