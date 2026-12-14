'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { ResumeItem } from '@/features/resumes/data/mockResumes';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { ArrowRight, Briefcase } from 'lucide-react';
import Link from 'next/link';
import styles from './UsageHistoryModal.module.css';

interface UsageHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeItem | null;
}

export const UsageHistoryModal: React.FC<UsageHistoryModalProps> = ({
  isOpen,
  onClose,
  resume
}) => {
  const { jobs } = useJobs();

  if (!resume) return null;

  // Find all jobs that use this resume (matching resumeId or title)
  const linkedJobs = jobs.filter(
    j => j.resumeId === resume.id || j.resumeUsed === resume.title
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Usage History: ${resume.title}`}
      maxWidth="500px"
    >
      <div className={styles.container}>
        <p className={styles.subText}>
          Showing all job applications in your tracker that were applied to using <strong>{resume.title}</strong>.
        </p>

        {linkedJobs.length > 0 ? (
          <div className={styles.jobList}>
            {linkedJobs.map((job) => (
              <Link 
                key={job.id} 
                href={`/app/jobs/${job.id}`} 
                onClick={onClose} 
                className={styles.jobItem}
                style={{ textDecoration: 'none', color: 'inherit', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div className={styles.jobLeft}>
                  <div className={styles.companyLogo}>
                    {job.company.charAt(0)}
                  </div>
                  <div>
                    <h4 className={styles.jobTitle}>{job.role}</h4>
                    <span className={styles.companySub}>{job.company} • {job.dateApplied}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', fontWeight: 600, color: 'var(--brand-color)' }}>
                  <span>View</span>
                  <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            No job applications are currently linked to this resume variant.
          </div>
        )}
      </div>
    </Modal>
  );
};
