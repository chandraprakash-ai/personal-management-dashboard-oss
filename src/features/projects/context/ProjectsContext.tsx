'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Project, ProjectCategory, ProjectStatus, ProjectSortOption, ViewMode, ProjectCredential, ProjectService } from '../types';
import { mockProjects } from '../data/mockProjects';

interface ProjectsContextType {
  projects: Project[];
  filteredProjects: Project[];
  activeDrawerProject: Project | null;
  isDrawerOpen: boolean;
  isModalOpen: boolean;
  editingProject: Project | null;
  
  // Filters & View Controls
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  categoryFilter: ProjectCategory | 'all';
  setCategoryFilter: (cat: ProjectCategory | 'all') => void;
  statusFilter: ProjectStatus | 'all';
  setStatusFilter: (status: ProjectStatus | 'all') => void;
  activeTab: 'all' | 'favorites';
  setActiveTab: (tab: 'all' | 'favorites') => void;
  sortBy: ProjectSortOption;
  setSortBy: (sort: ProjectSortOption) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Actions
  openAddModal: () => void;
  openEditModal: (project: Project) => void;
  closeModal: () => void;
  openDrawer: (project: Project) => void;
  closeDrawer: () => void;
  addProject: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'credentialCount'>) => Project;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  toggleFavorite: (id: string) => void;
  updateProjectStatus: (id: string, status: ProjectStatus) => void;
  addCredential: (projectId: string, credential: Omit<ProjectCredential, 'id' | 'createdAt'>) => void;
  deleteCredential: (projectId: string, credentialId: string) => void;
  addService: (projectId: string, service: Omit<ProjectService, 'id'>) => void;
  updateService: (projectId: string, updatedService: ProjectService) => void;
  deleteService: (projectId: string, serviceId: string) => void;

  // Statistics
  stats: {
    total: number;
    live: number;
    inDev: number;
    maintenance: number;
    favorites: number;
  };
}

const LEGACY_STORAGE_KEY = 'manageme_projects_data_v1';
const getStorageKey = (userId: string) => `manageme_projects_data_v1_${userId}`;

const toLegacyMaintenanceStatus = (status: ProjectStatus): string => {
  switch (status) {
    case 'live':
      return 'Live';
    case 'maintenance':
      return 'Maintenance';
    default:
      return 'Upcoming';
  }
};

const fromLegacyMaintenanceStatus = (val?: string | null): ProjectStatus => {
  if (!val) return 'in-development';
  const lower = val.toLowerCase();
  if (lower === 'live') return 'live';
  if (lower === 'maintenance') return 'maintenance';
  if (lower === 'archived') return 'archived';
  if (lower === 'on-hold') return 'on-hold';
  return 'in-development';
};

const mapRowToProject = (row: Record<string, any>): Project => ({
  id: row.id,
  title: row.title || 'Untitled Project',
  tagline: row.tagline || '',
  description: row.description || '',
  category: (row.category as ProjectCategory) || 'fullstack',
  status: (row.status as ProjectStatus) || fromLegacyMaintenanceStatus(row.maintenance_status),
  tags: Array.isArray(row.tech_stack) ? row.tech_stack : [],
  repoUrl: row.repo_url || '',
  demoUrl: row.demo_url || '',
  docsUrl: row.docs_url || '',
  isFavorite: Boolean(row.is_favorite),
  notes: row.notes || '',
  credentialCount: 0,
  credentials: [],
  services: Array.isArray(row.services) ? row.services : [],
  createdAt: row.created_at || new Date().toISOString(),
  updatedAt: row.updated_at || row.created_at || new Date().toISOString(),
});

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const currentUserIdRef = useRef<string | null>(null);
  const loadSeqRef = useRef(0);

  // Filters & View state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('recently-updated');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Modal & Drawer
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [activeDrawerProject, setActiveDrawerProject] = useState<Project | null>(null);

  const persistCache = useCallback((userId: string | null, list: Project[]) => {
    if (!userId || typeof window === 'undefined') return;
    try {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(list));
    } catch (e) {
      console.error('[ProjectsContext] Failed to save projects cache:', e);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    const seq = ++loadSeqRef.current;

    if (typeof window !== 'undefined') {
      // Clear legacy unscoped key to prevent cross-account ghost projects
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    const supabase = createClient();
    if (!supabase) {
      currentUserIdRef.current = null;
      setProjects([]);
      setIsLoaded(true);
      return;
    }

    try {
      const { data: authData } = await supabase.auth.getUser();
      if (seq !== loadSeqRef.current) return;

      const user = authData?.user;
      if (!user) {
        currentUserIdRef.current = null;
        setProjects([]);
        setActiveDrawerProject(null);
        setIsLoaded(true);
        return;
      }

      const switchedAccount = currentUserIdRef.current !== user.id;
      currentUserIdRef.current = user.id;

      // Hydrate from user-scoped cache first (resetting immediately on account switch)
      if (switchedAccount) {
        let cached: Project[] = [];
        try {
          const raw = localStorage.getItem(getStorageKey(user.id));
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) cached = parsed;
          }
        } catch (e) {
          console.warn('[ProjectsContext] Failed to parse user cache:', e);
        }
        setProjects(cached);
        setActiveDrawerProject(null);
      }

      // Fetch authoritative projects from Supabase scoped to user.id
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (seq !== loadSeqRef.current) return;

      if (error) {
        console.warn('[ProjectsContext] Supabase fetch warning:', error.message);
      } else if (data) {
        const mapped = data.map(mapRowToProject);
        const isLocalhost =
          typeof window !== 'undefined' &&
          (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

        if (mapped.length === 0 && isLocalhost) {
          let localList: Project[] = [];
          try {
            const raw = localStorage.getItem(getStorageKey(user.id));
            if (raw) {
              const parsed = JSON.parse(raw);
              if (Array.isArray(parsed) && parsed.length > 0) localList = parsed;
            }
          } catch {
            // ignore
          }
          const finalLocal = localList.length > 0 ? localList : mockProjects;
          setProjects(finalLocal);
          persistCache(user.id, finalLocal);
        } else {
          setProjects(mapped);
          persistCache(user.id, mapped);
        }
      }
    } catch (e) {
      console.warn('[ProjectsContext] Failed to load projects:', e);
    } finally {
      if (seq === loadSeqRef.current) {
        setIsLoaded(true);
      }
    }
  }, [persistCache]);

  // Initial load & auth state subscription
  useEffect(() => {
    void loadProjects();

    const supabase = createClient();
    const authListener = supabase?.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        loadSeqRef.current += 1;
        currentUserIdRef.current = null;
        setProjects([]);
        setActiveDrawerProject(null);
        setIsLoaded(true);
        if (typeof window !== 'undefined') {
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
      } else if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        if (event === 'SIGNED_IN' || session?.user?.id !== currentUserIdRef.current) {
          void loadProjects();
        }
      }
    });

    return () => {
      authListener?.data?.subscription?.unsubscribe();
    };
  }, [loadProjects]);

  // Save to user-scoped localStorage whenever projects change
  useEffect(() => {
    if (!isLoaded || !currentUserIdRef.current) return;
    persistCache(currentUserIdRef.current, projects);
  }, [projects, isLoaded, persistCache]);

  const syncProjectToSupabase = useCallback(async (project: Project, mode: 'insert' | 'update') => {
    const supabase = createClient();
    const userId = currentUserIdRef.current;
    if (!supabase || !userId) return;

    const fullPayload = {
      id: project.id,
      user_id: userId,
      title: project.title,
      tagline: project.tagline || '',
      description: project.description || '',
      category: project.category,
      status: project.status,
      maintenance_status: toLegacyMaintenanceStatus(project.status),
      tech_stack: project.tags || [],
      repo_url: project.repoUrl || '',
      demo_url: project.demoUrl || '',
      docs_url: project.docsUrl || '',
      is_favorite: Boolean(project.isFavorite),
      notes: project.notes || '',
      services: project.services || [],
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    };

    try {
      const { error } =
        mode === 'insert'
          ? await supabase.from('projects').insert(fullPayload)
          : await supabase
              .from('projects')
              .update(fullPayload)
              .eq('id', project.id)
              .eq('user_id', userId);

      // Fallback to base schema columns if extended columns haven't been migrated yet
      if (error && (error.code === '42703' || error.message?.includes('column'))) {
        const basePayload = {
          id: project.id,
          user_id: userId,
          title: project.title,
          description: project.description || '',
          repo_url: project.repoUrl || '',
          demo_url: project.demoUrl || '',
          tech_stack: project.tags || [],
          maintenance_status: toLegacyMaintenanceStatus(project.status),
        };
        const fallback =
          mode === 'insert'
            ? await supabase.from('projects').insert(basePayload)
            : await supabase
                .from('projects')
                .update(basePayload)
                .eq('id', project.id)
                .eq('user_id', userId);
        if (fallback.error) {
          console.error('[ProjectsContext] Supabase fallback sync error:', fallback.error.message);
        }
      } else if (error) {
        console.error('[ProjectsContext] Supabase sync error:', error.message);
      }
    } catch (e) {
      console.error('[ProjectsContext] Supabase sync exception:', e);
    }
  }, []);

  // Sync active drawer project with state changes
  useEffect(() => {
    if (activeDrawerProject) {
      const fresh = projects.find(p => p.id === activeDrawerProject.id);
      if (fresh) {
        setActiveDrawerProject(fresh);
      }
    }
  }, [projects, activeDrawerProject]);

  // Actions
  const openAddModal = useCallback(() => {
    setEditingProject(null);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingProject(null);
  }, []);

  const openDrawer = useCallback((project: Project) => {
    setActiveDrawerProject(project);
  }, []);

  const closeDrawer = useCallback(() => {
    setActiveDrawerProject(null);
  }, []);

  const addProject = useCallback((data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'credentialCount'>): Project => {
    const now = new Date().toISOString();
    const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `proj-${Date.now()}`;
    const newProject: Project = {
      ...data,
      id,
      credentialCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    setProjects(prev => [newProject, ...prev]);
    void syncProjectToSupabase(newProject, 'insert');
    return newProject;
  }, [syncProjectToSupabase]);

  const updateProject = useCallback((updated: Project) => {
    const now = new Date().toISOString();
    const next = { ...updated, updatedAt: now };
    setProjects(prev => prev.map(p => (p.id === updated.id ? next : p)));
    void syncProjectToSupabase(next, 'update');
  }, [syncProjectToSupabase]);

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (activeDrawerProject?.id === id) {
      setActiveDrawerProject(null);
    }
    const supabase = createClient();
    const userId = currentUserIdRef.current;
    if (supabase && userId) {
      void supabase
        .from('projects')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)
        .then(({ error }) => {
          if (error) console.error('[ProjectsContext] Supabase delete error:', error.message);
        });
    }
  }, [activeDrawerProject]);

  const toggleFavorite = useCallback((id: string) => {
    const now = new Date().toISOString();
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const next = { ...p, isFavorite: !p.isFavorite, updatedAt: now };
        void syncProjectToSupabase(next, 'update');
        return next;
      })
    );
  }, [syncProjectToSupabase]);

  const updateProjectStatus = useCallback((id: string, status: ProjectStatus) => {
    const now = new Date().toISOString();
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const next = { ...p, status, updatedAt: now };
        void syncProjectToSupabase(next, 'update');
        return next;
      })
    );
  }, [syncProjectToSupabase]);

  const addCredential = useCallback((projectId: string, credData: Omit<ProjectCredential, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const newCred: ProjectCredential = {
      ...credData,
      id: `cred-${Date.now()}`,
      createdAt: now,
    };
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentCreds = p.credentials || [];
        const nextCreds = [...currentCreds, newCred];
        return {
          ...p,
          credentials: nextCreds,
          credentialCount: nextCreds.length,
          updatedAt: now,
        };
      })
    );
  }, []);

  const deleteCredential = useCallback((projectId: string, credentialId: string) => {
    const now = new Date().toISOString();
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentCreds = p.credentials || [];
        const nextCreds = currentCreds.filter(c => c.id !== credentialId);
        return {
          ...p,
          credentials: nextCreds,
          credentialCount: nextCreds.length,
          updatedAt: now,
        };
      })
    );
  }, []);

  const addService = useCallback((projectId: string, srvData: Omit<ProjectService, 'id'>) => {
    const now = new Date().toISOString();
    const newSrv: ProjectService = {
      ...srvData,
      id: `srv-${Date.now()}`,
    };
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentServices = p.services || [];
        const next = {
          ...p,
          services: [...currentServices, newSrv],
          updatedAt: now,
        };
        void syncProjectToSupabase(next, 'update');
        return next;
      })
    );
  }, [syncProjectToSupabase]);

  const deleteService = useCallback((projectId: string, serviceId: string) => {
    const now = new Date().toISOString();
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentServices = p.services || [];
        const next = {
          ...p,
          services: currentServices.filter(s => s.id !== serviceId),
          updatedAt: now,
        };
        void syncProjectToSupabase(next, 'update');
        return next;
      })
    );
  }, [syncProjectToSupabase]);

  const updateService = useCallback((projectId: string, updatedService: ProjectService) => {
    const now = new Date().toISOString();
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentServices = p.services || [];
        const next = {
          ...p,
          services: currentServices.map(s => s.id === updatedService.id ? updatedService : s),
          updatedAt: now,
        };
        void syncProjectToSupabase(next, 'update');
        return next;
      })
    );
  }, [syncProjectToSupabase]);

  // Filtered & Sorted Projects
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      // Favorites tab
      if (activeTab === 'favorites' && !p.isFavorite) return false;

      // Status filter
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;

      // Category filter
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = p.title.toLowerCase().includes(query);
        const matchesTagline = p.tagline?.toLowerCase().includes(query);
        const matchesDesc = p.description?.toLowerCase().includes(query);
        const matchesTags = p.tags.some(tag => tag.toLowerCase().includes(query));
        if (!matchesTitle && !matchesTagline && !matchesDesc && !matchesTags) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'recently-updated') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'title-desc') {
        return b.title.localeCompare(a.title);
      }
      if (sortBy === 'status') {
        return a.status.localeCompare(b.status);
      }
      return 0;
    });
  }, [projects, activeTab, statusFilter, categoryFilter, searchQuery, sortBy]);

  // Statistics
  const stats = useMemo(() => {
    const live = projects.filter(p => p.status === 'live').length;
    const inDev = projects.filter(p => p.status === 'in-development').length;
    const maintenance = projects.filter(p => p.status === 'maintenance').length;
    const favorites = projects.filter(p => p.isFavorite).length;
    return {
      total: projects.length,
      live,
      inDev,
      maintenance,
      favorites,
    };
  }, [projects]);

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        filteredProjects,
        activeDrawerProject,
        isDrawerOpen: Boolean(activeDrawerProject),
        isModalOpen,
        editingProject,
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
        openEditModal,
        closeModal,
        openDrawer,
        closeDrawer,
        addProject,
        updateProject,
        deleteProject,
        toggleFavorite,
        updateProjectStatus,
        addCredential,
        deleteCredential,
        addService,
        updateService,
        deleteService,
        stats,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextType => {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectsProvider');
  }
  return context;
};
