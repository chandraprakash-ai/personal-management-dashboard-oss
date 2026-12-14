'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  FileText, 
  Download, 
  FileCode, 
  Edit3, 
  Trash2, 
  History,
  Star
} from 'lucide-react';
import { ResumeItem } from '@/features/resumes/data/mockResumes';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { downloadFile, getSignedUrl } from '@/lib/cloudinary/client';
import { useJobs } from '@/features/jobs/context/JobsContext';
import styles from './ResumeCard.module.css';

interface ResumeCardProps {
  resume: ResumeItem;
  onEdit: (resume: ResumeItem) => void;
  onDelete: (id: string) => void;
  onViewUsage: (resume: ResumeItem) => void;
  onToggleFavorite?: (id: string) => void;
}

export const ResumeCard: React.FC<ResumeCardProps> = ({
  resume,
  onEdit,
  onDelete,
  onViewUsage,
  onToggleFavorite
}) => {
  const router = useRouter();
  const { jobs } = useJobs();
  const usageCount = jobs.filter(j => j.resumeId === resume.id || j.resumeUsed === resume.title).length;

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target && target.closest && (
      target.closest(`.${styles.starBtn}`) || 
      target.closest('button') || 
      target.closest('a')
    )) {
      return;
    }
    router.push(`/app/resumes/${resume.id}`);
  };

  const handleDownloadPdf = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (resume.public_id) {
      try {
        const secureUrl = await getSignedUrl(resume.public_id, 'raw');
        downloadFile(secureUrl, resume.title + '.pdf');
      } catch (err) {
        console.error(err);
        alert('Could not download secure PDF resume.');
      }
    } else if (resume.pdfUrl) {
      downloadFile(resume.pdfUrl, resume.title + '.pdf');
    }
  };

  const handleDownloadSource = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (resume.sourceUrl) {
      downloadFile(resume.sourceUrl, resume.sourceName || 'source.tex');
    } else if (resume.sourceName) {
      alert(`Downloading ${resume.sourceName}...`);
    }
  };

  return (
    <div className={styles.card} onClick={handleCardClick}>
      {/* Top-Left Painted Corner for Favorite */}
      <button
        type="button"
        className={`${styles.cornerRibbon} ${resume.isFavorite ? styles.cornerRibbonActive : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite?.(resume.id);
        }}
        title={resume.isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
        aria-label={resume.isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
      />

      {/* Top Header Bar: Title + Kebab Menu */}
      <div className={styles.cardTopBar}>
        <div className={styles.titleArea}>
          <div className={styles.titleHeaderRow}>
            <h3 className={styles.title} title={resume.title}>{resume.title}</h3>
            {resume.version && (
              <span className={styles.versionText}>· {resume.version}</span>
            )}
          </div>
          <span className={styles.subMeta}>
            {resume.fileSize} • Uploaded {resume.dateAdded}
          </span>
        </div>

        {/* Modular Kebab Dropdown Menu (Top Right) */}
        <KebabMenu
          items={[
            { 
              label: 'Edit Details', 
              icon: <Edit3 size={14} />, 
              onClick: () => onEdit(resume) 
            },
            { 
              label: `Usage History (${usageCount})`, 
              icon: <History size={14} />, 
              onClick: () => onViewUsage(resume) 
            },
            { 
              label: 'Download PDF', 
              icon: <Download size={14} />, 
              onClick: (e: React.MouseEvent) => handleDownloadPdf(e) 
            },
            ...(resume.sourceName ? [{ 
              label: 'Download Source', 
              icon: <FileCode size={14} />, 
              onClick: (e: React.MouseEvent) => handleDownloadSource(e) 
            }] : []),
            { divider: true },
            { 
              label: 'Delete', 
              icon: <Trash2 size={14} />, 
              danger: true, 
              onClick: () => onDelete(resume.id) 
            },
          ]}
        />
      </div>

      {/* Tags Chips */}
      <div className={styles.tagsRow}>
        {resume.tags.map((tag, idx) => (
          <span key={idx} className={styles.tagChip}>
            #{tag}
          </span>
        ))}
      </div>

      {/* Usage History Counter Button */}
      <button 
        type="button" 
        className={styles.usageBadge} 
        onClick={() => onViewUsage(resume)}
        title="View applications using this resume"
      >
        <History size={14} />
        <span>Used in {usageCount} application{usageCount === 1 ? '' : 's'}</span>
      </button>

      {/* Footer Dual Download Action Buttons */}
      <div className={styles.footerActions}>
        <button 
          type="button"
          className={`${styles.actionBtn} ${styles.primaryActionBtn}`} 
          onClick={handleDownloadPdf}
        >
          <Download size={14} />
          <span>PDF</span>
        </button>

        {resume.sourceName ? (
          <button 
            type="button"
            className={styles.actionBtn} 
            onClick={handleDownloadSource}
            title={`Download ${resume.sourceName}`}
          >
            <FileCode size={14} />
            <span>Source</span>
          </button>
        ) : (
          <button 
            type="button"
            className={styles.actionBtn} 
            onClick={() => onEdit(resume)}
            style={{ opacity: 0.7 }}
          >
            <span>+ Add Source</span>
          </button>
        )}
      </div>
    </div>
  );
};
