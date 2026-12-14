'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ShieldCheck, FileCheck2, CheckCircle2, ChevronDown, Check } from 'lucide-react';
import styles from './LegalReviewModal.module.css';

export type LegalDocType = 'terms' | 'privacy';

interface LegalReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: LegalDocType;
  onAccept: (type: LegalDocType) => void;
}

export const LegalReviewModal: React.FC<LegalReviewModalProps> = ({
  isOpen,
  onClose,
  type,
  onAccept
}) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset scroll state when modal opens or document changes
  useEffect(() => {
    if (isOpen) {
      setHasScrolledToBottom(false);
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    }
  }, [isOpen, type]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, clientHeight, scrollHeight } = scrollRef.current;
    
    // Check if scrolled within 20px of bottom
    if (scrollTop + clientHeight >= scrollHeight - 20) {
      setHasScrolledToBottom(true);
    }
  };

  const handleAcceptClick = () => {
    if (hasScrolledToBottom) {
      onAccept(type);
      onClose();
    }
  };

  const isTerms = type === 'terms';
  const modalTitle = isTerms ? 'Review Terms & Conditions' : 'Review Privacy Policy';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="640px">
      <div className={styles.container}>
        {/* Document Header */}
        <div className={styles.documentHeader}>
          {isTerms ? (
            <FileCheck2 size={22} color="#2563eb" />
          ) : (
            <ShieldCheck size={22} color="#2563eb" />
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className={styles.documentTitle}>
              {isTerms ? 'ManageMe Terms of Service' : 'ManageMe Privacy Policy'}
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #6b7280)', marginTop: '4px' }}>
              Summary of key points. Read the <a href={isTerms ? '/terms' : '/privacy'} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-color, #2563eb)', textDecoration: 'underline' }}>full document here</a>.
            </span>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div 
          ref={scrollRef} 
          onScroll={handleScroll} 
          className={styles.scrollArea}
        >
          {isTerms ? (
            <>
              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>1. Acceptance of Terms</h4>
                <p className={styles.paragraph}>
                  By creating an account or accessing ManageMe, you agree to adhere to these Terms & Conditions. If you disagree with any portion of these terms, you must not create an account or use the application.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>2. User Accounts & Security</h4>
                <p className={styles.paragraph}>
                  You are solely responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>3. Acceptable Use Policy</h4>
                <p className={styles.paragraph}>
                  You agree not to upload malicious scripts, attempt to bypass rate limits, probe vulnerabilities in the infrastructure, or engage in automated scraping of ManageMe services.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>4. Content Ownership</h4>
                <p className={styles.paragraph}>
                  You retain 100% ownership and intellectual property rights over all resumes, career notes, application logs, and documents uploaded to your vault. ManageMe claims no ownership over your career data.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>5. Quotas & Storage Limits</h4>
                <ul className={styles.bulletList}>
                  <li><strong>Hobbyist (Free):</strong> Up to 15 job applications, 3 resume versions (25 MB storage), 2 projects, and 2 vault credentials.</li>
                  <li><strong>Builder Plan:</strong> Up to 100 job applications, 15 resume versions (150 MB storage), 6 projects, and 5 vault credentials.</li>
                  <li><strong>Professional Plan:</strong> Up to 1,000 job applications, 500 MB resume storage, and unlimited projects &amp; vault credentials.</li>
                </ul>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>6. Limitation of Liability</h4>
                <p className={styles.paragraph}>
                  ManageMe provides tools on an &quot;AS IS&quot; basis. We are not liable for indirect, incidental, or consequential damages resulting from platform downtime or data loss. Users can export their full data anytime from Settings.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>1. Privacy Commitment</h4>
                <p className={styles.paragraph}>
                  ManageMe is built on strict data privacy principles. We collect only the information necessary to provide your personal career tracking dashboard, resume management, and account security.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>2. Data We Collect</h4>
                <ul className={styles.bulletList}>
                  <li><strong>Account Credentials:</strong> Email address and encrypted authentication tokens.</li>
                  <li><strong>Job Application Records:</strong> Company names, roles, salary notes, and interview status.</li>
                  <li><strong>Resume Files:</strong> Stored securely as private encrypted assets with time-limited signed access URLs.</li>
                </ul>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>3. No Data Selling or Public AI Training</h4>
                <p className={styles.paragraph}>
                  We <strong>never sell</strong> your personal information or resume contents to recruiters, advertisers, or third-party brokers. We <strong>never use</strong> your uploaded documents or job notes to train public AI models.
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>4. Trusted Sub-processors</h4>
                <p className={styles.paragraph}>
                  We partner with SOC2-compliant cloud providers including Supabase (Database & Auth), Cloudinary (Encrypted Document Storage), and PostHog (Masked Product Analytics).
                </p>
              </div>

              <div className={styles.section}>
                <h4 className={styles.sectionHeading}>5. Your Rights (GDPR & CCPA)</h4>
                <p className={styles.paragraph}>
                  You have the complete right to access all your stored data, export your workspace in JSON or CSV at any time, or delete your account and all associated documents permanently from Settings.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Scroll Position Indicator */}
        <div className={`${styles.bottomIndicator} ${hasScrolledToBottom ? styles.bottomIndicatorSuccess : ''}`}>
          {hasScrolledToBottom ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={16} />
              You have reviewed the entire document
            </span>
          ) : (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ChevronDown size={16} />
              Please scroll down to the bottom to accept
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className={styles.actions}>
          <button 
            type="button" 
            onClick={onClose} 
            className={styles.declineBtn}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleAcceptClick}
            disabled={!hasScrolledToBottom}
            className={`${styles.acceptBtn} ${!hasScrolledToBottom ? styles.acceptBtnDisabled : ''}`}
          >
            <Check size={16} />
            <span>I Accept & Agree</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
