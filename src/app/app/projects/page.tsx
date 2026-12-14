'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Rocket, 
  Hammer, 
  Star, 
  LayoutGrid, 
  List, 
  Code2, 
  Wrench,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useProjects } from '@/features/projects/context/ProjectsContext';
import { usePlan } from '@/features/plans/context/PlanContext';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { ProjectListRow } from '@/features/projects/components/ProjectListRow';
import { ProjectModal } from '@/features/projects/components/ProjectModal';
import { ProjectCategory, ProjectStatus, ProjectSortOption } from '@/features/projects/types';
import styles from './Projects.module.css';

function ProjectsView() {
  const {
    filteredProjects,
    stats,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    activeTab,
    setActiveTab,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    openAddModal,
  } = useProjects();
  const { canAddMoreProjects, projectLimit, plan, openUpgradeModal } = usePlan();

  const [openMenu, setOpenMenu] = useState<'category' | 'status' | 'sort' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const categories: { key: ProjectCategory | 'all'; label: string }[] = [
    { key: 'all', label: 'All Projects' },
    { key: 'fullstack', label: 'Fullstack Web' },
    { key: 'mobile', label: 'Mobile Apps' },
    { key: 'backend', label: 'API & Backend' },
    { key: 'ai-ml', label: 'AI & ML' },
    { key: 'devops', label: 'DevOps & CLI' },
  ];

  const statusOptions: { key: ProjectStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'All Statuses' },
    { key: 'live', label: '🚀 Live' },
    { key: 'in-development', label: '🔨 Building' },
    { key: 'maintenance', label: '🛠️ Maintenance' },
    { key: 'on-hold', label: '⏸️ On Hold' },
    { key: 'archived', label: '📦 Archived' },
  ];

  const sortOptions: { key: ProjectSortOption; label: string }[] = [
    { key: 'recently-updated', label: 'Recently Updated' },
    { key: 'newest', label: 'Newest First' },
    { key: 'title-asc', label: 'Title (A-Z)' },
    { key: 'title-desc', label: 'Title (Z-A)' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerTitleArea}>
          <div className={styles.titleRow}>
            <h1 className={styles.mainTitle}>Projects &amp; Credentials</h1>
          </div>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.searchBarContainer}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search projects, tags, tech..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={styles.newProjectBtn}
            onClick={() => {
              if (!canAddMoreProjects(stats.total)) {
                openUpgradeModal(`You've reached your ${plan.name} limit of ${projectLimit} projects. Upgrade to add more.`);
                return;
              }
              openAddModal();
            }}
          >
            <Plus size={16} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className={styles.statsGrid} aria-label="Project Statistics">
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Under Maintenance</span>
            <span className={styles.statValue}>{stats.maintenance}</span>
          </div>
          <div className={`${styles.statIconWrap} ${styles.statIconBlue}`}>
            <Wrench size={20} />
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Live Deployments</span>
            <span className={styles.statValue}>{stats.live}</span>
          </div>
          <div className={`${styles.statIconWrap} ${styles.statIconGreen}`}>
            <Rocket size={20} />
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>In Development</span>
            <span className={styles.statValue}>{stats.inDev}</span>
          </div>
          <div className={`${styles.statIconWrap} ${styles.statIconAmber}`}>
            <Hammer size={20} />
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Starred Projects</span>
            <span className={styles.statValue}>{stats.favorites}</span>
          </div>
          <div className={`${styles.statIconWrap} ${styles.statIconGold}`}>
            <Star size={20} />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Toolbar Row */}
      <div className={styles.filterRow}>
        <div className={styles.filterTabs}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Projects <span className={activeTab === 'all' ? styles.tabBadgeActive : styles.tabBadge}>{stats.total}</span>
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'favorites' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            Favorites ⭐ <span className={activeTab === 'favorites' ? styles.tabBadgeActive : styles.tabBadge}>{stats.favorites}</span>
          </button>
        </div>

        <div className={styles.filterRightActions} ref={toolbarRef}>
          {/* Category Filter */}
          <div className={styles.dropdownWrap}>
            <button
              type="button"
              className={`${styles.dropdownBtn} ${openMenu === 'category' ? styles.dropdownBtnOpen : ''}`}
              onClick={() => setOpenMenu(prev => (prev === 'category' ? null : 'category'))}
            >
              <span>{categories.find(c => c.key === categoryFilter)?.label || 'All Projects'}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: openMenu === 'category' ? 'rotate(180deg)' : 'none' }} />
            </button>
            {openMenu === 'category' && (
              <div className={styles.dropdownMenu}>
                {categories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    className={`${styles.dropdownOption} ${categoryFilter === cat.key ? styles.dropdownOptionActive : ''}`}
                    onClick={() => { setCategoryFilter(cat.key); setOpenMenu(null); }}
                  >
                    <span>{cat.label}</span>
                    {categoryFilter === cat.key && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status Filter */}
          <div className={styles.dropdownWrap}>
            <button
              type="button"
              className={`${styles.dropdownBtn} ${openMenu === 'status' ? styles.dropdownBtnOpen : ''}`}
              onClick={() => setOpenMenu(prev => (prev === 'status' ? null : 'status'))}
            >
              <span>{statusOptions.find(s => s.key === statusFilter)?.label || 'All Statuses'}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: openMenu === 'status' ? 'rotate(180deg)' : 'none' }} />
            </button>
            {openMenu === 'status' && (
              <div className={styles.dropdownMenu}>
                {statusOptions.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    className={`${styles.dropdownOption} ${statusFilter === st.key ? styles.dropdownOptionActive : ''}`}
                    onClick={() => { setStatusFilter(st.key); setOpenMenu(null); }}
                  >
                    <span>{st.label}</span>
                    {statusFilter === st.key && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className={styles.dropdownWrap}>
            <button
              type="button"
              className={`${styles.dropdownBtn} ${openMenu === 'sort' ? styles.dropdownBtnOpen : ''}`}
              onClick={() => setOpenMenu(prev => (prev === 'sort' ? null : 'sort'))}
            >
              <span>{sortOptions.find(s => s.key === sortBy)?.label || 'Recently Updated'}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: openMenu === 'sort' ? 'rotate(180deg)' : 'none' }} />
            </button>
            {openMenu === 'sort' && (
              <div className={styles.dropdownMenu}>
                {sortOptions.map((srt) => (
                  <button
                    key={srt.key}
                    type="button"
                    className={`${styles.dropdownOption} ${sortBy === srt.key ? styles.dropdownOptionActive : ''}`}
                    onClick={() => { setSortBy(srt.key); setOpenMenu(null); }}
                  >
                    <span>{srt.label}</span>
                    {sortBy === srt.key && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* View Mode Switcher */}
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

      {/* Projects Display: Grid or List */}
      {filteredProjects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIconWrap}>
            <Code2 size={28} />
          </div>
          <h2 className={styles.emptyTitle}>No Projects Found</h2>
          <p className={styles.emptyText}>
            {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all' || activeTab === 'favorites'
              ? 'No projects match your current filters. Try resetting search or filter options.'
              : 'You have not added any projects yet. Start tracking your applications and testing credentials today!'}
          </p>
          {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all' || activeTab === 'favorites') ? (
            <button
              type="button"
              className={styles.emptyCtaBtn}
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setStatusFilter('all');
                setActiveTab('all');
              }}
            >
              Clear All Filters
            </button>
          ) : (
            <button
              type="button"
              className={styles.emptyCtaBtn}
              onClick={openAddModal}
            >
              + Create First Project
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className={styles.projectsGrid}>
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className={styles.projectsList}>
          {filteredProjects.map((project) => (
            <ProjectListRow key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* Modals */}
      <ProjectModal />
    </div>
  );
}

export default function ProjectsPage() {
  return <ProjectsView />;
}
