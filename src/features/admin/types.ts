export type UserRole = 'admin' | 'user';
export type PlanTier = 'free' | 'pro';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface UserUsageStats {
  resumes: number;
  jobs: number;
  vaultDocs: number;
  projects: number;
}

export interface UserResourceLimits {
  maxResumes: number;
  maxJobs: number;
  maxVaultDocuments: number;
  maxProjects: number;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  plan: PlanTier;
  isBeta: boolean;
  createdAt: string;
  lastSignInAt: string | null;
  provider: string;
  rawUserMetadata?: Record<string, any>;
  rawAppMetadata?: Record<string, any>;
  usage?: UserUsageStats;
  limits?: UserResourceLimits;
  isOverLimit?: boolean;
}

export interface AdminInquiry {
  id: string;
  ticket_id: string;
  user_id?: string | null;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: TicketStatus;
  created_at: string;
  updated_at?: string;
  ip_address?: string;
}

export interface SystemServiceStatus {
  name: string;
  status: 'operational' | 'warning' | 'degraded';
  description: string;
  latencyMs?: number;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers30d: number;
  proUsersCount: number;
  freeUsersCount: number;
  totalJobs: number;
  totalResumes: number;
  totalInquiries: number;
  inquiriesByStatus: {
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
  };
  needsSqlGrant?: boolean;
  grantSqlHint?: string;
  systemHealth: {
    database: SystemServiceStatus;
    auth: SystemServiceStatus;
    storage: SystemServiceStatus;
    email: SystemServiceStatus;
  };
}

export interface SiteAnnouncementConfig {
  id: string;
  message: string;
  highlight?: string;
  ctaText?: string;
  ctaHref?: string;
  isActive: boolean;
  variant?: 'default' | 'gradient' | 'accent';
}

export type AdminTab = 'overview' | 'users' | 'inquiries' | 'site-controls' | 'health';
