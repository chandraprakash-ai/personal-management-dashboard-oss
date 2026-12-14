'use client';

import React, { useState } from 'react';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { Search, FileText, Calendar, Layers, CheckCircle, X, Eye } from 'lucide-react';
import { getSignedUrl } from '@/lib/cloudinary/client';
import styles from './ResumeSelectorModal.module.css';

interface ResumeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedResumeId?: string;
  onSelect: (resumeId: string, resumeTitle: string) => void;
}

export const ResumeSelectorModal: React.FC<ResumeSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedResumeId,
  onSelect
}) => {
  const { resumes } = useResumes();
  const [searchQuery, setSearchQuery] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredResumes = resumes.filter(resume => {
    const query = searchQuery.toLowerCase();
    const matchesTitle = resume.title.toLowerCase().includes(query);
    const matchesTags = resume.tags?.some(tag => tag.toLowerCase().includes(query));
    return matchesTitle || matchesTags;
  });

  const handlePreviewClick = async (e: React.MouseEvent, publicId: string, fallbackUrl?: string) => {
    e.stopPropagation();
    if (publicId) {
      try {
        const secureUrl = await getSignedUrl(publicId, 'raw');
        setPreviewUrl(secureUrl);
        return;
      } catch (err) {
        console.warn('⚠️ Secure preview URL signing failed, falling back to direct URL:', err);
      }
    }
    
    if (fallbackUrl) {
      setPreviewUrl(fallbackUrl);
    } else {
      alert('Could not generate preview link.');
    }
  };

  const closeLightbox = () => {
    setPreviewUrl(null);
  };

  const handleCardClick = (id: string, title: string) => {
    onSelect(id, title);
    onClose();
  };

  // Google Docs PDF viewer URL generator
  const getIframeSrc = (url: string) => {
    const cleanUrl = url.replace('http://', 'https://');
    return `https://docs.google.com/gview?url=${encodeURIComponent(cleanUrl)}&embedded=true`;
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close Selector">
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className={styles.header}>
          <h3 className={styles.titleHeading}>Select a Resume</h3>
          <p className={styles.subtitle}>Choose a resume variant to link to this job application</p>
        </div>

        {/* Search Bar */}
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} size={18} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search resumes by title or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>

        {/* Horizontal Card List */}
        {filteredResumes.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No resumes found. Go to the Resume Manager to upload one!</p>
          </div>
        ) : (
          <div className={styles.horizontalScrollList}>
            {filteredResumes.map(resume => {
              const isSelected = selectedResumeId === resume.id;
              return (
                <div
                  key={resume.id}
                  className={`${styles.card} ${isSelected ? styles.cardSelected : ''}`}
                  onClick={() => handleCardClick(resume.id, resume.title)}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.docIconWrapper}>
                      <FileText size={20} className={styles.docIcon} />
                    </div>
                    {isSelected ? (
                      <CheckCircle size={20} className={styles.checkIcon} />
                    ) : resume.pdfUrl ? (
                      <button
                        type="button"
                        className={styles.previewBtn}
                        onClick={(e) => handlePreviewClick(e, resume.public_id || '', resume.pdfUrl)}
                        title="Preview PDF"
                      >
                        <Eye size={16} />
                      </button>
                    ) : null}
                  </div>

                  <div className={styles.cardBody}>
                    <h4 className={styles.cardTitle}>{resume.title}</h4>
                    <div className={styles.metaRow}>
                      <span className={styles.metaItem}>
                        <Layers size={12} />
                        {resume.version}
                      </span>
                      <span className={styles.metaItem}>
                        <Calendar size={12} />
                        {resume.dateAdded}
                      </span>
                    </div>
                  </div>

                  {resume.tags && resume.tags.length > 0 && (
                    <div className={styles.tagsContainer}>
                      {resume.tags.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className={styles.tag}>
                          #{tag}
                        </span>
                      ))}
                      {resume.tags.length > 2 && (
                        <span className={styles.tagMore}>+{resume.tags.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox PDF Preview Overlay */}
      {previewUrl && (
        <div className={styles.lightboxOverlay} onClick={closeLightbox}>
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.lightboxCloseBtn} onClick={closeLightbox} aria-label="Close Preview">
              <X size={20} />
            </button>
            <iframe
              src={getIframeSrc(previewUrl)}
              className={styles.iframeViewer}
              title="Resume Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
};
