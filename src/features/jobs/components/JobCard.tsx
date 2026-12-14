'use client';
import React, { useState, useRef } from 'react';
import { Star, Building2, ArrowRight, MoreVertical, ChevronRight, ChevronDown, Check } from 'lucide-react';
import styles from './JobCard.module.css';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export type JobStatusType = 'Saved' | 'Applied' | 'Interviewing' | 'Offered' | 'Rejected';

const STATUS_OPTIONS: Array<{ name: JobStatusType; color: string }> = [
  { name: 'Saved', color: 'purple' },
  { name: 'Applied', color: 'blue' },
  { name: 'Interviewing', color: 'yellow' },
  { name: 'Offered', color: 'green' },
  { name: 'Rejected', color: 'red' }
];

interface JobCardProps {
  id: string;
  company: string;
  role: string;
  status: string; // e.g. "Applied", "Interviewing"
  notes: string;
  description?: string;
  location: string;
  salary: string;
  resumeUsed: string;
  dateApplied: string;
  isPriority?: boolean;
  activityText: string;
  jobUrl?: string;
  icon: React.ReactNode;
  iconColor: 'purple' | 'blue' | 'green' | 'red' | 'yellow' | 'pink';
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange?: (id: string, newStatus: JobStatusType) => void;
  onTogglePriority?: (id: string) => void;
}

function extractBriefParagraph(description?: string, notes?: string): string {
  const source = notes?.trim() ? notes : (description || '');
  if (!source.trim()) return '';

  const paragraphLines = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s+/.test(line)) return false; // skip markdown headings
      if (/^[-*_]{3,}$/.test(line)) return false; // skip horizontal rules
      return true;
    })
    .map((line) =>
      line
        .replace(/^[-*+]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/^>\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`~]+/g, '')
        .trim()
    )
    .filter(Boolean);

  return paragraphLines.join(' ');
}

export const JobCard: React.FC<JobCardProps> = ({
  id,
  company,
  role,
  status,
  notes,
  description,
  location,
  salary,
  resumeUsed,
  dateApplied,
  isPriority,
  activityText,
  jobUrl,
  icon,
  iconColor,
  onEdit,
  onDelete,
  onStatusChange,
  onTogglePriority
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [alignRightSide, setAlignRightSide] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const handleCardClick = (e: React.MouseEvent) => {
    if (
      e.target instanceof Element && 
      (e.target.closest(`.${styles.menuContainer}`) || 
       e.target.closest(`.${styles.statusDropdownWrapper}`) || 
       e.target.closest(`.${styles.cornerRibbon}`) ||
       e.target.closest('a'))
    ) {
      return;
    }
    router.push(`/app/jobs/${id}`);
  };

  const handleMouseEnter = () => {
    setIsMenuOpen(true);
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceRight = window.innerWidth - rect.left;
      // We need at least 190px of space to the right to open next to it on the right
      setAlignRightSide(spaceRight > 190);
    }
  };

  const handleMouseLeave = () => {
    setIsMenuOpen(false);
  };

  const handleSelectStatus = (e: React.MouseEvent, newStatus: JobStatusType) => {
    e.stopPropagation();
    setIsStatusOpen(false);
    if (onStatusChange) {
      onStatusChange(id, newStatus);
    }
  };

  return (
    <div className={styles.card} onClick={handleCardClick}>
      {/* Top-Left Painted Corner for Priority */}
      <button
        type="button"
        className={`${styles.cornerRibbon} ${isPriority ? styles.cornerRibbonActive : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onTogglePriority?.(id);
        }}
        title={isPriority ? 'Remove Priority' : 'Mark as Priority'}
        aria-label={isPriority ? 'Remove Priority' : 'Mark as Priority'}
      />

      {/* Top Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <div className={`${styles.iconContainer} ${styles[`bg-${iconColor}`]}`}>
            {icon}
          </div>
          <div>
             <h3 className={styles.title}>{company}</h3>
             <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{role}</span>
          </div>
        </div>

        {/* Interactive Quick-Status Dropdown */}
        <div 
          className={styles.statusDropdownWrapper}
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            type="button"
            className={`${styles.statusBadgeBtn} ${styles[`statusBadge-${iconColor}`]}`}
            onClick={() => setIsStatusOpen(!isStatusOpen)}
            title="Click to quick-change status"
          >
            <span>{status}</span>
            <ChevronDown size={12} className={`${styles.statusChevron} ${isStatusOpen ? styles.chevronRotated : ''}`} />
          </button>

          {isStatusOpen && (
            <div className={styles.statusSelectMenu}>
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  className={`${styles.statusSelectOption} ${status === opt.name ? styles.selectedOption : ''}`}
                  onClick={(e) => handleSelectStatus(e, opt.name)}
                >
                  <span className={`${styles.statusDot} ${styles[`dot-${opt.color}`]}`} />
                  <span>{opt.name}</span>
                  {status === opt.name && <Check size={12} className={styles.checkIcon} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Kebab Menu Container */}
      <div 
        className={styles.menuContainer} 
        ref={menuRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button 
          ref={btnRef} 
          className={styles.kebabBtn} 
          aria-label="Toggle menu"
        >
          <MoreVertical size={20} />
        </button>
        {isMenuOpen && (
          <div className={`${styles.dropdownMenu} ${alignRightSide ? styles.alignRightSide : styles.alignLeftSide}`}>
            <button className={styles.dropdownItem} onClick={() => { setIsMenuOpen(false); onEdit(id); }}>Edit Details</button>
            <button className={styles.dropdownItem} onClick={() => { setIsMenuOpen(false); onTogglePriority?.(id); }}>
              {isPriority ? 'Remove Priority' : 'Mark as Priority'}
            </button>
            
            {/* Submenu for Changing Status directly */}
            <div className={styles.nestedContainer}>
              <button className={`${styles.dropdownItem} ${styles.nestedTrigger}`}>
                <span>Move Status</span>
                <ChevronRight size={14} />
              </button>
              <div className={styles.nestedMenu}>
                {STATUS_OPTIONS.map((opt) => (
                  <button 
                    key={opt.name} 
                    className={styles.dropdownItem} 
                    onClick={(e) => { setIsMenuOpen(false); handleSelectStatus(e, opt.name); }}
                  >
                    <span className={`${styles.statusDot} ${styles[`dot-${opt.color}`]}`} style={{ marginRight: 6 }} />
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            {jobUrl && (
              <a href={jobUrl} target="_blank" rel="noopener noreferrer" className={styles.dropdownItem} style={{ textDecoration: 'none', display: 'block', boxSizing: 'border-box' }}>
                View Job Post
              </a>
            )}
            <button className={styles.dropdownItem} onClick={() => setIsMenuOpen(false)}>Change Resume</button>
            <div className={styles.dropdownDivider} />
            
            <div className={styles.nestedContainer}>
              <button className={`${styles.dropdownItem} ${styles.nestedTrigger}`}>
                <span>Download</span>
                <ChevronRight size={14} />
              </button>
              <div className={styles.nestedMenu}>
                <button className={styles.dropdownItem} onClick={() => setIsMenuOpen(false)}>Download PDF</button>
                <button className={styles.dropdownItem} onClick={() => setIsMenuOpen(false)}>Download LaTeX</button>
              </div>
            </div>

            <div className={styles.dropdownDivider} />
            <button className={`${styles.dropdownItem} ${styles.dangerText}`} onClick={() => { setIsMenuOpen(false); onDelete(id); }}>Delete</button>
          </div>
        )}
      </div>

      {/* Description */}
      {(() => {
        const briefText = extractBriefParagraph(description, notes);
        if (!briefText) return null;
        return (
          <div className={styles.descriptionArea}>
            <div className={`${styles.accentLine} ${styles[`line-${iconColor}`]}`} />
            <p className={styles.descriptionText}>{briefText}</p>
          </div>
        );
      })()}

      {/* Meta Info */}
      {(() => {
        const metaItems = [location, salary, resumeUsed, dateApplied].filter(
          (item) => item && item.trim() !== ''
        );
        if (metaItems.length === 0) return null;
        return (
          <div className={styles.metaRow}>
            {metaItems.map((item, idx) => (
              <React.Fragment key={`${item}-${idx}`}>
                {idx > 0 && <span>•</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        );
      })()}

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.usageInfo}>
          {isPriority ? (
            <>
              <Star size={14} className={styles.starIcon} />
              <span>Priority • {activityText}</span>
            </>
          ) : (
            <>
              <Building2 size={14} className={styles.clockIcon} />
              <span>{activityText}</span>
            </>
          )}
        </div>
        <Link href={`/app/jobs/${id}`} className={styles.openBtn}>
          <span>View</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};
