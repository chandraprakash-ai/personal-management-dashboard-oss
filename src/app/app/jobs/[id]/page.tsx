'use client';

import React, { use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  MapPin, 
  Banknote, 
  Calendar, 
  FileText, 
  Mail, 
  User,
  CheckCircle,
  ExternalLink,
  Download,
  Trash2,
  Edit,
  FileCode,
  Star,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { downloadFile, getSignedUrl } from '@/lib/cloudinary/client';
import { JobModal } from '@/features/jobs/components/JobModal';
import { JobDescription } from '@/features/jobs/components/JobDescription';
import { JobApplication } from '@/features/jobs/data/mockJobs';
import styles from './page.module.css';

const STATUS_OPTIONS: { name: JobApplication['status']; color: JobApplication['iconColor'] }[] = [
  { name: 'Saved', color: 'purple' },
  { name: 'Applied', color: 'blue' },
  { name: 'Interviewing', color: 'yellow' },
  { name: 'Offered', color: 'green' },
  { name: 'Rejected', color: 'red' },
];

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function JobDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { jobs, updateJob, deleteJob } = useJobs();
  const { resumes } = useResumes();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const statusMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setIsStatusMenuOpen(false);
      }
    };
    if (isStatusMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isStatusMenuOpen]);
  
  const job = jobs.find((j) => j.id === id);
  const linkedResume = resumes.find(r => r.id === job?.resumeId);

  const handleDownloadPdf = async () => {
    if (linkedResume?.public_id) {
      try {
        const secureUrl = await getSignedUrl(linkedResume.public_id, 'raw');
        downloadFile(secureUrl, (linkedResume.title || 'Resume') + '.pdf');
      } catch (err) {
        console.error(err);
        alert('Could not download secure PDF.');
      }
    } else if (linkedResume?.pdfUrl) {
      downloadFile(linkedResume.pdfUrl, (linkedResume.title || 'Resume') + '.pdf');
    } else {
      alert('No PDF file associated with this resume.');
    }
  };

  const handleDownloadLaTeX = () => {
    if (linkedResume?.sourceUrl) {
      downloadFile(linkedResume.sourceUrl, (linkedResume.title || 'Resume') + '_source.zip');
    } else {
      alert('No LaTeX/Source files associated with this resume.');
    }
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this job application?')) {
      deleteJob(id);
      router.push('/app/jobs');
    }
  };

  const handleEdit = (updatedJob: Omit<JobApplication, 'id'> | JobApplication) => {
    updateJob(updatedJob as JobApplication);
    setIsEditModalOpen(false);
  };

  const activeTimeline = (job?.timeline || []).filter(
    (event) => (event.title || '').trim() !== '' || (event.date || '').trim() !== '' || (event.description || '').trim() !== ''
  );

  const handleToggleTimeline = (index: number) => {
    if (!job) return;
    const targetStage = activeTimeline[index];
    if (!targetStage) return;

    const isTurningOn = !targetStage.completed;

    const updatedTimeline = activeTimeline.map((event, i) => {
      if (isTurningOn) {
        if (i <= index) return { ...event, completed: true };
      } else {
        if (i >= index) return { ...event, completed: false };
      }
      return event;
    });

    updateJob({ ...job, timeline: updatedTimeline });
  };

  if (!job) {
    return (
      <div className={styles.notFoundContainer}>
        <h2>Job Application Not Found</h2>
        <p>The application details you are trying to view do not exist or have been removed.</p>
        <Link href="/app/jobs" className={styles.backBtn}>
          <ArrowLeft size={16} />
          <span>Back to Tracker</span>
        </Link>
      </div>
    );
  }

  // Get status color tokens
  const statusColors: Record<string, string> = {
    Saved: styles.statusSaved,
    Applied: styles.statusApplied,
    Interviewing: styles.statusInterviewing,
    Offered: styles.statusOffered,
    Rejected: styles.statusRejected
  };

  return (
    <div className={styles.container}>
      {/* Breadcrumbs and Top Actions */}
      <div className={styles.topBar}>
        <Link href="/app/jobs" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Tracker</span>
        </Link>
        <div className={styles.topActions}>
          <button
            type="button"
            className={styles.actionBtn}
            style={
              job.isPriority
                ? {
                    borderColor: 'rgba(245, 158, 11, 0.45)',
                    background: 'rgba(245, 158, 11, 0.08)',
                    color: '#d97706',
                  }
                : undefined
            }
            onClick={() => updateJob({ ...job, isPriority: !job.isPriority })}
          >
            <Star size={14} fill={job.isPriority ? '#f59e0b' : 'none'} color={job.isPriority ? '#f59e0b' : 'currentColor'} />
            <span>{job.isPriority ? 'Priority' : 'Mark Priority'}</span>
          </button>
          <button className={styles.actionBtn} onClick={() => setIsEditModalOpen(true)}>
            <Edit size={14} />
            <span>Edit Details</span>
          </button>
          <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={handleDelete}>
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.companyLogo} ${styles[`bg-${job.iconColor}`]}`}>
            {job.company.charAt(0)}
          </div>
          <div>
            <h1 className={styles.jobTitle}>{job.role}</h1>
            <p className={styles.companySub}>{job.company}</p>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.statusDropdownWrap} ref={statusMenuRef}>
            <button
              type="button"
              className={`${styles.statusBadge} ${statusColors[job.status]}`}
              onClick={() => setIsStatusMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isStatusMenuOpen}
              title="Change application status"
            >
              <span>{job.status}</span>
              <ChevronDown size={13} />
            </button>
            {isStatusMenuOpen && (
              <div className={styles.statusDropdownMenu} role="listbox">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.name}
                    type="button"
                    role="option"
                    aria-selected={job.status === opt.name}
                    className={`${styles.statusDropdownOption} ${
                      job.status === opt.name ? styles.statusDropdownOptionActive : ''
                    }`}
                    onClick={() => {
                      updateJob({ ...job, status: opt.name, iconColor: opt.color });
                      setIsStatusMenuOpen(false);
                    }}
                  >
                    <span>{opt.name}</span>
                    {job.status === opt.name && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div className={styles.grid}>
        
        {/* Left Column: Details & Timeline */}
        <div className={styles.leftColumn}>
          
          {/* Job Description */}
          <div className={styles.card}>
            <div className={styles.cardHeaderRow}>
              <h2 className={styles.cardTitle}>Job Description</h2>
              {job.jobUrl && (
                <a href={job.jobUrl} target="_blank" rel="noopener noreferrer" className={styles.externalJobLink}>
                  <span>Original listing</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
            <JobDescription content={job.description} />
          </div>

          {/* Notes */}
          {job.notes && job.notes.trim() && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Application Notes</h2>
              <div className={styles.notesText}>{job.notes}</div>
            </div>
          )}

          {/* Timeline */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Application Timeline</h2>
            <div className={styles.timeline}>
              {activeTimeline.length === 0 ? (
                <p className={styles.timelineEventDesc} style={{ fontStyle: 'italic', opacity: 0.7 }}>
                  No timeline stages added yet. Edit job to add stages.
                </p>
              ) : (
                activeTimeline.map((event, index) => (
                  <div key={index} className={styles.timelineItem}>
                    <div className={styles.timelineLeft}>
                      <div 
                        className={`${styles.timelineDot} ${event.completed ? styles.dotCompleted : ''}`}
                        onClick={() => handleToggleTimeline(index)}
                        title={event.completed ? "Untick this and subsequent stages" : "Tick this and previous stages"}
                      >
                        {event.completed && <CheckCircle size={10} />}
                      </div>
                      {index < activeTimeline.length - 1 && <div className={styles.timelineLine} />}
                    </div>
                    <div className={styles.timelineContent}>
                      <span className={styles.timelineDate}>{event.date}</span>
                      <h3 className={styles.timelineEventTitle}>{event.title}</h3>
                      <p className={styles.timelineEventDesc}>{event.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Metadata & Linked Resume */}
        <div className={styles.rightColumn}>
          
          {/* Metadata Card */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Metadata</h2>
            <ul className={styles.metaList}>
              {job.location && job.location.trim() && (
                <li>
                  <MapPin size={18} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Location</span>
                    <span className={styles.metaVal}>{job.location}</span>
                  </div>
                </li>
              )}
              {job.salary && job.salary.trim() && (
                <li>
                  <Banknote size={18} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Salary</span>
                    <span className={styles.metaVal}>{job.salary}</span>
                  </div>
                </li>
              )}
              {job.dateApplied && job.dateApplied.trim() && (
                <li>
                  <Calendar size={18} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Date Applied</span>
                    <span className={styles.metaVal}>{job.dateApplied}</span>
                  </div>
                </li>
              )}
              {job.contactName && (
                <li>
                  <User size={18} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Point of Contact</span>
                    <span className={styles.metaVal}>{job.contactName}</span>
                  </div>
                </li>
              )}
              {job.contactEmail && (
                <li>
                  <Mail size={18} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Contact Email</span>
                    <a href={`mailto:${job.contactEmail}`} className={styles.metaEmailLink}>
                      {job.contactEmail}
                    </a>
                  </div>
                </li>
              )}
            </ul>
          </div>

          {/* Resume Card */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Linked Resume</h2>
            <div className={styles.resumeInfo}>
              <FileText size={32} className={styles.resumeIcon} />
              <div className={styles.resumeDetails}>
                <span className={styles.resumeName}>{linkedResume ? linkedResume.title : job.resumeUsed}</span>
                <span className={styles.resumeMeta}>Used for search optimization</span>
              </div>
            </div>

            {(job.resumeUsed !== 'Pending' || job.resumeId) && (
              <div className={styles.resumeActions}>
                <button className={styles.resumeBtn} onClick={handleDownloadPdf}>
                  <Download size={14} />
                  <span>Download PDF</span>
                </button>
                <button className={styles.resumeBtn} onClick={handleDownloadLaTeX}>
                  <FileCode size={14} />
                  <span>Download LaTeX</span>
                </button>
                <button className={`${styles.resumeBtn} ${styles.changeResumeBtn}`} onClick={() => setIsEditModalOpen(true)}>
                  <span>Change Resume</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      {job && (
        <JobModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEdit}
          initialData={job}
        />
      )}
    </div>
  );
}
