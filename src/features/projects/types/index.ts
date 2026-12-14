export type ProjectCategory = 
  | 'fullstack'
  | 'mobile'
  | 'backend'
  | 'ai-ml'
  | 'devops'
  | 'open-source'
  | 'other';

export type ProjectStatus = 
  | 'live'
  | 'in-development'
  | 'maintenance'
  | 'on-hold'
  | 'archived';

export interface ProjectCredential {
  id: string;
  role: string;
  email: string;
  password?: string;
  notes?: string;
  createdAt: string;
}

export type ServiceCategory = 
  | 'hosting'
  | 'database'
  | 'auth'
  | 'payments'
  | 'analytics'
  | 'email'
  | 'ai'
  | 'monitoring'
  | 'other';

export interface ProjectService {
  id: string;
  name: string;
  category: ServiceCategory;
  email?: string;
  url?: string;
  notes?: string;
}

export interface Project {
  id: string;
  title: string;
  tagline?: string;
  description?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  tags: string[];
  repoUrl?: string;
  demoUrl?: string;
  docsUrl?: string;
  isFavorite?: boolean;
  notes?: string;
  credentialCount?: number;
  credentials?: ProjectCredential[];
  services?: ProjectService[];
  createdAt: string;
  updatedAt: string;
}

export type ProjectSortOption = 
  | 'recently-updated' 
  | 'newest' 
  | 'title-asc' 
  | 'title-desc' 
  | 'status';

export type ViewMode = 'grid' | 'list';
