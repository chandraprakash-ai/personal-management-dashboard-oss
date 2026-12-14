'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  Briefcase,
  FileText,
  ShieldCheck,
  Share2,
  Code2,
  CheckSquare,
  Link2,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Sparkles,
  HelpCircle,
  ChevronUp,
  Bell,
} from 'lucide-react';
import styles from './Sidebar.module.css';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { useProjects } from '@/features/projects/context/ProjectsContext';
import { JobModal } from '@/features/jobs/components/JobModal';
import { JobApplication } from '@/features/jobs/data/mockJobs';
import { useWhatsNew } from '@/features/changelog';
import { useProfile } from '@/context/ProfileContext';
import { useAnnouncements } from '@/context/AnnouncementContext';
import { ProfilePopover } from './ProfilePopover';

interface SidebarProps {
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ setIsMobileOpen }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { openDrawer, hasUnread, items } = useWhatsNew();
  const { hasUnseen, openAnnouncements } = useAnnouncements();
  const { profile } = useProfile();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAddJob, setShowAddJob] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  const { jobs, addJob } = useJobs();
  const { resumes } = useResumes();
  const { projects } = useProjects();

  const jobCount = jobs.length;
  const resumeCount = resumes.length;
  const projectCount = projects.length;

  // Build search results from jobs + resumes
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const jobHits = jobs
      .filter(j => j.company.toLowerCase().includes(q) || j.role.toLowerCase().includes(q))
      .slice(0, 5)
      .map(j => ({ type: 'job' as const, id: j.id, label: j.company, sub: j.role, href: '/app/jobs' }));
    const resumeHits = resumes
      .filter(r => (r.title || r.pdfName || '').toLowerCase().includes(q) || (r.tags || []).some((t: string) => t.toLowerCase().includes(q)))
      .slice(0, 3)
      .map(r => ({ type: 'resume' as const, id: r.id, label: r.title || r.pdfName, sub: 'Resume', href: '/app/resumes' }));
    return [...jobHits, ...resumeHits];
  }, [searchQuery, jobs, resumes]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAddJob = async (data: Omit<JobApplication, 'id'> | JobApplication) => {
    await addJob(data as Omit<JobApplication, 'id'>);
    setShowAddJob(false);
  };

  useEffect(() => {
    if (isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  }, [isCollapsed]);

  // Listen for programmatic open/close from the interactive tour
  useEffect(() => {
    const handleOpen = () => setIsProfileOpen(true);
    const handleClose = () => setIsProfileOpen(false);
    window.addEventListener('openProfilePopover', handleOpen);
    window.addEventListener('closeProfilePopover', handleClose);
    return () => {
      window.removeEventListener('openProfilePopover', handleOpen);
      window.removeEventListener('closeProfilePopover', handleClose);
    };
  }, []);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  // Close sidebar on mobile when a link is clicked
  const closeMobileSidebar = () => {
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
    document.body.classList.remove('sidebar-mobile-open');
  };

  const initial = (profile.fullName || profile.email || 'U').charAt(0).toUpperCase();

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      <div className={styles.backdrop} onClick={closeMobileSidebar} />

      <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
        <div className={styles.topSection}>
          {/* Brand */}
          <div className={styles.brand}>
            {isCollapsed ? (
              <button
                type="button"
                className={`${styles.logoButton} ${styles.interactiveLogo}`}
                onClick={toggleCollapse}
                aria-label="Expand Sidebar"
                title="Expand Sidebar"
              >
                <div className={styles.logoSquare} />
                <div className={styles.collapseIconWrapper}>
                  <PanelLeftOpen size={16} strokeWidth={1.5} />
                </div>
              </button>
            ) : (
              <>
                <Logo showText={true} />
                <button
                  type="button"
                  className={styles.collapseBtn}
                  onClick={toggleCollapse}
                  aria-label="Collapse Sidebar"
                  title="Collapse Sidebar"
                >
                  <PanelLeftClose size={16} strokeWidth={1.5} />
                </button>
              </>
            )}
            {/* Close button for mobile views */}
            <button className={styles.mobileCloseBtn} onClick={closeMobileSidebar} aria-label="Close Sidebar">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          {/* Search */}
          <div className={styles.searchContainer} ref={searchRef} style={{ position: 'relative' }}>
            <Search size={14} strokeWidth={1.5} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search jobs, resumes..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSearchResults(true); }}
              onFocus={() => searchQuery && setShowSearchResults(true)}
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); setShowSearchResults(false); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 6px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
              >
                <X size={13} strokeWidth={1.5} />
              </button>
            )}

            {/* Search results dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                zIndex: 9999, overflow: 'hidden'
              }}>
                {searchResults.map(r => (
                  <button
                    key={r.id}
                    onClick={() => { router.push(r.href); setSearchQuery(''); setShowSearchResults(false); closeMobileSidebar(); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 12px', background: 'none', border: 'none',
                      cursor: 'pointer', textAlign: 'left',
                      borderBottom: '1px solid var(--border-subtle)'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-input, rgba(0,0,0,0.04))')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    <div style={{
                      width: '26px', height: '26px', borderRadius: '6px', flexShrink: 0,
                      background: r.type === 'job' ? 'rgba(59,130,246,0.1)' : 'rgba(139,92,246,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {r.type === 'job'
                        ? <Briefcase size={13} strokeWidth={1.5} color="var(--brand-color, #3b82f6)" />
                        : <FileText size={13} strokeWidth={1.5} color="#8b5cf6" />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>{r.label}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {showSearchResults && searchQuery && searchResults.length === 0 && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                borderRadius: '8px', padding: '10px', textAlign: 'center',
                color: 'var(--text-muted)', fontSize: '0.8rem', zIndex: 9999
              }}>
                No results for &ldquo;{searchQuery}&rdquo;
              </div>
            )}
          </div>
        </div>

        {/* Navigation List (Clean Todoist-style, no Main Menu header, thin icons, compact) */}
        <div className={styles.navScrollArea}>
          <nav className={styles.navSection}>
            <ul className={styles.navList}>
              
              <li>
                <Link href="/app/dashboard" className={`${styles.navLink} ${pathname === '/app/dashboard' ? styles.navLinkActive : ''}`} onClick={closeMobileSidebar}>
                  <div className={styles.navLinkLeft}>
                    <LayoutDashboard size={16} strokeWidth={1.5} className={styles.navIcon} />
                    <span className={styles.linkText}>Dashboard</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link href="/app/projects" className={`${styles.navLink} ${pathname === '/app/projects' ? styles.navLinkActive : ''}`} onClick={closeMobileSidebar}>
                  <div className={styles.navLinkLeft}>
                    <Code2 size={16} strokeWidth={1.5} className={styles.navIcon} />
                    <span className={styles.linkText}>Projects &amp; Creds</span>
                  </div>
                  {projectCount > 0 && (
                    <span className={`${styles.navBadge} ${pathname === '/app/projects' ? styles.navBadgeActive : ''}`}>{projectCount}</span>
                  )}
                </Link>
              </li>

              <li>
                <Link href="/app/jobs" data-tour="sidebar-jobs" className={`${styles.navLink} ${pathname === '/app/jobs' ? styles.navLinkActive : ''}`} onClick={closeMobileSidebar}>
                  <div className={styles.navLinkLeft}>
                    <Briefcase size={16} strokeWidth={1.5} className={styles.navIcon} />
                    <span className={styles.linkText}>Job Tracker</span>
                  </div>
                  {jobCount > 0 && (
                    <span className={`${styles.navBadge} ${pathname === '/app/jobs' ? styles.navBadgeActive : ''}`}>{jobCount}</span>
                  )}
                </Link>
              </li>

              <li>
                <Link href="/app/resumes" data-tour="sidebar-resumes" className={`${styles.navLink} ${pathname === '/app/resumes' ? styles.navLinkActive : ''}`} onClick={closeMobileSidebar}>
                  <div className={styles.navLinkLeft}>
                    <FileText size={16} strokeWidth={1.5} className={styles.navIcon} />
                    <span className={styles.linkText}>Resume Manager</span>
                  </div>
                  {resumeCount > 0 && (
                    <span className={`${styles.navBadge} ${pathname === '/app/resumes' ? styles.navBadgeActive : ''}`}>{resumeCount}</span>
                  )}
                </Link>
              </li>

              <li>
                <Link href="/app/tasks" className={`${styles.navLink} ${pathname === '/app/tasks' ? styles.navLinkActive : ''}`} onClick={closeMobileSidebar}>
                  <div className={styles.navLinkLeft}>
                    <CheckSquare size={16} strokeWidth={1.5} className={styles.navIcon} />
                    <span className={styles.linkText}>Task Tracker</span>
                  </div>
                </Link>
              </li>

              {hasUnread && (
                <li>
                  <button
                    type="button"
                    className={styles.navLink}
                    onClick={() => {
                      openDrawer();
                      closeMobileSidebar();
                    }}
                    style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                    title="View What's New"
                  >
                    <div className={styles.navLinkLeft}>
                      <Sparkles size={16} strokeWidth={1.5} className={styles.navIcon} style={{ color: 'var(--brand-color)' }} />
                      <span className={styles.linkText}>What&apos;s New</span>
                    </div>
                  </button>
                </li>
              )}

            </ul>
          </nav>
        </div>

        {/* User Profile & Quick Actions Section */}
        <div className={styles.userProfileContainer} ref={profileContainerRef} data-tour="sidebar-profile">
          <ProfilePopover
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            jobCount={jobCount}
            resumeCount={resumeCount}
          />
          <div className={styles.userQuickPanel}>
            <button
              type="button"
              className={`${styles.userProfile} ${isProfileOpen ? styles.userProfileActive : ''}`}
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              aria-label="User profile menu"
              aria-expanded={isProfileOpen}
              title={isCollapsed ? (profile.fullName || 'User Profile') : undefined}
            >
              <div className={styles.userInfo}>
                {profile.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className={styles.avatar}
                  />
                ) : (
                  <div className={styles.avatarFallback}>
                    {initial}
                  </div>
                )}
                <span className={styles.userName} title={profile.fullName || 'User'}>
                  {profile.fullName || 'User'}
                </span>
              </div>
              <ChevronUp
                size={14}
                strokeWidth={1.5}
                className={`${styles.profileChevron} ${isProfileOpen ? styles.profileChevronOpen : ''}`}
              />
            </button>

            {/* Quick Panel Notifications Bell Icon */}
            <Link
              href="/app/notifications"
              className={styles.quickPanelIconBtn}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={17} strokeWidth={1.75} />
              {hasUnseen && <span className={styles.unseenDot} />}
            </Link>
          </div>
        </div>
      </aside>

      {/* Add Job Modal triggered from sidebar */}
      <JobModal
        isOpen={showAddJob}
        onClose={() => setShowAddJob(false)}
        onSave={handleAddJob}
      />
    </>
  );
};
