'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { JobApplication, mockJobs } from '@/features/jobs/data/mockJobs';
import { createClient } from '@/lib/supabase/client';

interface JobsContextType {
  jobs: JobApplication[];
  addJob: (job: Omit<JobApplication, 'id'>) => Promise<void>;
  updateJob: (job: JobApplication) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
}

const JobsContext = createContext<JobsContextType | undefined>(undefined);

export const JobsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const supabase = createClient();

  // Load from localStorage & Supabase DB if available
  useEffect(() => {
    async function loadJobs() {
      const stored = localStorage.getItem('manageme_jobs');
      let initialList: JobApplication[] = [];

      if (stored) {
        try {
          initialList = JSON.parse(stored);
        } catch (e) {
          initialList = mockJobs;
        }
      } else {
        initialList = mockJobs;
      }

      // Try fetching live records from Supabase DB
      if (supabase) {
        try {
          const { data: authData } = await supabase.auth.getUser();
          const user = authData?.user;

          let query = supabase.from('jobs').select('*').order('created_at', { ascending: false });

          // Explicitly filter by user if authenticated to prevent cross-account leakage
          // if RLS is not properly configured on the Supabase instance.
          if (user) {
            query = query.eq('user_id', user.id);
          }

          const { data, error } = await query;

          if (error) {
            console.warn('⚠️ Supabase Fetch Jobs Warning:', error.message);
          } else if (data) {
            const dbJobs: JobApplication[] = data.map(row => ({
              id: row.id,
              company: row.company,
              role: row.role,
              status: row.status as any,
              notes: row.notes || '',
              location: row.location || '',
              salary: row.salary || '',
              resumeUsed: row.resume_used || 'Pending',
              resumeId: row.resume_id || undefined,
              dateApplied: row.date_applied || '',
              isPriority: row.is_priority || false,
              activityText: row.activity_text || '',
              iconColor: (row.icon_color as any) || 'blue',
              description: row.description || '',
              contactName: row.contact_name || '',
              contactEmail: row.contact_email || '',
              jobUrl: row.job_url || '',
              isOnCampus: row.is_on_campus || false,
              timeline: Array.isArray(row.timeline) ? row.timeline : []
            }));
            initialList = dbJobs;
          }
        } catch (err) {
          console.warn('Supabase DB fetch failed for jobs:', err);
        }
      }

      setJobs(initialList);
      setIsInitialized(true);
    }

    loadJobs();
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('manageme_jobs', JSON.stringify(jobs));
    }
  }, [jobs, isInitialized]);

  const addJob = async (data: Omit<JobApplication, 'id'>) => {
    const tempId = `job-${crypto.randomUUID()}`;
    const newJob: JobApplication = {
      ...data,
      id: tempId
    };

    setJobs(prev => [newJob, ...prev]);

    if (!supabase) return;

    try {
      // Get current user ID to satisfy RLS
      const { data: { user } } = await supabase.auth.getUser();

      const { data: dbRow, error } = await supabase
        .from('jobs')
        .insert({
          user_id: user?.id,
          company: data.company,
          role: data.role,
          status: data.status,
          notes: data.notes,
          location: data.location,
          salary: data.salary,
          resume_used: data.resumeUsed,
          resume_id: data.resumeId || null,
          date_applied: data.dateApplied,
          is_priority: data.isPriority,
          activity_text: data.activityText,
          icon_color: data.iconColor,
          description: data.description,
          contact_name: data.contactName || '',
          contact_email: data.contactEmail || '',
          job_url: data.jobUrl || '',
          is_on_campus: data.isOnCampus || false,
          timeline: data.timeline || []
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase Insert Job Error:', error.message);
      } else if (dbRow) {
        console.log('✅ Successfully saved job to Supabase DB:', dbRow);
        // Replace tempId with database UUID
        setJobs(prev => prev.map(j => j.id === tempId ? {
          ...j,
          id: dbRow.id,
          resumeId: dbRow.resume_id || undefined
        } : j));
      }
    } catch (err) {
      console.error('❌ Supabase DB exception for jobs:', err);
    }
  };

  const updateJob = async (updated: JobApplication) => {
    setJobs(prev => prev.map(j => (j.id === updated.id ? updated : j)));

    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .update({
          company: updated.company,
          role: updated.role,
          status: updated.status,
          notes: updated.notes,
          location: updated.location,
          salary: updated.salary,
          resume_used: updated.resumeUsed,
          resume_id: updated.resumeId || null,
          date_applied: updated.dateApplied,
          is_priority: updated.isPriority,
          activity_text: updated.activityText,
          icon_color: updated.iconColor,
          description: updated.description,
          contact_name: updated.contactName || '',
          contact_email: updated.contactEmail || '',
          job_url: updated.jobUrl || '',
          is_on_campus: updated.isOnCampus || false,
          timeline: updated.timeline || []
        })
        .eq('id', updated.id);

      if (error) {
        console.error('❌ Supabase Update Job Error:', error.message);
      } else {
        console.log('✅ Successfully updated job in Supabase DB:', updated.id);
      }
    } catch (err) {
      console.error('❌ Supabase DB exception for jobs:', err);
    }
  };

  const deleteJob = async (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));

    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('❌ Supabase Delete Job Error:', error.message);
      } else {
        console.log('✅ Successfully deleted job from Supabase:', id);
      }
    } catch (err) {
      console.error('❌ Supabase DB exception for jobs:', err);
    }
  };

  return (
    <JobsContext.Provider value={{ jobs, addJob, updateJob, deleteJob }}>
      {children}
    </JobsContext.Provider>
  );
};

export const useJobs = () => {
  const context = useContext(JobsContext);
  if (context === undefined) {
    throw new Error('useJobs must be used within a JobsProvider');
  }
  return context;
};
