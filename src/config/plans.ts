export type PlanTier = 'free' | 'builder' | 'professional';

export interface PlanResourceLimits {
  id: PlanTier;
  name: string;
  badge: string;
  priceINR: number;
  priceUSD: number;
  billingPeriod: string;
  maxJobs: number;
  maxResumes: number;
  maxProjects: number;
  maxVaultItems: number;
  maxVaultDocuments: number;
  maxResumeStorageMB: number;
  isUnlimitedDisplay?: boolean;
  prioritySupport?: boolean;
  earlyAccess?: boolean;
  description: string;
  features: string[];
}

export const PLAN_LIMITS: Record<string, PlanResourceLimits> = {
  free: {
    id: 'free',
    name: 'Hobbyist',
    badge: 'FREE',
    priceINR: 0,
    priceUSD: 0,
    billingPeriod: 'forever',
    maxJobs: 15,
    maxResumes: 3,
    maxProjects: 2,
    maxVaultItems: 2,
    maxVaultDocuments: 2,
    maxResumeStorageMB: 25,
    description: 'Essential tools for getting your job hunt and side projects organized.',
    features: [
      'Up to 15 Job Applications',
      'Up to 3 Resume Versions',
      'Up to 2 Projects',
      'Up to 2 Vault Credentials',
    ],
  },
  builder: {
    id: 'builder',
    name: 'Builder',
    badge: 'BUILDER',
    priceINR: 199,
    priceUSD: 4.99,
    billingPeriod: 'month',
    maxJobs: 100,
    maxResumes: 15,
    maxProjects: 6,
    maxVaultItems: 5,
    maxVaultDocuments: 5,
    maxResumeStorageMB: 150,
    description: 'Built for active job seekers and developers juggling multiple projects.',
    features: [
      'Up to 100 Job Applications',
      'Up to 15 Resume Versions',
      'Up to 6 Projects',
      'Up to 5 Vault Credentials',
    ],
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    badge: 'PRO',
    priceINR: 299,
    priceUSD: 8.99,
    billingPeriod: 'month',
    maxJobs: 1000,
    maxResumes: 1000,
    maxProjects: 1000,
    maxVaultItems: 1000,
    maxVaultDocuments: 1000,
    maxResumeStorageMB: 500,
    isUnlimitedDisplay: true,
    prioritySupport: true,
    earlyAccess: true,
    description: 'Unrestricted capacity with priority support and early feature access.',
    features: [
      'Unlimited Job Applications (up to 1,000)',
      '500 MB Resume Storage',
      'Unlimited Projects & Vault Credentials',
      'Priority Support & Early Access',
    ],
  },
};

// Backwards-compatible alias for legacy 'pro' metadata
PLAN_LIMITS.pro = PLAN_LIMITS.professional;

export const APP_LIMITS = PLAN_LIMITS.free;

export type PlanConfig = PlanResourceLimits;

export const PLANS: Record<string, PlanConfig> = PLAN_LIMITS;

export function normalizePlanTier(plan?: string | null): PlanTier {
  const key = (plan || 'free').toLowerCase().trim();
  if (key === 'builder') return 'builder';
  if (key === 'professional' || key === 'pro' || key === 'power') return 'professional';
  return 'free';
}

export function getPlan(plan: string = 'free'): PlanConfig {
  const tier = normalizePlanTier(plan);
  return PLAN_LIMITS[tier];
}

export function canAddResume(currentResumeCount: number, plan: string = 'free'): boolean {
  return currentResumeCount < getPlan(plan).maxResumes;
}

export function canAddJob(currentJobCount: number, plan: string = 'free'): boolean {
  return currentJobCount < getPlan(plan).maxJobs;
}

export function canAddProject(currentProjectCount: number, plan: string = 'free'): boolean {
  return currentProjectCount < getPlan(plan).maxProjects;
}

export function canAddVaultItem(currentVaultCount: number, plan: string = 'free'): boolean {
  return currentVaultCount < getPlan(plan).maxVaultItems;
}
