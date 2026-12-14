'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Activity,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useProfile } from '@/context/ProfileContext';
import { AdminTab, AdminStats, AdminUser, AdminInquiry } from '@/features/admin/types';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { MetricsOverview } from '@/features/admin/components/MetricsOverview';
import { TicketManager } from '@/features/admin/components/TicketManager';
import { UserManager } from '@/features/admin/components/UserManager';
import { SiteControls } from '@/features/admin/components/SiteControls';
import { SystemHealth } from '@/features/admin/components/SystemHealth';
import styles from './Admin.module.css';

export default function AdminPage() {
  const router = useRouter();
  const { profile, isLoading: isProfileLoading } = useProfile();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [needsSqlGrant, setNeedsSqlGrant] = useState(false);
  const [grantSqlHint, setGrantSqlHint] = useState<string | undefined>();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [serverAdminChecked, setServerAdminChecked] = useState(false);
  const [isServerAdmin, setIsServerAdmin] = useState(false);

  // Load collapsed sidebar preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem('manageme_admin_sidebar_collapsed');
      if (saved) setIsCollapsed(saved === 'true');
    } catch {
      // Ignore
    }
  }, []);

  const toggleSidebarCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('manageme_admin_sidebar_collapsed', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  // Fetch all admin telemetry
  const fetchAdminData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [statsRes, usersRes, inquiriesRes] = await Promise.allSettled([
        fetch('/api/admin/stats').then(r => r.ok ? r.json() : null),
        fetch('/api/admin/users').then(r => r.ok ? r.json() : null),
        fetch('/api/admin/inquiries').then(r => r.ok ? r.json() : null),
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
        if (statsRes.value.needsSqlGrant) {
          setNeedsSqlGrant(true);
          setGrantSqlHint(statsRes.value.grantSqlHint);
        }
      }

      if (usersRes.status === 'fulfilled' && usersRes.value) {
        setUsers(usersRes.value.users || []);
      }

      if (inquiriesRes.status === 'fulfilled' && inquiriesRes.value) {
        setInquiries(inquiriesRes.value.inquiries || []);
        if (inquiriesRes.value.needsSqlGrant) {
          setNeedsSqlGrant(true);
          setGrantSqlHint(inquiriesRes.value.grantSqlHint);
        }
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoadingData(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isProfileLoading) return;
    if (profile.isAdmin) {
      setIsServerAdmin(true);
      setServerAdminChecked(true);
      fetchAdminData();
      return;
    }

    let cancelled = false;
    fetch('/api/admin/verify')
      .then((r) => (r.ok ? r.json() : { isAdmin: false }))
      .then((data) => {
        if (cancelled) return;
        const allowed = Boolean(data?.isAdmin);
        setIsServerAdmin(allowed);
        setServerAdminChecked(true);
        if (allowed) {
          fetchAdminData();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsServerAdmin(false);
          setServerAdminChecked(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isProfileLoading, profile.isAdmin, fetchAdminData]);

  const hasAdminAccess = Boolean(profile.isAdmin || isServerAdmin);

  // Loading screen while verifying admin authorization
  if (isProfileLoading || !serverAdminChecked) {
    return (
      <div className={styles.adminContainer} style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className={styles.spinning} style={{ margin: '0 auto 12px auto', color: 'var(--brand-color)' }} />
          <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>Connecting to Super Admin Console...</p>
        </div>
      </div>
    );
  }

  // Access Denied Screen
  if (!hasAdminAccess) {
    return (
      <div className={styles.accessDeniedContainer}>
        <div className={styles.deniedIconWrap}>
          <ShieldAlert size={36} />
        </div>
        <h1 className={styles.deniedTitle}>Super Administrator Access Required</h1>
        <p className={styles.deniedText}>
          You do not have administrative credentials to view the ManageMe SaaS Super Admin Console.
          Please sign in with an authorized administrator account or return to your personal workspace.
        </p>
        <Link href="/app/dashboard" className={styles.smallBtn} style={{ padding: '8px 18px', fontSize: '0.9rem', fontWeight: 600 }}>
          <ArrowLeft size={16} />
          <span>Return to User Dashboard</span>
        </Link>
      </div>
    );
  }

  const tabTitles: Record<AdminTab, string> = {
    overview: 'Platform Overview & KPIs',
    users: 'User & Account Management',
    inquiries: 'Customer Support Desk',
    'site-controls': 'Site Announcements & Controls',
    health: 'System Diagnostics & Connectivity',
  };

  return (
    <div className={styles.adminShell}>
      {/* Dedicated Standalone Admin Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        stats={stats}
        userCount={users.length}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
      />

      {/* Main Admin Content View */}
      <div className={`${styles.adminMainArea} ${isCollapsed ? styles.adminMainAreaCollapsed : ''}`}>
        {/* Top Header Bar */}
        <header className={styles.adminTopBar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Super Admin</span>
            <ChevronRight size={14} color="var(--text-muted)" />
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{tabTitles[activeTab]}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Live Environment Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#10b981',
                background: 'rgba(16, 185, 129, 0.1)',
                padding: '4px 10px',
                borderRadius: '9999px',
                border: '1px solid rgba(16, 185, 129, 0.25)',
              }}
            >
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              <span>Production Live</span>
            </div>

            {/* Refresh Sync Button */}
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={fetchAdminData}
              disabled={isRefreshing}
              title="Sync latest records from Supabase"
            >
              <RefreshCw size={14} className={isRefreshing ? styles.spinning : ''} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync'}</span>
            </button>
          </div>
        </header>

        {/* Tab Content Container */}
        <main className={styles.adminContainer}>
          {activeTab === 'overview' && (
            <MetricsOverview
              stats={stats}
              isLoading={isLoadingData}
              onTabChange={setActiveTab}
            />
          )}

          {activeTab === 'users' && (
            <UserManager
              users={users}
              isLoading={isLoadingData}
              currentAdminId={profile.email ? users.find(u => u.email === profile.email)?.id : undefined}
              onRefresh={fetchAdminData}
            />
          )}

          {activeTab === 'inquiries' && (
            <TicketManager
              inquiries={inquiries}
              isLoading={isLoadingData}
              needsSqlGrant={needsSqlGrant}
              grantSqlHint={grantSqlHint}
              onRefresh={fetchAdminData}
            />
          )}

          {activeTab === 'site-controls' && (
            <SiteControls />
          )}

          {activeTab === 'health' && (
            <SystemHealth
              stats={stats}
              isLoading={isLoadingData}
              onRefresh={fetchAdminData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
