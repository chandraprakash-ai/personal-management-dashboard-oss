'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Star, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  GitBranch, 
  BookOpen, 
  ShieldCheck, 
  Layers, 
  FileText, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Plus, 
  Lock, 
  CheckCircle2, 
  Server, 
  Cloud, 
  CreditCard, 
  BarChart3, 
  Activity, 
  Mail, 
  Sparkles, 
  Database,
  ChevronDown,
  Info,
} from 'lucide-react';
import { ProjectsProvider, useProjects } from '@/features/projects/context/ProjectsContext';
import { ProjectStatus, ProjectCategory, ServiceCategory, ProjectService } from '@/features/projects/types';
import { ProjectModal } from '@/features/projects/components/ProjectModal';
import { AddAccountModal } from '@/features/projects/components/AddAccountModal';
import { AddServiceModal } from '@/features/projects/components/AddServiceModal';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { useVault, VaultLockedBanner, VaultStatusBadge, DemoPersonaPayload, ServicePayload } from '@/features/vault';
import styles from './page.module.css';

interface PageProps {
  params: Promise<{ id: string }>;
}

function ProjectDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const { 
    projects, 
    updateProject, 
    deleteProject, 
    toggleFavorite, 
    updateProjectStatus, 
    openEditModal,
    deleteCredential,
    deleteService,
  } = useProjects();

  const {
    isUnlocked,
    decryptProjectItems,
    decryptedItems,
    deleteVaultItem,
    copySecretToClipboard,
    copiedKey: vaultCopiedKey,
  } = useVault();

  const project = projects.find(p => p.id === id);

  // Eagerly decrypt project vault items when unlocked
  useEffect(() => {
    if (isUnlocked && id) {
      decryptProjectItems(id);
    }
  }, [isUnlocked, id, decryptProjectItems]);

  // Scratchpad state
  const [notes, setNotes] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Modals state
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [editingService, setEditingService] = useState<ProjectService | null>(null);

  // Credentials visibility & copy states
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const statusDropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target as Node)) {
        setIsStatusOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (project) {
      setNotes(project.notes || '');
    }
  }, [project]);

  // Wipe revealed password states immediately when vault locks
  useEffect(() => {
    if (!isUnlocked) {
      setRevealedPasswords({});
    }
  }, [isUnlocked]);

  // Decrypted personas from zero-knowledge vault
  const decryptedPersonas = React.useMemo(() => {
    const list: NonNullable<NonNullable<typeof project>['credentials']> = [];
    decryptedItems.forEach((item) => {
      if (item.projectId === id && item.itemType === 'demo_persona') {
        const payload = item.payload as DemoPersonaPayload;
        list.push({
          id: item.id,
          role: payload.role || item.title,
          email: payload.email,
          password: payload.password,
          notes: payload.notes,
          createdAt: item.createdAt || new Date().toISOString(),
        });
      }
    });
    return list;
  }, [decryptedItems, id]);

  // Decrypted services from zero-knowledge vault
  const decryptedServices = React.useMemo(() => {
    const list: NonNullable<NonNullable<typeof project>['services']> = [];
    decryptedItems.forEach((item) => {
      if (item.projectId === id && item.itemType === 'service') {
        const payload = item.payload as ServicePayload;
        list.push({
          id: item.id,
          name: payload.name || item.title,
          category: (payload.category || 'other') as ServiceCategory,
          email: payload.email,
          url: payload.url,
          notes: payload.notes,
        });
      }
    });
    return list;
  }, [decryptedItems, id]);

  const credentials = React.useMemo(() => {
    if (decryptedPersonas.length > 0) {
      const credIds = new Set(decryptedPersonas.map(d => d.id));
      const unmerged = (project?.credentials || []).filter(c => !credIds.has(c.id));
      return [...decryptedPersonas, ...unmerged];
    }
    return project?.credentials || [];
  }, [decryptedPersonas, project?.credentials]);

  const services = React.useMemo(() => {
    if (decryptedServices.length > 0) {
      const srvIds = new Set(decryptedServices.map(s => s.id));
      const unmerged = (project?.services || []).filter(s => !srvIds.has(s.id));
      return [...decryptedServices, ...unmerged];
    }
    return project?.services || [];
  }, [decryptedServices, project?.services]);

  if (!project) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Project Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            The project you are looking for does not exist or may have been deleted.
          </p>
          <Link href="/app/projects" className={styles.backLink}>
            <ArrowLeft size={16} />
            <span>Return to Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleNotesBlur = () => {
    if (notes !== (project.notes || '')) {
      updateProject({
        ...project,
        notes: notes.trim(),
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete project "${project.title}"?`)) {
      deleteProject(project.id);
      router.push('/app/projects');
    }
  };

  const togglePasswordReveal = (key: string) => {
    setRevealedPasswords(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string, key: string) => {
    copySecretToClipboard(text, key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDeleteCredential = async (credId: string) => {
    deleteCredential(project.id, credId);
    await deleteVaultItem(credId);
  };

  const handleDeleteService = async (srvId: string) => {
    deleteService(project.id, srvId);
    await deleteVaultItem(srvId);
  };

  const handleOpenAddService = () => {
    setEditingService(null);
    setIsAddServiceOpen(true);
  };

  const handleEditService = (srv: ProjectService) => {
    setEditingService(srv);
    setIsAddServiceOpen(true);
  };

  const getServiceCategoryBadgeClass = (cat: ServiceCategory) => {
    switch (cat) {
      case 'database': return styles.srvDatabase;
      case 'hosting': return styles.srvHosting;
      case 'auth': return styles.srvAuth;
      case 'payments': return styles.srvPayments;
      case 'analytics': return styles.srvAnalytics;
      case 'monitoring': return styles.srvMonitoring;
      case 'email': return styles.srvEmail;
      case 'ai': return styles.srvAi;
      default: return styles.srvOther;
    }
  };

  const getServiceCategoryIcon = (cat: ServiceCategory) => {
    switch (cat) {
      case 'database': return <Database size={13} />;
      case 'hosting': return <Cloud size={13} />;
      case 'auth': return <Lock size={13} />;
      case 'payments': return <CreditCard size={13} />;
      case 'analytics': return <BarChart3 size={13} />;
      case 'monitoring': return <Activity size={13} />;
      case 'email': return <Mail size={13} />;
      case 'ai': return <Sparkles size={13} />;
      default: return <Server size={13} />;
    }
  };

  return (
    <div className={styles.container}>
      {/* Top Bar Navigation */}
      <nav className={styles.topBar}>
        <Link href="/app/projects" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Projects</span>
        </Link>

        <div className={styles.topActions}>
          <button
            type="button"
            className={`${styles.actionBtn} ${project.isFavorite ? styles.starBtnActive : ''}`}
            onClick={() => toggleFavorite(project.id)}
            title={project.isFavorite ? 'Remove Star' : 'Star Project'}
          >
            <Star 
              size={16} 
              fill={project.isFavorite ? '#f59e0b' : 'none'} 
              color={project.isFavorite ? '#f59e0b' : 'currentColor'} 
            />
            <span>{project.isFavorite ? 'Starred' : 'Star'}</span>
          </button>

          <button
            type="button"
            className={styles.actionBtn}
            onClick={() => openEditModal(project)}
            title="Edit Project Details"
          >
            <Edit3 size={15} />
            <span>Edit</span>
          </button>

          <button
            type="button"
            className={`${styles.actionBtn} ${styles.deleteBtn}`}
            onClick={handleDelete}
            title="Delete Project"
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </nav>

      {/* Hero Header Card */}
      <header className={styles.heroCard}>
        <div className={styles.heroHeaderRow}>
          <div className={styles.heroTitleGroup}>
            <div className={styles.titleLine}>
              <h1 className={styles.projectTitle}>{project.title}</h1>
              <span className={styles.categoryBadge}>
                {project.category}
              </span>
            </div>
            {project.tagline && (
              <p className={styles.projectTagline}>{project.tagline}</p>
            )}
          </div>

          <div className={styles.statusSelectorWrap} ref={statusDropdownRef}>
            <div className={styles.metadataHoverWrap} tabIndex={0}>
              <span className={styles.metadataTrigger}>
                <span>Metadata</span>
                <Info size={13} />
              </span>
              <div className={styles.metadataPopover}>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Category</span>
                  <span className={styles.metadataValue}>{project.category}</span>
                </div>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Status</span>
                  <span className={styles.metadataValue}>{project.status.replace('-', ' ')}</span>
                </div>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Services</span>
                  <span className={styles.metadataValue}>{services.length} connected</span>
                </div>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Test Accounts</span>
                  <span className={styles.metadataValue}>{credentials.length}</span>
                </div>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Created</span>
                  <span className={styles.metadataValue}>
                    {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div className={styles.metadataRow}>
                  <span className={styles.metadataLabel}>Updated</span>
                  <span className={styles.metadataValue}>
                    {new Date(project.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            <span className={styles.statusLabel}>Status:</span>
            <div className={styles.statusDropdownWrap}>
              {(() => {
                const statusOptions: { value: ProjectStatus; label: string }[] = [
                  { value: 'live', label: '🚀 Live / Production' },
                  { value: 'in-development', label: '🔨 In Development' },
                  { value: 'maintenance', label: '🛠️ Maintenance' },
                  { value: 'on-hold', label: '⏸️ On Hold' },
                  { value: 'archived', label: '📦 Archived' },
                ];
                const current = statusOptions.find(o => o.value === project.status) || statusOptions[1];
                return (
                  <>
                    <button
                      type="button"
                      className={`${styles.statusDropdownBtn} ${isStatusOpen ? styles.statusDropdownBtnOpen : ''}`}
                      onClick={() => setIsStatusOpen(prev => !prev)}
                      aria-expanded={isStatusOpen}
                      aria-haspopup="listbox"
                    >
                      <span>{current.label}</span>
                      <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.15s', transform: isStatusOpen ? 'rotate(180deg)' : 'none' }} />
                    </button>
                    {isStatusOpen && (
                      <div className={styles.statusDropdownMenu} role="listbox">
                        {statusOptions.map(opt => {
                          const isActive = opt.value === project.status;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              className={`${styles.statusDropdownOption} ${isActive ? styles.statusDropdownOptionActive : ''}`}
                              onClick={() => {
                                updateProjectStatus(project.id, opt.value);
                                setIsStatusOpen(false);
                              }}
                            >
                              <span>{opt.label}</span>
                              {isActive && <Check size={14} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Quick Launch Buttons */}
        {(project.demoUrl || project.repoUrl || project.docsUrl) && (
          <div className={styles.heroLinksRow}>
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryHeroBtn}
              >
                <ExternalLink size={16} />
                <span>Open Live Application</span>
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryHeroBtn}
              >
                <GitBranch size={16} />
                <span>GitHub Repository</span>
              </a>
            )}

            {project.docsUrl && (
              <a
                href={project.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryHeroBtn}
              >
                <BookOpen size={16} />
                <span>Documentation</span>
              </a>
            )}
          </div>
        )}
      </header>

      {/* Main 2-Column Content Grid */}
      <main className={styles.mainGrid}>
        {/* Left / Main Column */}
        <div className={styles.leftCol}>
          {/* Card 1: Project Overview & Specs */}
          {project.description && (
            <section className={styles.contentCard}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>
                  <FileText size={18} color="var(--brand-color)" />
                  <span>Overview &amp; Architecture Specs</span>
                </h2>
              </div>
              <p className={styles.cardDesc}>{project.description}</p>
            </section>
          )}

          {/* Card 2: Tech Stack Showcase */}
          {project.tags.length > 0 && (
            <section className={styles.contentCard}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>
                  <Layers size={18} color="#059669" />
                  <span>Tech Stack &amp; Libraries</span>
                </h2>
              </div>
              <div className={styles.tagsRow}>
                {project.tags.map((tag, idx) => (
                  <span key={idx} className={styles.tagPill}>
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Card 3: Services & Infrastructure Wrapper (NEW!) */}
          <section className={styles.contentCard}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>
                <Server size={18} color="#2563eb" />
                <span>Services &amp; Infrastructure Used</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  ({services.length})
                </span>
              </h2>

              <button
                type="button"
                className={styles.addServiceBtn}
                onClick={handleOpenAddService}
              >
                <Plus size={14} />
                <span>Add Service</span>
              </button>
            </div>

            {services.length === 0 ? (
              <div className={styles.credEmptyState}>
                No infrastructure services linked yet. Add Supabase, Vercel, Stripe, or other cloud providers used in this project.
              </div>
            ) : (
              <div className={styles.servicesGrid}>
                {services.map((srv) => (
                  <div key={srv.id} className={styles.serviceCard}>
                    <div className={styles.serviceInfo}>
                      <div className={styles.serviceHeaderRow}>
                        <span className={styles.serviceName}>{srv.name}</span>
                        <span className={`${styles.serviceCategoryBadge} ${getServiceCategoryBadgeClass(srv.category)}`}>
                          {getServiceCategoryIcon(srv.category)}
                          <span style={{ marginLeft: 4 }}>{srv.category}</span>
                        </span>
                      </div>

                      {srv.email && (
                        <div className={styles.serviceEmailRow} title="Account Email">
                          <Mail size={12} color="var(--text-muted)" />
                          <span className={styles.serviceEmailText}>{srv.email}</span>
                          <button
                            type="button"
                            className={styles.credActionBtn}
                            onClick={() => copyToClipboard(srv.email!, `srv-email-${srv.id}`)}
                            title="Copy Account Email"
                          >
                            {copiedKey === `srv-email-${srv.id}` ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                          </button>
                        </div>
                      )}

                      {srv.notes && (
                        <p className={styles.serviceNotes}>{srv.notes}</p>
                      )}
                    </div>

                    <div className={styles.serviceMenuWrap}>
                      <KebabMenu
                        iconSize={16}
                        ariaLabel={`Options for ${srv.name}`}
                        inline
                        align="bottom-left"
                        items={[
                          ...(srv.url ? [{
                            label: 'Open Console',
                            icon: <ExternalLink size={14} />,
                            onClick: () => window.open(srv.url, '_blank', 'noopener,noreferrer'),
                          }] : []),
                          {
                            label: 'Edit Service',
                            icon: <Edit3 size={14} />,
                            onClick: () => handleEditService(srv),
                          },
                          ...(srv.email ? [{
                            label: 'Copy Email',
                            icon: <Copy size={14} />,
                            onClick: () => copyToClipboard(srv.email!, `srv-email-${srv.id}`),
                          }] : []),
                          { divider: true },
                          {
                            label: 'Remove Service',
                            icon: <Trash2 size={14} />,
                            danger: true,
                            onClick: () => handleDeleteService(srv.id),
                          },
                        ]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Card 4: Developer Scratchpad */}
          <section className={styles.contentCard}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>
                <Edit3 size={18} color="#ca8a04" />
                <span>Developer Notes &amp; Scratchpad</span>
              </h2>
              {isSaved && (
                <span className={styles.savedIndicator}>
                  <CheckCircle2 size={14} />
                  <span>Saved locally</span>
                </span>
              )}
            </div>
            <textarea
              className={styles.scratchpad}
              placeholder="Keep quick deployment commands, environment notes, or architecture backlog thoughts here (auto-saves on blur)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={handleNotesBlur}
            />
          </section>

          {/* Card 5: Zero-Knowledge Credential Vault (Pure Test Accounts & Personas) */}
          <section className={styles.vaultCard}>
            <div className={styles.vaultHeader}>
              <div className={styles.vaultTitleArea}>
                <h2 className={styles.vaultTitle}>
                  <ShieldCheck size={20} color="#10b981" />
                  <span>Test Accounts &amp; Demo Personas</span>
                </h2>
                <p className={styles.vaultSubtitle}>
                  Encrypted locally with your vault PIN
                </p>
              </div>

              <div>
                <VaultStatusBadge />
              </div>
            </div>

            {!isUnlocked ? (
              <div style={{ padding: '20px 24px' }}>
                <VaultLockedBanner onUnlocked={() => decryptProjectItems(id)} />
              </div>
            ) : (
              <div className={styles.credTable}>
                {credentials.length === 0 ? (
                  <div className={styles.credEmptyState}>
                    No testing accounts added yet. Click &quot;Add Test Account&quot; below to add your first demo user or QA persona.
                  </div>
                ) : (
                  credentials.map((cred) => {
                    const isRevealed = Boolean(revealedPasswords[cred.id]);
                    const isEmailCopied = copiedKey === `email-${cred.id}` || vaultCopiedKey === `email-${cred.id}`;
                    const isPassCopied = copiedKey === `pass-${cred.id}` || vaultCopiedKey === `pass-${cred.id}`;

                    return (
                      <article key={cred.id} className={styles.credRow}>
                        <div className={styles.credMeta}>
                          <span className={styles.credLabel}>{cred.role}</span>
                          {cred.notes && (
                            <span className={styles.credNotes}>{cred.notes}</span>
                          )}
                        </div>

                        <div className={styles.credAccountWrap}>
                          <span className={styles.credEmail}>{cred.email}</span>
                          <button
                            type="button"
                            className={styles.credActionBtn}
                            onClick={() => copyToClipboard(cred.email, `email-${cred.id}`)}
                            title="Copy Username / Email"
                          >
                            {isEmailCopied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                          </button>
                        </div>

                        {cred.password && (
                          <div className={styles.credAccountWrap}>
                            <div className={styles.credPasswordWrap}>
                              {isRevealed ? (
                                <span className={styles.credPasswordRevealed}>{cred.password}</span>
                              ) : (
                                <span className={styles.credPasswordMasked}>••••••••••••</span>
                              )}
                              <button
                                type="button"
                                className={styles.credActionBtn}
                                onClick={() => togglePasswordReveal(cred.id)}
                                title={isRevealed ? 'Hide Password' : 'Show Password'}
                              >
                                {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button
                                type="button"
                                className={styles.credActionBtn}
                                onClick={() => copyToClipboard(cred.password!, `pass-${cred.id}`)}
                                title="Copy Password"
                              >
                                {isPassCopied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          className={`${styles.credActionBtn} ${styles.credDeleteBtn}`}
                          onClick={() => handleDeleteCredential(cred.id)}
                          title="Delete Test Account"
                        >
                          <Trash2 size={14} />
                        </button>
                      </article>
                    );
                  })
                )}

                <button
                  type="button"
                  className={styles.addCredBtn}
                  onClick={() => setIsAddAccountOpen(true)}
                >
                  <Plus size={16} />
                  <span>Add Test Account</span>
                </button>
              </div>
            )}
          </section>
        </div>

      </main>

      {/* Edit Modal */}
      <ProjectModal />

      {/* Add Account Modal */}
      <AddAccountModal
        projectId={project.id}
        isOpen={isAddAccountOpen}
        onClose={() => setIsAddAccountOpen(false)}
      />

      {/* Add Service Modal */}
      <AddServiceModal
        projectId={project.id}
        isOpen={isAddServiceOpen}
        serviceToEdit={editingService}
        onClose={() => {
          setIsAddServiceOpen(false);
          setEditingService(null);
        }}
      />
    </div>
  );
}

export default function ProjectDetailPage({ params }: PageProps) {
  const { id } = use(params);

  return (
    <ProjectsProvider>
      <ProjectDetailContent id={id} />
    </ProjectsProvider>
  );
}
