'use client';

import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  Briefcase, 
  FileText, 
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { CategoryCard } from '@/features/dashboard/components/CategoryCard';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { FeatureSpotlight } from '@/features/changelog';
import Link from 'next/link';

export default function HomeDashboard() {
  const { jobs } = useJobs();
  const { resumes } = useResumes();

  const stats = useMemo(() => {
    const active = jobs.filter(j => j.status === 'Applied' || j.status === 'Interviewing').length;
    const interviewing = jobs.filter(j => j.status === 'Interviewing').length;
    const offered = jobs.filter(j => j.status === 'Offered').length;
    const rejected = jobs.filter(j => j.status === 'Rejected').length;
    const total = jobs.length;

    return { active, interviewing, offered, rejected, total };
  }, [jobs]);

  // Recent 5 jobs for activity feed
  const recentJobs = useMemo(() => jobs.slice(0, 5), [jobs]);

  const statusColor: Record<string, string> = {
    Saved: '#8b5cf6',
    Applied: '#3b82f6',
    Interviewing: '#f59e0b',
    Offered: '#10b981',
    Rejected: '#ef4444',
  };

  const statusIcon: Record<string, React.ReactNode> = {
    Saved: <TrendingUp size={14} />,
    Applied: <AlertCircle size={14} />,
    Interviewing: <Clock size={14} />,
    Offered: <CheckCircle2 size={14} />,
    Rejected: <XCircle size={14} />,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Welcome Banner */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 6px' }}>
            Welcome back 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
            You have <strong>{stats.active}</strong> active application{stats.active !== 1 ? 's' : ''} and <strong>{resumes.length}</strong> resume{resumes.length !== 1 ? 's' : ''} on file.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div data-tour="dashboard-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <CategoryCard title="Total Applied" count={stats.total} icon={<Briefcase size={18}/>} color="blue" />
        <CategoryCard title="Interviewing" count={stats.interviewing} icon={<Clock size={18}/>} color="yellow" />
        <CategoryCard title="Offers" count={stats.offered} icon={<CheckCircle2 size={18}/>} color="green" />
        <div data-tour="dashboard-resumes">
          <CategoryCard title="Resumes" count={resumes.length} icon={<FileText size={18}/>} color="purple" />
        </div>
      </div>

      {/* Bottom Row: Recent Activity + Pipeline Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Recent Applications */}
        <div data-tour="dashboard-recent" style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Recent Applications</h2>
            <Link href="/app/jobs" style={{ fontSize: '0.8rem', color: 'var(--brand-color)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No applications yet. <Link href="/app/jobs" style={{ color: 'var(--brand-color)' }}>Add your first job →</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentJobs.map(job => (
                <div key={job.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 12px',
                  background: 'var(--bg-app)',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{job.company}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '2px' }}>{job.role}</div>
                  </div>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    fontSize: '0.75rem', fontWeight: 600,
                    color: statusColor[job.status] || '#6b7280',
                    background: `${statusColor[job.status] || '#6b7280'}18`,
                    padding: '3px 9px', borderRadius: '20px'
                  }}>
                    {statusIcon[job.status]}
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Application Pipeline Breakdown */}
        <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '20px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 16px' }}>Pipeline Breakdown</h2>

          {stats.total === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Your pipeline is empty. Start applying!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: 'Saved', count: jobs.filter(j => j.status === 'Saved').length, color: '#8b5cf6' },
                { label: 'Applied', count: jobs.filter(j => j.status === 'Applied').length, color: '#3b82f6' },
                { label: 'Interviewing', count: jobs.filter(j => j.status === 'Interviewing').length, color: '#f59e0b' },
                { label: 'Offered', count: jobs.filter(j => j.status === 'Offered').length, color: '#10b981' },
                { label: 'Rejected', count: jobs.filter(j => j.status === 'Rejected').length, color: '#ef4444' },
              ].map(row => (
                <div key={row.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>{row.label}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{row.count}</span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '10px', background: 'var(--border-subtle)', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: stats.total > 0 ? `${(row.count / stats.total) * 100}%` : '0%',
                      background: row.color,
                      borderRadius: '10px',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {stats.total > 0 && (
            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <span>Success rate</span>
              <strong style={{ color: '#10b981' }}>
                {stats.total > 0 ? Math.round((stats.offered / stats.total) * 100) : 0}%
              </strong>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
