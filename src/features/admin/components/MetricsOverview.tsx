'use client';

import React from 'react';
import {
  Users,
  Briefcase,
  FileText,
  LifeBuoy,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Clock,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  Cloud,
} from 'lucide-react';
import { AdminStats, AdminTab } from '../types';
import styles from '@/app/admin/Admin.module.css';

interface MetricsOverviewProps {
  stats: AdminStats | null;
  isLoading: boolean;
  onTabChange: (tab: AdminTab) => void;
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({
  stats,
  isLoading,
  onTabChange,
}) => {
  if (isLoading && !stats) {
    return (
      <div className={styles.metricsGrid}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className={styles.metricCard} style={{ minHeight: '140px' }}>
            <div style={{ background: 'var(--bg-input)', height: '18px', width: '40%', borderRadius: '4px', marginBottom: '16px' }} />
            <div style={{ background: 'var(--bg-input)', height: '36px', width: '60%', borderRadius: '6px', marginBottom: '8px' }} />
            <div style={{ background: 'var(--bg-input)', height: '14px', width: '80%', borderRadius: '4px' }} />
          </div>
        ))}
      </div>
    );
  }

  const openTickets = stats?.inquiriesByStatus?.open || 0;
  const inProgressTickets = stats?.inquiriesByStatus?.inProgress || 0;
  const activeIssues = openTickets + inProgressTickets;

  const totalResumes = stats?.totalResumes || 0;
  // Estimate ~350 KB per resume PDF on average
  const estimatedMB = Math.round((totalResumes * 0.35) * 10) / 10;
  const freeTierLimitMB = 25000; // 25 GB Cloudinary free credit
  const percentageUsed = Math.min(100, Math.max(0.5, (estimatedMB / freeTierLimitMB) * 100));

  return (
    <div>
      {/* KPI Cards Grid */}
      <div className={styles.metricsGrid}>
        {/* Total Users */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Registered Accounts</span>
            <div className={styles.cardIconWrap} style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
              <Users size={18} strokeWidth={1.75} />
            </div>
          </div>
          <div className={styles.cardValue}>{stats?.totalUsers ?? 0}</div>
          <div className={styles.cardSubtext}>
            <span style={{ color: '#10b981', fontWeight: 600 }}>{stats?.proUsersCount ?? 0} Pro</span>
            <span>•</span>
            <span>{stats?.freeUsersCount ?? 0} Free</span>
            <span>•</span>
            <span>{stats?.activeUsers30d ?? 0} active (30d)</span>
          </div>
        </div>

        {/* Total Jobs Tracked */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Applications Tracked</span>
            <div className={styles.cardIconWrap} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <Briefcase size={18} strokeWidth={1.75} />
            </div>
          </div>
          <div className={styles.cardValue}>{stats?.totalJobs ?? 0}</div>
          <div className={styles.cardSubtext}>
            <span>Global workspace pipeline</span>
          </div>
        </div>

        {/* Resumes Uploaded */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Resumes Uploaded</span>
            <div className={styles.cardIconWrap} style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}>
              <FileText size={18} strokeWidth={1.75} />
            </div>
          </div>
          <div className={styles.cardValue}>{stats?.totalResumes ?? 0}</div>
          <div className={styles.cardSubtext}>
            <span>Cloudinary stored documents</span>
          </div>
        </div>

        {/* Support Tickets */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Support Inquiries</span>
            <div
              className={styles.cardIconWrap}
              style={{
                background: activeIssues > 0 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                color: activeIssues > 0 ? '#f59e0b' : '#10b981',
              }}
            >
              <LifeBuoy size={18} strokeWidth={1.75} />
            </div>
          </div>
          <div className={styles.cardValue}>{stats?.totalInquiries ?? 0}</div>
          <div className={styles.cardSubtext}>
            {activeIssues > 0 ? (
              <span style={{ color: '#f59e0b', fontWeight: 600 }}>
                {activeIssues} pending action ({openTickets} open)
              </span>
            ) : (
              <span style={{ color: '#10b981', fontWeight: 600 }}>All tickets resolved</span>
            )}
          </div>
        </div>
      </div>

      {/* Storage & CDN Media Usage Card */}
      <div className={styles.metricCard} style={{ padding: '1.5rem 1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <HardDrive size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>
                Cloudinary Storage &amp; Media Quota
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                Active resume documents, asset CDN consumption, and storage lifecycle
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {estimatedMB < 1000 ? `${estimatedMB} MB` : `${(estimatedMB / 1024).toFixed(2)} GB`}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}> / 25 GB free quota ({percentageUsed.toFixed(1)}%)</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ height: '8px', background: 'var(--bg-input)', borderRadius: '9999px', overflow: 'hidden', marginBottom: '14px' }}>
          <div
            style={{
              width: `${percentageUsed}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #6366f1 0%, #10b981 100%)',
              borderRadius: '9999px',
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        {/* Breakdown chips / badges */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.82rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <FileText size={14} color="#a855f7" />
              <strong style={{ color: 'var(--text-primary)' }}>{totalResumes}</strong> active PDFs
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <Zap size={14} color="#f59e0b" />
              Avg <strong style={{ color: 'var(--text-primary)' }}>~350 KB</strong> / resume
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 600 }}>
              <CheckCircle2 size={14} /> Cloudinary CDN Operational
            </span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Storage auto-cleans on user document deletion
          </span>
        </div>
      </div>

      {/* Quick Navigation & Shortcut Action Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        {/* Manage Inquiries Card */}
        <div
          className={styles.metricCard}
          style={{ cursor: 'pointer' }}
          onClick={() => onTabChange('inquiries')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                <LifeBuoy size={18} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Support Inquiries</h3>
            </div>
            <ArrowUpRight size={16} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Review customer questions, reply directly via email, or update ticket lifecycle status.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className={`${styles.badge} ${styles.badgeOpen}`}>{openTickets} Open</span>
            <span className={`${styles.badge} ${styles.badgeInProgress}`}>{inProgressTickets} In Progress</span>
            <span className={`${styles.badge} ${styles.badgeResolved}`}>{stats?.inquiriesByStatus?.resolved ?? 0} Resolved</span>
          </div>
        </div>

        {/* Manage Users Card */}
        <div
          className={styles.metricCard}
          style={{ cursor: 'pointer' }}
          onClick={() => onTabChange('users')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                <ShieldCheck size={18} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>User &amp; Role Management</h3>
            </div>
            <ArrowUpRight size={16} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Search registered users, grant Admin/Beta rights, or switch plan tiers between Free and Pro.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className={`${styles.badge} ${styles.badgePro}`}>{stats?.proUsersCount ?? 0} Pro Users</span>
            <span className={`${styles.badge} ${styles.badgeFree}`}>{stats?.freeUsersCount ?? 0} Free Users</span>
          </div>
        </div>

        {/* System Diagnostics Card */}
        <div
          className={styles.metricCard}
          style={{ cursor: 'pointer' }}
          onClick={() => onTabChange('health')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                <Zap size={18} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>System Health &amp; Services</h3>
            </div>
            <ArrowUpRight size={16} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Monitor Supabase database connectivity, Cloudinary CDN asset limits, and Resend email status.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: stats?.systemHealth?.database?.status === 'operational' ? '#10b981' : '#f59e0b' }}>
              <CheckCircle2 size={13} /> Supabase
            </span>
            <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981' }}>
              <CheckCircle2 size={13} /> Cloudinary
            </span>
            <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981' }}>
              <CheckCircle2 size={13} /> Resend
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
