'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Send, 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  Bookmark,
  Filter,
  Plus,
  Search,
  ArrowUpDown,
  ChevronDown,
  Check,
  LayoutGrid,
  List,
  Star,
  ExternalLink,
  Edit3,
  Trash2,
} from 'lucide-react';
import { CategoryCard } from '@/features/dashboard/components/CategoryCard';
import { JobCard, JobStatusType } from '@/features/jobs/components/JobCard';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { usePlan } from '@/features/plans/context/PlanContext';
import { useDebounce } from '@/hooks/useDebounce';
import { JobModal } from '@/features/jobs/components/JobModal';
import { JobApplication } from '@/features/jobs/data/mockJobs';
import styles from './page.module.css';

type SortOption = 'newest' | 'company-asc' | 'company-desc' | 'role' | 'status';

export default function JobTrackerPage() {
  const router = useRouter();
  const { jobs, addJob, updateJob, deleteJob } = useJobs();
  const { resumes } = useResumes();
  const { canAddMoreJobs, jobLimit, plan, openUpgradeModal } = usePlan();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'priority'>('all');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [openRowStatusId, setOpenRowStatusId] = useState<string | null>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
      const target = e.target as Element | null;
      if (target && !target.closest('[data-row-status]')) {
        setOpenRowStatusId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const listStatusOptions: { name: JobStatusType; className: string }[] = [
    { name: 'Saved', className: styles.statusSaved },
    { name: 'Applied', className: styles.statusApplied },
    { name: 'Interviewing', className: styles.statusInterviewing },
    { name: 'Offered', className: styles.statusOffered },
    { name: 'Rejected', className: styles.statusRejected },
  ];

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'newest', label: 'Newest First' },
    { value: 'company-asc', label: 'Company (A - Z)' },
    { value: 'company-desc', label: 'Company (Z - A)' },
    { value: 'role', label: 'Role Title' },
    { value: 'status', label: 'Status' },
  ];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const processedJobs = useMemo(() => {
    let list = [...jobs];

    // 1. Priority tab filter
    if (activeTab === 'priority') {
      list = list.filter(j => j.isPriority);
    }

    // 2. Status category filter
    if (statusFilter) {
      list = list.filter(j => j.status === statusFilter);
    }

    // 3. Search query filter
    if (debouncedSearch.trim()) {
      const lowerQ = debouncedSearch.toLowerCase();
      list = list.filter(job => 
        job.company.toLowerCase().includes(lowerQ) ||
        job.role.toLowerCase().includes(lowerQ) ||
        job.location.toLowerCase().includes(lowerQ) ||
        job.notes.toLowerCase().includes(lowerQ)
      );
    }

    // 4. Sorting
    list.sort((a, b) => {
      if (sortBy === 'company-asc') return a.company.localeCompare(b.company);
      if (sortBy === 'company-desc') return b.company.localeCompare(a.company);
      if (sortBy === 'role') return a.role.localeCompare(b.role);
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      // 'newest' default
      return (parseInt(b.id) || 0) - (parseInt(a.id) || 0);
    });

    return list;
  }, [jobs, activeTab, statusFilter, debouncedSearch, sortBy]);

  const handleAddJob = (job: Omit<JobApplication, 'id'> | JobApplication) => {
    addJob(job as Omit<JobApplication, 'id'>);
  };

  const handleEditJob = (job: Omit<JobApplication, 'id'> | JobApplication) => {
    updateJob(job as JobApplication);
    setEditingJob(null);
  };

  const openEditModal = (id: string) => {
    const jobToEdit = jobs.find(j => j.id === id);
    if (jobToEdit) {
      setEditingJob(jobToEdit);
    }
  };

  const handleStatusChange = (id: string, newStatus: JobApplication['status']) => {
    const targetJob = jobs.find(j => j.id === id);
    if (!targetJob) return;

    let newColor = targetJob.iconColor;
    if (newStatus === 'Saved') newColor = 'purple';
    if (newStatus === 'Applied') newColor = 'blue';
    if (newStatus === 'Interviewing') newColor = 'yellow';
    if (newStatus === 'Offered') newColor = 'green';
    if (newStatus === 'Rejected') newColor = 'red';

    updateJob({
      ...targetJob,
      status: newStatus,
      iconColor: newColor as any
    });
  };

  const handleTogglePriority = (id: string) => {
    const targetJob = jobs.find(j => j.id === id);
    if (!targetJob) return;
    updateJob({
      ...targetJob,
      isPriority: !targetJob.isPriority
    });
  };

  const toggleStatusFilter = (status: string) => {
    if (statusFilter === status) {
      setStatusFilter(null);
    } else {
      setStatusFilter(status);
    }
  };

  const statusIcons: Record<string, React.ReactNode> = {
    Saved: <Bookmark size={16}/>,
    Applied: <Send size={16}/>,
    Interviewing: <MessageSquare size={16}/>,
    Offered: <CheckCircle2 size={16}/>,
    Rejected: <XCircle size={16}/>
  };

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerTitleArea}>
          <h1 className={styles.mainTitle}>Job Tracker</h1>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchBarContainer}>
            <Search size={16} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search applications..." 
              className={styles.searchInput}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button className={styles.searchFilterBtn}>
              <Filter size={16} />
            </button>
          </div>
          <button
            className={styles.uploadBtn}
            onClick={() => {
              if (!canAddMoreJobs(jobs.length)) {
                openUpgradeModal(`You've reached your ${plan.name} limit of ${jobLimit} job applications. Upgrade to add more.`);
                return;
              }
              setIsAddModalOpen(true);
            }}
          >
            <Plus size={16}/>
            <span>Add Job</span>
          </button>
        </div>
      </div>

      {/* Category Section */}
      <div className={styles.categorySection}>
        <div className={styles.categoryScroll}>
          <CategoryCard 
            title="Saved" 
            count={jobs.filter(j => j.status === 'Saved').length} 
            icon={<Bookmark size={18}/>} 
            color="purple" 
            isActive={statusFilter === 'Saved'}
            onClick={() => toggleStatusFilter('Saved')}
          />
          <CategoryCard 
            title="Applied" 
            count={jobs.filter(j => j.status === 'Applied').length} 
            icon={<Send size={18}/>} 
            color="blue" 
            isActive={statusFilter === 'Applied'}
            onClick={() => toggleStatusFilter('Applied')}
          />
          <CategoryCard 
            title="Interviewing" 
            count={jobs.filter(j => j.status === 'Interviewing').length} 
            icon={<MessageSquare size={18}/>} 
            color="yellow" 
            isActive={statusFilter === 'Interviewing'}
            onClick={() => toggleStatusFilter('Interviewing')}
          />
          <CategoryCard 
            title="Offered" 
            count={jobs.filter(j => j.status === 'Offered').length} 
            icon={<CheckCircle2 size={18}/>} 
            color="green" 
            isActive={statusFilter === 'Offered'}
            onClick={() => toggleStatusFilter('Offered')}
          />
          <CategoryCard 
            title="Rejected" 
            count={jobs.filter(j => j.status === 'Rejected').length} 
            icon={<XCircle size={18}/>} 
            color="red" 
            isActive={statusFilter === 'Rejected'}
            onClick={() => toggleStatusFilter('Rejected')}
          />
        </div>
      </div>

      {/* Filter Tabs & Sort Controls Row */}
      <div className={styles.filterRow}>
        <div className={styles.filterTabs}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All <span className={activeTab === 'all' ? styles.tabBadgeActive : styles.tabBadge}>{jobs.length}</span>
          </button>
          
          <button 
            className={`${styles.tabBtn} ${activeTab === 'priority' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('priority')}
          >
            Priority <span className={activeTab === 'priority' ? styles.tabBadgeActive : styles.tabBadge}>{jobs.filter(j => j.isPriority).length}</span>
          </button>

          {statusFilter && (
            <button 
              className={`${styles.tabBtn} ${styles.tabActive}`}
              onClick={() => setStatusFilter(null)}
              title="Clear status filter"
            >
              Status: {statusFilter} <span className={styles.tabBadgeActive}>✕</span>
            </button>
          )}
        </div>

        <div className={styles.sortContainer} ref={sortRef}>
          <ArrowUpDown size={14} className={styles.sortIcon} />
          <span className={styles.sortLabel}>Sort by:</span>
          <div className={styles.dropdownWrap}>
            <button
              type="button"
              className={`${styles.dropdownBtn} ${isSortOpen ? styles.dropdownBtnOpen : ''}`}
              onClick={() => setIsSortOpen(prev => !prev)}
            >
              <span>{sortOptions.find(o => o.value === sortBy)?.label || 'Newest First'}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: isSortOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            {isSortOpen && (
              <div className={styles.dropdownMenu}>
                {sortOptions.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`${styles.dropdownOption} ${sortBy === opt.value ? styles.dropdownOptionActive : ''}`}
                    onClick={() => {
                      setSortBy(opt.value);
                      setIsSortOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.viewToggleWrap}>
            <button
              type="button"
              className={`${styles.viewToggleBtn} ${viewMode === 'grid' ? styles.viewToggleBtnActive : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`${styles.viewToggleBtn} ${viewMode === 'list' ? styles.viewToggleBtnActive : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Resource Grid / List (Job Applications) */}
      {processedJobs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className={styles.resourceGrid}>
            {processedJobs.map((job) => {
              const resolvedResumeUsed = job.resumeId 
                ? (resumes.find(r => r.id === job.resumeId)?.title || job.resumeUsed)
                : job.resumeUsed;
                
              return (
                <JobCard 
                  key={job.id}
                  id={job.id}
                  company={job.company}
                  role={job.role}
                  status={job.status}
                  notes={job.notes}
                  description={job.description}
                  location={job.location}
                  salary={job.salary}
                  resumeUsed={resolvedResumeUsed}
                  dateApplied={job.dateApplied}
                  isPriority={job.isPriority}
                  activityText={job.activityText}
                  jobUrl={job.jobUrl}
                  icon={statusIcons[job.status]}
                  iconColor={job.iconColor}
                  onEdit={openEditModal}
                  onDelete={deleteJob}
                  onStatusChange={handleStatusChange}
                  onTogglePriority={handleTogglePriority}
                />
              );
            })}
          </div>
        ) : (
          <div className={styles.listContainer}>
            {processedJobs.map((job) => {
              const resolvedResumeUsed = job.resumeId 
                ? (resumes.find(r => r.id === job.resumeId)?.title || job.resumeUsed)
                : job.resumeUsed;
              const metaItems = [job.location, job.salary, resolvedResumeUsed, job.dateApplied].filter(Boolean);

              return (
                <div
                  key={job.id}
                  className={styles.listRow}
                  onClick={() => router.push(`/app/jobs/${job.id}`)}
                >
                  <button
                    type="button"
                    className={`${styles.cornerRibbon} ${job.isPriority ? styles.cornerRibbonActive : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePriority(job.id);
                    }}
                    title={job.isPriority ? 'Remove Priority' : 'Mark as Priority'}
                    aria-label={job.isPriority ? 'Remove Priority' : 'Mark as Priority'}
                  />
                  <div className={styles.listRowMain}>
                    <div className={styles.listRowTitle}>
                      <span>{job.company}</span>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {job.role}</span>
                    </div>
                    {metaItems.length > 0 && (
                      <div className={styles.listRowSub}>
                        {metaItems.join(' • ')}
                      </div>
                    )}
                  </div>
                  <div className={styles.listRowActions} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.dropdownWrap} data-row-status="true">
                      {(() => {
                        const activeOpt = listStatusOptions.find(o => o.name === job.status) || listStatusOptions[0];
                        const isOpen = openRowStatusId === job.id;
                        return (
                          <>
                            <button
                              type="button"
                              className={`${styles.listStatusPill} ${activeOpt.className}`}
                              onClick={() => setOpenRowStatusId(isOpen ? null : job.id)}
                            >
                              <span>{job.status}</span>
                              <ChevronDown size={12} />
                            </button>
                            {isOpen && (
                              <div className={styles.dropdownMenu}>
                                {listStatusOptions.map(opt => (
                                  <button
                                    key={opt.name}
                                    type="button"
                                    className={`${styles.dropdownOption} ${job.status === opt.name ? styles.dropdownOptionActive : ''}`}
                                    onClick={() => {
                                      handleStatusChange(job.id, opt.name);
                                      setOpenRowStatusId(null);
                                    }}
                                  >
                                    <span>{opt.name}</span>
                                    {job.status === opt.name && <Check size={14} />}
                                  </button>
                                ))}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                    <KebabMenu
                      inline
                      align="bottom-left"
                      ariaLabel={`Options for ${job.company}`}
                      items={[
                        {
                          label: 'Open Details',
                          icon: <ExternalLink size={14} />,
                          onClick: () => router.push(`/app/jobs/${job.id}`),
                        },
                        {
                          label: 'Edit Details',
                          icon: <Edit3 size={14} />,
                          onClick: () => openEditModal(job.id),
                        },
                        {
                          label: job.isPriority ? 'Remove Priority' : 'Mark as Priority',
                          icon: <Star size={14} fill={job.isPriority ? '#f59e0b' : 'none'} color={job.isPriority ? '#f59e0b' : 'currentColor'} />,
                          onClick: () => handleTogglePriority(job.id),
                        },
                        { divider: true },
                        {
                          label: 'Delete Application',
                          icon: <Trash2 size={14} />,
                          danger: true,
                          onClick: () => deleteJob(job.id),
                        },
                      ]}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No applications match your current filters or search.
        </div>
      )}

      <JobModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleAddJob} 
      />

      {editingJob && (
        <JobModal
          isOpen={true}
          onClose={() => setEditingJob(null)}
          onSave={handleEditJob}
          initialData={editingJob}
        />
      )}
    </div>
  );
}
