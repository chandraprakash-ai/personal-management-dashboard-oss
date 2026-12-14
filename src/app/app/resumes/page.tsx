'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  FileText, 
  Layers, 
  CheckCircle2, 
  FileCode,
  Zap,
  Sparkles,
  AlertTriangle,
  Filter,
  ChevronDown,
  Check,
  LayoutGrid,
  Columns2,
  List,
  Star,
  Download,
  FileCode as SourceIcon,
  History,
  Edit3,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { useJobs } from '@/features/jobs/context/JobsContext';
import { usePlan } from '@/features/plans/context/PlanContext';
import { ResumeItem } from '@/features/resumes/data/mockResumes';
import { ResumeCard } from '@/features/resumes/components/ResumeCard';
import { ResumeModal } from '@/features/resumes/components/ResumeModal';
import { UsageHistoryModal } from '@/features/resumes/components/UsageHistoryModal';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { downloadFile, getSignedUrl } from '@/lib/cloudinary/client';
import { useDebounce } from '@/hooks/useDebounce';
import styles from './page.module.css';

export default function ResumesPage() {
  const router = useRouter();
  const { resumes, addResume, updateResume, deleteResume, toggleFavorite } = useResumes();
  const { jobs } = useJobs();
  const { resumeLimit } = usePlan();

  const handleDownloadPdf = async (resume: ResumeItem) => {
    if (resume.public_id) {
      try {
        const secureUrl = await getSignedUrl(resume.public_id, 'raw');
        downloadFile(secureUrl, `${resume.title}.pdf`);
      } catch (err) {
        console.error(err);
        alert('Could not download secure PDF resume.');
      }
    } else if (resume.pdfUrl) {
      downloadFile(resume.pdfUrl, `${resume.title}.pdf`);
    }
  };

  const handleDownloadSource = (resume: ResumeItem) => {
    if (resume.sourceUrl) {
      downloadFile(resume.sourceUrl, resume.sourceName || 'source.tex');
    } else if (resume.sourceName) {
      alert(`Downloading ${resume.sourceName}...`);
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list2' | 'list'>('grid');
  const [isTagOpen, setIsTagOpen] = useState(false);
  const tagRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) {
        setIsTagOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<ResumeItem | null>(null);
  const [usageModalResume, setUsageModalResume] = useState<ResumeItem | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const isQuotaFull = resumes.length >= resumeLimit;
  const usagePercent = Math.min(100, Math.round((resumes.length / resumeLimit) * 100));

  const handleOpenUpload = () => {
    if (resumes.length >= resumeLimit) {
      alert(`You have reached the limit of ${resumeLimit} resumes. Please remove an older resume to add a new one.`);
    } else {
      setIsAddModalOpen(true);
    }
  };

  // Collect all unique tags across all resumes
  const allTags = useMemo(() => {
    const set = new Set<string>();
    resumes.forEach(r => r.tags.forEach(t => set.add(t)));
    return Array.from(set);
  }, [resumes]);

  // Filter resumes by search query, tab (All vs Favorites), and tag dropdown
  const filteredResumes = useMemo(() => {
    return resumes.filter(resume => {
      // 1. Favorites Tab filter
      if (activeTab === 'favorites' && !resume.isFavorite) {
        return false;
      }
      // 2. Tag filter
      if (selectedTag && !resume.tags.includes(selectedTag)) {
        return false;
      }
      // 3. Search query filter
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase();
        const matchesTitle = resume.title.toLowerCase().includes(q);
        const matchesPdfName = resume.pdfName.toLowerCase().includes(q);
        const matchesTag = resume.tags.some(t => t.toLowerCase().includes(q));
        return matchesTitle || matchesPdfName || matchesTag;
      }
      return true;
    });
  }, [resumes, activeTab, selectedTag, debouncedSearch]);

  const handleSaveResume = (data: Omit<ResumeItem, 'id' | 'dateAdded' | 'usageCount' | 'linkedJobIds'> | ResumeItem) => {
    if ('id' in data) {
      updateResume(data as ResumeItem);
    } else {
      addResume(data);
    }
  };

  const totalApplicationsLinked = resumes.reduce((acc, r) => acc + r.usageCount, 0);
  const totalFavorites = resumes.filter(r => r.isFavorite).length;

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerTitleArea}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 className={styles.mainTitle}>Resume Manager</h1>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-input, #f1f5f9)', padding: '3px 10px', borderRadius: '9999px', border: '1px solid var(--border-subtle)' }}>
              {resumes.length} / {resumeLimit}
            </span>
          </div>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchBarContainer}>
            <Search size={16} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search resumes or tags..." 
              className={styles.searchInput}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button className={styles.searchFilterBtn} aria-label="Filter resumes">
              <Filter size={16} />
            </button>
          </div>
          <button className={styles.uploadBtn} onClick={handleOpenUpload}>
            <Plus size={16}/>
            <span>Upload Resume</span>
          </button>
        </div>
      </div>

      {/* KPI Header Overview */}

      {/* Filter Tabs & Tag Select Row */}
      <div className={styles.filterRow}>
        <div className={styles.filterTabs}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Variants <span className={activeTab === 'all' ? styles.tabBadgeActive : styles.tabBadge}>{resumes.length}</span>
          </button>

          <button 
            className={`${styles.tabBtn} ${activeTab === 'favorites' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            Favorites ⭐ <span className={activeTab === 'favorites' ? styles.tabBadgeActive : styles.tabBadge}>{totalFavorites}</span>
          </button>
        </div>

        <div className={styles.tagSelectContainer} ref={tagRef}>
          {allTags.length > 0 && (
            <>
              <span className={styles.tagSelectLabel}>Filter Tag:</span>
              <div className={styles.dropdownWrap}>
                <button
                  type="button"
                  className={`${styles.dropdownBtn} ${isTagOpen ? styles.dropdownBtnOpen : ''}`}
                  onClick={() => setIsTagOpen(prev => !prev)}
                >
                  <span>{selectedTag ? `#${selectedTag}` : `All Tags (${allTags.length})`}</span>
                  <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: isTagOpen ? 'rotate(180deg)' : 'none' }} />
                </button>
                {isTagOpen && (
                  <div className={styles.dropdownMenu}>
                    <button
                      type="button"
                      className={`${styles.dropdownOption} ${!selectedTag ? styles.dropdownOptionActive : ''}`}
                      onClick={() => {
                        setSelectedTag(null);
                        setIsTagOpen(false);
                      }}
                    >
                      <span>All Tags ({allTags.length})</span>
                      {!selectedTag && <Check size={14} />}
                    </button>
                    {allTags.map(t => (
                      <button
                        key={t}
                        type="button"
                        className={`${styles.dropdownOption} ${selectedTag === t ? styles.dropdownOptionActive : ''}`}
                        onClick={() => {
                          setSelectedTag(t);
                          setIsTagOpen(false);
                        }}
                      >
                        <span>#{t}</span>
                        {selectedTag === t && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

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
              className={`${styles.viewToggleBtn} ${viewMode === 'list2' ? styles.viewToggleBtnActive : ''}`}
              onClick={() => setViewMode('list2')}
              title="2-Column List View"
            >
              <Columns2 size={15} />
            </button>
            <button
              type="button"
              className={`${styles.viewToggleBtn} ${viewMode === 'list' ? styles.viewToggleBtnActive : ''}`}
              onClick={() => setViewMode('list')}
              title="Single-Column List View"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Vertical Cards Grid / List */}
      {filteredResumes.length > 0 ? (
        viewMode === 'grid' ? (
          <div className={styles.verticalCardsGrid}>
            {filteredResumes.map(resume => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                onEdit={setEditingResume}
                onDelete={deleteResume}
                onViewUsage={setUsageModalResume}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className={`${styles.listContainer} ${viewMode === 'list2' ? styles.listContainerTwoCol : ''}`}>
            {filteredResumes.map(resume => {
              const liveUsageCount = jobs.filter(
                j => j.resumeId === resume.id || j.resumeUsed === resume.title
              ).length;

              return (
                <div
                  key={resume.id}
                  className={styles.listRow}
                  onClick={() => router.push(`/app/resumes/${resume.id}`)}
                >
                  <button
                    type="button"
                    className={`${styles.cornerRibbon} ${resume.isFavorite ? styles.cornerRibbonActive : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(resume.id);
                    }}
                    title={resume.isFavorite ? 'Remove from Favorites' : 'Mark as Favorite'}
                    aria-label={resume.isFavorite ? 'Remove from Favorites' : 'Mark as Favorite'}
                  />
                  <div className={styles.listRowMain}>
                    <div className={styles.listRowTitle}>
                      <span className={styles.listRowTitleText}>{resume.title}</span>
                      {resume.version && <span className={styles.listVersionText}>· {resume.version}</span>}
                    </div>
                    <div className={styles.listRowSub}>
                      <span>{liveUsageCount === 0 ? 'Not linked' : `${liveUsageCount} linked ${liveUsageCount === 1 ? 'job' : 'jobs'}`}</span>
                      {resume.fileSize && <span>• {resume.fileSize}</span>}
                      {resume.tags && resume.tags.length > 0 && (
                        <span>• {resume.tags.map(t => `#${t}`).join(' ')}</span>
                      )}
                    </div>
                  </div>
                  <div className={styles.listRowActions} onClick={(e) => e.stopPropagation()}>
                    {(resume.pdfUrl || resume.public_id) && (
                      <button
                        type="button"
                        className={styles.viewToggleBtn}
                        onClick={() => handleDownloadPdf(resume)}
                        title="Download PDF"
                      >
                        <Download size={15} />
                      </button>
                    )}
                    {(resume.sourceUrl || resume.sourceName) && (
                      <button
                        type="button"
                        className={styles.viewToggleBtn}
                        onClick={() => handleDownloadSource(resume)}
                        title="Download Source File"
                      >
                        <SourceIcon size={15} />
                      </button>
                    )}
                    <KebabMenu
                      inline
                      align="bottom-left"
                      ariaLabel={`Options for ${resume.title}`}
                      items={[
                        {
                          label: 'Open Details',
                          icon: <ExternalLink size={14} />,
                          onClick: () => router.push(`/app/resumes/${resume.id}`),
                        },
                        ...(resume.pdfUrl || resume.public_id
                          ? [{
                              label: 'Download PDF',
                              icon: <Download size={14} />,
                              onClick: () => handleDownloadPdf(resume),
                            }]
                          : []),
                        ...(resume.sourceUrl || resume.sourceName
                          ? [{
                              label: 'Download Source',
                              icon: <SourceIcon size={14} />,
                              onClick: () => handleDownloadSource(resume),
                            }]
                          : []),
                        {
                          label: 'Usage History',
                          icon: <History size={14} />,
                          onClick: () => setUsageModalResume(resume),
                        },
                        {
                          label: 'Edit Resume',
                          icon: <Edit3 size={14} />,
                          onClick: () => setEditingResume(resume),
                        },
                        {
                          label: resume.isFavorite ? 'Remove Favorite' : 'Mark Favorite',
                          icon: <Star size={14} fill={resume.isFavorite ? '#f59e0b' : 'none'} color={resume.isFavorite ? '#f59e0b' : 'currentColor'} />,
                          onClick: () => toggleFavorite(resume.id),
                        },
                        { divider: true },
                        {
                          label: 'Delete Resume',
                          icon: <Trash2 size={14} />,
                          danger: true,
                          onClick: () => deleteResume(resume.id),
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
        <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No resumes match your current filter or search query.
        </div>
      )}

      {/* Upload/Edit Modal */}
      {(isAddModalOpen || editingResume) && (
        <ResumeModal
          isOpen={isAddModalOpen || !!editingResume}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingResume(null);
          }}
          onSave={handleSaveResume}
          initialData={editingResume || undefined}
        />
      )}

      {/* Usage History Modal */}
      {usageModalResume && (
        <UsageHistoryModal
          isOpen={!!usageModalResume}
          onClose={() => setUsageModalResume(null)}
          resume={usageModalResume}
        />
      )}
    </div>
  );
}
