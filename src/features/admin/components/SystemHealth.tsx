'use client';

import React, { useState } from 'react';
import {
  Database,
  Shield,
  Cloud,
  Mail,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  ExternalLink,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import { AdminStats, SystemServiceStatus } from '../types';
import styles from '@/app/admin/Admin.module.css';

interface SystemHealthProps {
  stats: AdminStats | null;
  isLoading: boolean;
  onRefresh: () => Promise<void>;
}

export const SystemHealth: React.FC<SystemHealthProps> = ({
  stats,
  isLoading,
  onRefresh,
}) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSql, setShowSql] = useState(false);

  const grantSql = `-- Run this in your Supabase SQL Editor to grant table privileges to service_role:
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(grantSql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const getStatusIcon = (status: SystemServiceStatus['status']) => {
    switch (status) {
      case 'operational':
        return <CheckCircle2 size={18} color="#10b981" />;
      case 'warning':
        return <AlertTriangle size={18} color="#f59e0b" />;
      case 'degraded':
        return <XCircle size={18} color="#ef4444" />;
    }
  };

  const services = stats?.systemHealth;

  return (
    <div>
      {/* System Services Status Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        {/* Supabase DB */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} color="var(--brand-color)" />
              <span className={styles.cardLabel}>{services?.database?.name || 'Supabase Database'}</span>
            </div>
            {getStatusIcon(services?.database?.status || 'operational')}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {services?.database?.status === 'operational' ? 'Operational' : 'Attention Needed'}
          </div>
          <div className={styles.cardSubtext}>
            <span>{services?.database?.description || 'Connected'}</span>
            {services?.database?.latencyMs !== undefined && (
              <span>• {services.database.latencyMs}ms</span>
            )}
          </div>
        </div>

        {/* Supabase Auth */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#10b981" />
              <span className={styles.cardLabel}>{services?.auth?.name || 'Supabase Auth'}</span>
            </div>
            {getStatusIcon(services?.auth?.status || 'operational')}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Operational
          </div>
          <div className={styles.cardSubtext}>
            <span>{services?.auth?.description || 'Auth API responding'}</span>
            {services?.auth?.latencyMs !== undefined && (
              <span>• {services.auth.latencyMs}ms</span>
            )}
          </div>
        </div>

        {/* Cloudinary */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cloud size={18} color="#3b82f6" />
              <span className={styles.cardLabel}>{services?.storage?.name || 'Cloudinary CDN'}</span>
            </div>
            {getStatusIcon(services?.storage?.status || 'operational')}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {services?.storage?.status === 'operational' ? 'Operational' : 'Warning'}
          </div>
          <div className={styles.cardSubtext}>
            <span>{services?.storage?.description || 'Media bucket active'}</span>
          </div>
        </div>

        {/* Resend */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={18} color="#ec4899" />
              <span className={styles.cardLabel}>{services?.email?.name || 'Resend Email'}</span>
            </div>
            {getStatusIcon(services?.email?.status || 'operational')}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {services?.email?.status === 'operational' ? 'Operational' : 'Attention'}
          </div>
          <div className={styles.cardSubtext}>
            <span>{services?.email?.description || 'Ready for dispatches'}</span>
          </div>
        </div>
      </div>

      {/* Advanced Database Permissions (Collapsible) */}
      <div style={{ marginTop: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setShowSql(!showSql)}
          className={styles.smallBtn}
          style={{ padding: '8px 14px', fontSize: '0.82rem' }}
        >
          <Terminal size={14} />
          <span>{showSql ? 'Hide SQL Grant Helper' : 'Advanced: View Supabase Service Role Grant SQL'}</span>
        </button>

        {showSql && (
          <div className={styles.metricCard} style={{ padding: '1.25rem', marginTop: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Run this one-time query in Supabase SQL Editor if table permissions require <code>service_role</code> access:
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className={styles.smallBtn} onClick={handleCopySql}>
                  {copiedSql ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                  <span>{copiedSql ? 'Copied!' : 'Copy SQL'}</span>
                </button>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.smallBtn}
                >
                  <ExternalLink size={13} />
                  <span>SQL Editor</span>
                </a>
              </div>
            </div>

            <pre
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '0.78rem',
                fontFamily: 'monospace',
                color: 'var(--text-primary)',
                overflowX: 'auto',
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {grantSql}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
