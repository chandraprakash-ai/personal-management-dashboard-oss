'use client';

import React, { createContext, useContext } from 'react';
import { PlanConfig, PlanTier, PLAN_LIMITS } from '@/config/plans';

export type SubscriptionStatus = 'active';

interface PlanContextType {
  plan: PlanConfig;
  tier: PlanTier;
  isPro: boolean;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string | null;
  hasUsedTrial: boolean;
  currentPeriodEnd: string | null;
  resumeLimit: number;
  jobLimit: number;
  projectLimit: number;
  vaultItemLimit: number;
  resumeStorageLimitMB: number;
  canAddMoreResumes: (currentCount: number) => boolean;
  canAddMoreJobs: (currentCount: number) => boolean;
  canAddMoreProjects: (currentCount: number) => boolean;
  canAddMoreVaultItems: (currentCount: number) => boolean;
  isUpgradeModalOpen: boolean;
  upgradeReason: string | null;
  openUpgradeModal: (reason?: string) => void;
  closeUpgradeModal: () => void;
  refreshSubscription: () => Promise<void>;
  startBuilderTrial: () => Promise<{ ok: boolean; error?: string }>;
}

const OSS_PLAN: PlanConfig = {
  ...PLAN_LIMITS.professional,
  name: 'Self-Hosted (OSS)',
  badge: 'OSS',
  priceINR: 0,
  priceUSD: 0,
  description: 'Full unlimited access for self-hosted ManageMe instances.',
};

const defaultContext: PlanContextType = {
  plan: OSS_PLAN,
  tier: 'professional',
  isPro: true,
  subscriptionStatus: 'active',
  trialEndsAt: null,
  hasUsedTrial: true,
  currentPeriodEnd: null,
  resumeLimit: Number.MAX_SAFE_INTEGER,
  jobLimit: Number.MAX_SAFE_INTEGER,
  projectLimit: Number.MAX_SAFE_INTEGER,
  vaultItemLimit: Number.MAX_SAFE_INTEGER,
  resumeStorageLimitMB: Number.MAX_SAFE_INTEGER,
  canAddMoreResumes: () => true,
  canAddMoreJobs: () => true,
  canAddMoreProjects: () => true,
  canAddMoreVaultItems: () => true,
  isUpgradeModalOpen: false,
  upgradeReason: null,
  openUpgradeModal: () => {},
  closeUpgradeModal: () => {},
  refreshSubscription: async () => {},
  startBuilderTrial: async () => ({ ok: true }),
};

const PlanContext = createContext<PlanContextType>(defaultContext);

export const PlanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <PlanContext.Provider value={defaultContext}>{children}</PlanContext.Provider>;
};

export const usePlan = (): PlanContextType => useContext(PlanContext);
