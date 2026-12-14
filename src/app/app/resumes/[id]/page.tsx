'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  FileCode, 
  Star, 
  Trash2, 
  Edit3, 
  ExternalLink,
  Briefcase,
  Maximize2,
  Calendar,
  HardDrive
} from 'lucide-react';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { downloadFile, getSignedUrl } from '@/lib/cloudinary/client';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { ResumeModal } from '@/features/resumes/components/ResumeModal';
import styles from './page.module.css';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ResumeDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { resumes, updateResume, deleteResume, toggleFavorite } = useResumes();
  const { jobs } = useJobs();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const resume = resumes.find(r => r.id === id);

  const [iframeError, setIframeError] = useState(false);
  const [previewSrc, setPreviewSrc] = useState('');
  const [cleanPdfUrl, setCleanPdfUrl] = useState('');

  // Fetch signed PDF URL dynamically for authenticated previews
  useEffect(() => {
    async function getSecurePreview() {
      if (!resume) return;
      if (resume.public_id) {
        try {
          const signedUrl = await getSignedUrl(resume.public_id, 'raw');
          const cleanUrl = signedUrl.replace('/fl_attachment/', '/');
          setCleanPdfUrl(cleanUrl);
          setPreviewSrc(`https://docs.google.com/gview?url=${encodeURIComponent(cleanUrl)}&embedded=true`);
          return;
        } catch (err) {
          console.warn('⚠️ Secure URL signing failed, falling back to default pdfUrl:', err);
        }
      }
      
      // Fallback for mock/local data or when signing fails
      if (resume.pdfUrl) {
        const cleanUrl = resume.pdfUrl.replace('/fl_attachment/', '/');
        setCleanPdfUrl(cleanUrl);
        setPreviewSrc(cleanUrl.startsWith('http')
          ? `https://docs.google.com/gview?url=${encodeURIComponent(cleanUrl)}&embedded=true`
          : cleanUrl
        );
      } else {
        setIframeError(true);
      }
    }
    getSecurePreview();
  }, [resume]);

  // Clean up blob URLs when component unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      if (resume?.pdfUrl && resume.pdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(resume.pdfUrl);
      }
    };
  }, [resume?.pdfUrl]);

  if (!resume) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <h2>Resume Not Found</h2>
        <p>The requested resume variant does not exist or has been removed.</p>
        <Link href="/app/resumes" className={styles.backLink} style={{ justifyContent: 'center', marginTop: '16px' }}>
          <ArrowLeft size={16} />
          <span>Back to Resume Manager</span>
        </Link>
      </div>
    );
  }

  // Find all job applications linked to this resume (using ID or fallback title)
  const linkedJobs = jobs.filter(
    j => j.resumeId === resume.id || j.resumeUsed === resume.title
  );

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${resume.title}"?`)) {
      deleteResume(resume.id);
      router.push('/app/resumes');
    }
  };

  const handleDownloadPdf = async () => {
    if (resume.public_id) {
      try {
        const secureUrl = await getSignedUrl(resume.public_id, 'raw');
        downloadFile(secureUrl, resume.title + '.pdf');
      } catch (err) {
        console.error(err);
        alert('Could not download secure PDF.');
      }
    } else if (resume.pdfUrl) {
      downloadFile(resume.pdfUrl, resume.title + '.pdf');
    } else {
      alert('No PDF file associated with this resume.');
    }
  };

  const handleDownloadSource = () => {
    if (resume.sourceUrl) {
      downloadFile(resume.sourceUrl, resume.sourceName || 'source.tex');
    } else if (resume.sourceName) {
      alert(`Downloading ${resume.sourceName}...`);
    }
  };

  const iframeSrc = previewSrc;

  return (
    <div className={styles.container}>
      {/* Top Bar Navigation & Actions */}
      <div className={styles.topBar}>
        <Link href="/app/resumes" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Resume Manager</span>
        </Link>

        <div className={styles.topActions}>
          <button 
            className={`${styles.actionBtn} ${resume.isFavorite ? styles.favoriteBtn : ''}`}
            onClick={() => toggleFavorite(resume.id)}
          >
            <Star size={16} fill={resume.isFavorite ? "#f59e0b" : "none"} />
            <span>{resume.isFavorite ? 'Favorite ⭐' : 'Mark Favorite'}</span>
          </button>

          <button className={styles.actionBtn} onClick={() => setIsEditModalOpen(true)}>
            <Edit3 size={16} />
            <span>Edit Details</span>
          </button>

          <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={handleDelete}>
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className={styles.grid}>
        {/* Left Column: Interactive Resume Preview */}
        <div className={styles.previewCard}>
          <div className={styles.previewHeader}>
            <h2 className={styles.previewTitle}>
              <FileText size={18} color="var(--brand-color)" />
              Document Preview ({resume.pdfName})
            </h2>

            <div className={styles.previewActions}>
              <button className={styles.actionBtn} onClick={handleDownloadPdf}>
                <Download size={14} />
                <span>Download PDF</span>
              </button>
              {cleanPdfUrl && (
                <a href={cleanPdfUrl} target="_blank" rel="noopener noreferrer" className={styles.actionBtn}>
                  <Maximize2 size={14} />
                  <span>Open Fullscreen</span>
                </a>
              )}
            </div>
          </div>

          <div className={styles.viewerContainer}>
            {iframeSrc && !iframeError ? (
              <iframe 
                src={iframeSrc} 
                className={styles.iframeViewer} 
                title={resume.title}
                onError={() => setIframeError(true)}
              />
            ) : (
              /* Fallback Visual Document Paper */
              <div className={styles.fallbackPaper}>
                <div className={styles.paperHeader}>
                  <div>
                    <h3 className={styles.paperTitle}>{resume.title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{resume.version} • {resume.pdfName}</span>
                  </div>
                  <FileText size={32} color="var(--brand-color)" />
                </div>

                <div className={styles.mockLinesBlock}>
                  <div className={styles.lineFull} style={{ height: '12px', background: 'var(--brand-color)', opacity: 0.8 }} />
                  <div className={styles.lineThreeQuarter} />
                  <div className={styles.lineHalf} />
                </div>

                <div className={styles.mockLinesBlock} style={{ marginTop: '24px' }}>
                  <div className={styles.lineFull} />
                  <div className={styles.lineFull} />
                  <div className={styles.lineThreeQuarter} />
                  <div className={styles.lineHalf} />
                </div>

                <div className={styles.mockLinesBlock} style={{ marginTop: '24px' }}>
                  <div className={styles.lineFull} />
                  <div className={styles.lineThreeQuarter} />
                  <div className={styles.lineHalf} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Metadata & Linked Applications */}
        <div className={styles.rightColumn}>
          {/* Metadata Card */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Resume Details</h3>
            
            <ul className={styles.metaList}>
              <li className={styles.metaItem}>
                <span className={styles.metaLabel}>Version Tag</span>
                <span className={styles.metaValue}>{resume.version}</span>
              </li>
              <li className={styles.metaItem}>
                <span className={styles.metaLabel}>File Size</span>
                <span className={styles.metaValue}>{resume.fileSize}</span>
              </li>
              <li className={styles.metaItem}>
                <span className={styles.metaLabel}>Date Added</span>
                <span className={styles.metaValue}>{resume.dateAdded}</span>
              </li>
              <li className={styles.metaItem}>
                <span className={styles.metaLabel}>PDF File</span>
                <span className={styles.metaValue}>{resume.pdfName}</span>
              </li>
              {resume.sourceName && (
                <li className={styles.metaItem}>
                  <span className={styles.metaLabel}>Source File</span>
                  <span className={styles.metaValue}>{resume.sourceName}</span>
                </li>
              )}
            </ul>

            <div style={{ marginTop: '8px' }}>
              <span className={styles.metaLabel} style={{ fontSize: '0.8rem', display: 'block', marginBottom: '8px' }}>Targeted Tags</span>
              <div className={styles.tagGroup}>
                {resume.tags.map((tag, idx) => (
                  <span key={idx} className={styles.tagChip}>#{tag}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Download Action Buttons */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Downloads</h3>
            <div className={styles.downloadGroup}>
              <button className={`${styles.downloadBtn} ${styles.primaryDownloadBtn}`} onClick={handleDownloadPdf}>
                <Download size={16} />
                <span>Download PDF ({resume.pdfName})</span>
              </button>

              {resume.sourceName ? (
                <button className={styles.downloadBtn} onClick={handleDownloadSource}>
                  <FileCode size={16} />
                  <span>Download Source ({resume.sourceName})</span>
                </button>
              ) : (
                <button className={styles.downloadBtn} onClick={() => setIsEditModalOpen(true)} style={{ opacity: 0.7 }}>
                  <FileCode size={16} />
                  <span>+ Add Source File (.tex / .docx)</span>
                </button>
              )}
            </div>
          </div>

          {/* Linked Applications List */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>
              <Briefcase size={18} color="var(--brand-color)" />
              Linked Applications ({linkedJobs.length})
            </h3>

            {linkedJobs.length > 0 ? (
              <div className={styles.jobList}>
                {linkedJobs.map((job) => (
                  <div key={job.id} className={styles.jobItem}>
                    <div className={styles.jobLeft}>
                      <div className={styles.companyLogo}>
                        {job.company.charAt(0)}
                      </div>
                      <div>
                        <h4 className={styles.jobRole}>{job.role}</h4>
                        <span className={styles.companyName}>{job.company}</span>
                      </div>
                    </div>
                    <Link href={`/app/jobs/${job.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-color)' }}>
                      <span>View</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>
                No job applications currently use this resume variant.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <ResumeModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(data) => {
            updateResume(data as any);
            setIsEditModalOpen(false);
          }}
          initialData={resume}
        />
      )}
    </div>
  );
}
