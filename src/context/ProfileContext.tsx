'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface ProfileData {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  targetRole: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  targetSalary: string;
  isAdmin?: boolean;
  role?: string;
  plan?: string;
}

interface ProfileContextType {
  profile: ProfileData;
  isLoading: boolean;
  updateProfile: (updates: Partial<ProfileData>) => Promise<void>;
  updateAvatar: (avatarDataUrl: string | null) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const defaultProfile: ProfileData = {
  fullName: 'User',
  email: '',
  avatarUrl: null,
  targetRole: '',
  bio: '',
  location: '',
  portfolioUrl: '',
  linkedinUrl: '',
  githubUrl: '',
  targetSalary: '',
  isAdmin: false,
  role: 'user',
  plan: 'free',
};

const ProfileContext = createContext<ProfileContextType>({
  profile: defaultProfile,
  isLoading: true,
  updateProfile: async () => {},
  updateAvatar: async () => {},
  refreshProfile: async () => {},
});

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);
  const currentUserIdRef = React.useRef<string | null>(null);

  const loadFromLocalAndSupabase = useCallback(async () => {
    try {
      const supabase = createClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          currentUserIdRef.current = user.id;
          const profileKey = `manageme_user_profile_${user.id}`;
          const avatarKey = `manageme_user_avatar_${user.id}`;

          let localProfile: Partial<ProfileData> = {};
          const cachedProfile = typeof window !== 'undefined' ? localStorage.getItem(profileKey) : null;
          const cachedAvatar = typeof window !== 'undefined' ? localStorage.getItem(avatarKey) : null;

          if (cachedProfile) {
            try {
              const parsed = JSON.parse(cachedProfile);
              if (!parsed.email || parsed.email.toLowerCase() === (user.email || '').toLowerCase()) {
                localProfile = parsed;
              }
            } catch (e) {
              console.warn('Failed parsing cached profile', e);
            }
          }

          if (cachedAvatar) {
            localProfile.avatarUrl = cachedAvatar;
          }

          const email = user.email || '';
          const meta = user.user_metadata || {};
          const appMeta = user.app_metadata || {};
          const isAdmin = appMeta.role === 'admin' || appMeta.is_admin === true;
          const role = isAdmin ? 'admin' : (appMeta.role || 'user');
          const plan = meta.plan || meta.tier || 'free';

          const fullName = meta.full_name || meta.name || localProfile.fullName || email.split('@')[0] || 'User';
          const avatarUrl = cachedAvatar || meta.avatar_url || meta.picture || localProfile.avatarUrl || null;

          const merged: ProfileData = {
            fullName,
            email,
            avatarUrl,
            targetRole: meta.target_role || localProfile.targetRole || '',
            bio: meta.bio || localProfile.bio || '',
            location: meta.location || localProfile.location || '',
            portfolioUrl: meta.portfolio_url || localProfile.portfolioUrl || '',
            linkedinUrl: meta.linkedin_url || localProfile.linkedinUrl || '',
            githubUrl: meta.github_url || localProfile.githubUrl || '',
            targetSalary: meta.target_salary || localProfile.targetSalary || '',
            isAdmin,
            role,
            plan,
          };

          setProfile(merged);
          if (typeof window !== 'undefined') {
            localStorage.setItem(profileKey, JSON.stringify(merged));
            // Clean up legacy unscoped keys so they never bleed between accounts
            localStorage.removeItem('manageme_user_profile');
            localStorage.removeItem('manageme_user_avatar');
          }
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Error fetching Supabase user in ProfileProvider:', err);
    }

    // Fallback if not authenticated
    currentUserIdRef.current = null;
    setProfile(defaultProfile);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadFromLocalAndSupabase());

    const handleProfileUpdate = () => {
      void loadFromLocalAndSupabase();
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);

    const supabase = createClient();
    const authListener = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        currentUserIdRef.current = null;
        setProfile(defaultProfile);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('manageme_user_profile');
          localStorage.removeItem('manageme_user_avatar');
        }
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        loadFromLocalAndSupabase();
      }
    });

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      authListener?.data?.subscription?.unsubscribe();
    };
  }, [loadFromLocalAndSupabase]);

  const updateProfile = async (updates: Partial<ProfileData>) => {
    setProfile(prev => {
      const updated = { ...prev, ...updates };
      if (typeof window !== 'undefined' && currentUserIdRef.current) {
        localStorage.setItem(`manageme_user_profile_${currentUserIdRef.current}`, JSON.stringify(updated));
      }
      return updated;
    });

    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.updateUser({
          data: {
            full_name: updates.fullName,
            target_role: updates.targetRole,
            bio: updates.bio,
            location: updates.location,
            portfolio_url: updates.portfolioUrl,
            linkedin_url: updates.linkedinUrl,
            github_url: updates.githubUrl,
            target_salary: updates.targetSalary,
          },
        });
      }
    } catch (e) {
      console.warn('Error updating Supabase user metadata:', e);
    }

    window.dispatchEvent(new Event('profileUpdated'));
  };

  const updateAvatar = async (avatarDataUrl: string | null) => {
    setProfile(prev => ({ ...prev, avatarUrl: avatarDataUrl }));
    if (typeof window !== 'undefined' && currentUserIdRef.current) {
      const avatarKey = `manageme_user_avatar_${currentUserIdRef.current}`;
      if (avatarDataUrl) {
        localStorage.setItem(avatarKey, avatarDataUrl);
      } else {
        localStorage.removeItem(avatarKey);
      }
    }

    try {
      const supabase = createClient();
      if (supabase && avatarDataUrl) {
        await supabase.auth.updateUser({
          data: { avatar_url: avatarDataUrl },
        });
      }
    } catch (e) {
      console.warn('Error updating avatar in Supabase:', e);
    }

    window.dispatchEvent(new Event('profileUpdated'));
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isLoading,
        updateProfile,
        updateAvatar,
        refreshProfile: loadFromLocalAndSupabase,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
