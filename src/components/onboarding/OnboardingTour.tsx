'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
} from 'lucide-react';
import { useOnboarding } from '@/context/OnboardingContext';
import styles from './OnboardingTour.module.css';

interface RealtimeStep {
  target: string;
  badge: string;
  title: string;
  description: string;
  preferredPlacement: 'right' | 'bottom' | 'top';
}

const TOUR_STEPS: RealtimeStep[] = [
  {
    target: 'sidebar-new-job',
    badge: 'Step 1 of 5 · Action Center',
    title: 'New Application',
    description:
      'Hit this button anytime to log a job opportunity. Save the company name, role, salary, recruiter contact, and interview stage.',
    preferredPlacement: 'right',
  },
  {
    target: 'sidebar-jobs',
    badge: 'Step 2 of 5 · Kanban Pipeline',
    title: 'Visual Job Tracker',
    description:
      'Click here to view your Kanban board. Drag applications across Applied, Screening, Interviewing, and Offered to stay organized.',
    preferredPlacement: 'right',
  },
  {
    target: 'dashboard-kpis',
    badge: 'Step 3 of 5 · Pulse Metrics',
    title: 'Live Pipeline Metrics',
    description:
      'Here are your real-time stats. Watch your active counts, interview conversion rates, and total offers automatically tally up as you apply.',
    preferredPlacement: 'bottom',
  },
  {
    target: 'dashboard-resumes',
    badge: 'Step 4 of 5 · Document Management',
    title: 'Resume Manager',
    description:
      'Store and organize multiple versions of your resume in one place. Easily attach the right tailored resume to every application you track.',
    preferredPlacement: 'bottom',
  },
  {
    target: 'profile-popover',
    badge: 'Step 5 of 5 · Workspace & Personalization',
    title: 'Themes & Settings',
    description:
      'Open your profile panel anytime to switch color themes (Default Slate, Classic Steel, Terracotta, and more), manage your account preferences, or view the latest release notes.',
    preferredPlacement: 'right',
  },
];

export const OnboardingTour: React.FC = () => {
  const { isTourOpen, closeTour, completeTour } = useOnboarding();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number }>({ top: 100, left: 100 });
  const router = useRouter();
  const pathname = usePathname();
  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = TOUR_STEPS[currentStepIndex];

  // If tour opens while on another route, navigate to /dashboard first
  useEffect(() => {
    if (isTourOpen && pathname !== '/app/dashboard') {
      router.push('/app/dashboard');
    }
  }, [isTourOpen, pathname, router]);

  // Position calculation
  const updatePosition = useCallback(() => {
    if (!isTourOpen || !step) return;

    const findAndMeasure = () => {
      const el =
        document.querySelector(`[data-tour="${step.target}"]`) ||
        (step.target === 'profile-popover'
          ? document.querySelector('[data-tour="sidebar-profile"]')
          : null) ||
        (step.target === 'dashboard-resumes'
          ? document.querySelector('[data-tour="sidebar-resumes"]')
          : null);

      if (!el) return false;

      // Scroll into view if needed
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });

      const rect = el.getBoundingClientRect();
      const padded = {
        top: Math.max(0, rect.top - 6),
        left: Math.max(0, rect.left - 6),
        width: rect.width + 12,
        height: rect.height + 12,
      };
      setTargetRect(padded);

      // Compute tooltip position
      const tooltipWidth = 340;
      const tooltipHeight = 180;
      let top = padded.top;
      let left = padded.left;

      if (step.preferredPlacement === 'right') {
        left = padded.left + padded.width + 16;
        top = padded.top + padded.height / 2 - 80;
      } else if (step.preferredPlacement === 'bottom') {
        top = padded.top + padded.height + 14;
        left = padded.left + padded.width / 2 - tooltipWidth / 2;
      } else if (step.preferredPlacement === 'top') {
        top = padded.top - tooltipHeight - 14;
        left = padded.left + padded.width / 2 - tooltipWidth / 2;
      }

      // Boundary constraints
      const safeLeft = Math.max(16, Math.min(window.innerWidth - tooltipWidth - 16, left));
      const safeTop = Math.max(16, Math.min(window.innerHeight - tooltipHeight - 16, top));

      setTooltipPos({ top: safeTop, left: safeLeft });
      return true;
    };

    if (!findAndMeasure()) {
      const timer = setTimeout(() => {
        findAndMeasure();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isTourOpen, step]);

  // Open profile popover when reaching Step 5 (index 4), close otherwise
  useEffect(() => {
    if (!isTourOpen) {
      window.dispatchEvent(new CustomEvent('closeProfilePopover'));
      return;
    }

    if (currentStepIndex === 4) {
      window.dispatchEvent(new CustomEvent('openProfilePopover'));
      const t = setTimeout(() => {
        updatePosition();
      }, 70);
      return () => {
        clearTimeout(t);
        window.dispatchEvent(new CustomEvent('closeProfilePopover'));
      };
    } else {
      window.dispatchEvent(new CustomEvent('closeProfilePopover'));
    }
  }, [isTourOpen, currentStepIndex, updatePosition]);

  // Recalculate on step change or resize/scroll
  useEffect(() => {
    if (!isTourOpen) return;

    updatePosition();
    const handleScrollResize = () => updatePosition();

    window.addEventListener('resize', handleScrollResize);
    window.addEventListener('scroll', handleScrollResize, true);

    return () => {
      window.removeEventListener('resize', handleScrollResize);
      window.removeEventListener('scroll', handleScrollResize, true);
    };
  }, [isTourOpen, currentStepIndex, updatePosition]);

  const handleClose = useCallback(() => {
    window.dispatchEvent(new CustomEvent('closeProfilePopover'));
    closeTour();
  }, [closeTour]);

  const handleComplete = useCallback(() => {
    window.dispatchEvent(new CustomEvent('closeProfilePopover'));
    completeTour();
  }, [completeTour]);

  // Keyboard navigation
  useEffect(() => {
    if (!isTourOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        if (currentStepIndex < TOUR_STEPS.length - 1) {
          setCurrentStepIndex((i) => i + 1);
        } else {
          handleComplete();
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentStepIndex > 0) {
          setCurrentStepIndex((i) => i - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTourOpen, currentStepIndex, handleClose, handleComplete]);

  if (!isTourOpen) return null;

  const isLast = currentStepIndex === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      setCurrentStepIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((i) => i - 1);
    }
  };

  return (
    <div className={styles.tourRoot}>
      {/* Click outside to close or proceed */}
      <div className={styles.overlayMask} onClick={handleClose} />

      {/* Spotlight Cutout around the real element */}
      {targetRect && (
        <div
          className={styles.spotlightFrame}
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
          }}
        />
      )}

      {/* Floating Tooltip Bubble pointing to the real element */}
      <div
        ref={tooltipRef}
        className={styles.tooltipBubble}
        style={{
          top: `${tooltipPos.top}px`,
          left: `${tooltipPos.left}px`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.tooltipHeader}>
          <span className={styles.stepBadge}>
            <Sparkles size={11} />
            <span>{step.badge}</span>
          </span>

          <button
            className={styles.closeBtn}
            onClick={handleClose}
            title="Exit Tour"
          >
            <X size={14} />
          </button>
        </div>

        <h3 className={styles.tooltipTitle}>{step.title}</h3>
        <p className={styles.tooltipDesc}>{step.description}</p>

        <div className={styles.tooltipFooter}>
          <div className={styles.dotsRow}>
            {TOUR_STEPS.map((_, i) => (
              <div
                key={i}
                className={`${styles.dot} ${
                  i === currentStepIndex ? styles.dotActive : ''
                }`}
                onClick={() => setCurrentStepIndex(i)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </div>

          <div className={styles.footerButtons}>
            {currentStepIndex > 0 && (
              <button
                type="button"
                className={styles.backBtn}
                onClick={handleBack}
              >
                <ArrowLeft size={12} />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              className={styles.nextBtn}
              onClick={handleNext}
            >
              <span>{isLast ? 'Got it' : 'Next'}</span>
              {isLast ? <Check size={13} /> : <ArrowRight size={13} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
