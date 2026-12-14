'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ResumeItem, mockResumes } from '@/features/resumes/data/mockResumes';
import { createClient } from '@/lib/supabase/client';
import { usePlan } from '@/features/plans/context/PlanContext';

interface ResumesContextType {
  resumes: ResumeItem[];
  addResume: (resume: Omit<ResumeItem, 'id' | 'dateAdded' | 'usageCount' | 'linkedJobIds'>) => Promise<string>;
  updateResume: (resume: ResumeItem) => void;
  deleteResume: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const ResumesContext = createContext<ResumesContextType | undefined>(undefined);

export const ResumesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const supabase = createClient();
  const { resumeLimit } = usePlan();

  // Load from localStorage & Supabase DB if available
  useEffect(() => {
    async function loadResumes() {
      const stored = localStorage.getItem('manageme_resumes');
      let initialList: ResumeItem[] = [];

      if (stored) {
        try {
          initialList = JSON.parse(stored);
        } catch (e) {
          initialList = mockResumes;
        }
      } else {
        initialList = mockResumes;
      }

      // Try fetching live records from Supabase DB if client is configured
      if (supabase) {
        try {
          const { data: authData } = await supabase.auth.getUser();
          const user = authData?.user;

          let query = supabase.from('resumes').select('*').order('created_at', { ascending: false });
          
          // Explicitly filter by user if authenticated to prevent cross-account leakage
          // if RLS is not properly configured on the Supabase instance.
          if (user) {
            query = query.eq('user_id', user.id);
          }

          const { data, error } = await query;
          if (error) {
            console.warn('⚠️ Supabase Fetch Resumes Warning:', error.message);
          } else if (data) {
            const dbResumes: ResumeItem[] = data.map(row => ({
              id: row.id,
              title: row.title,
              pdfName: row.pdf_url ? decodeURIComponent(row.pdf_url.split('/').pop()?.split('?')[0] || '') : (row.title ? `${row.title}.pdf` : 'Resume.pdf'),
              pdfUrl: row.pdf_url || '',
              sourceName: row.source_name || '',
              sourceUrl: row.source_url || '',
              public_id: row.public_id || '',
              tags: row.tags || [],
              dateAdded: row.created_at ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today',
              fileSize: row.file_size || '350 KB',
              version: row.version || 'v1.0',
              usageCount: row.usage_count || 0,
              linkedJobIds: [],
              isFavorite: row.is_favorite || false
            }));
            initialList = dbResumes;
          }
        } catch (err) {
          console.warn('Supabase DB fetch failed:', err);
        }
      } else {
        console.warn('ℹ️ Supabase credentials not set or contain placeholder URLs in .env.local. Running in local state mode.');
      }

      setResumes(initialList);
      setIsInitialized(true);
    }

    loadResumes();
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('manageme_resumes', JSON.stringify(resumes));
    }
  }, [resumes, isInitialized]);

  const addResume = async (data: Omit<ResumeItem, 'id' | 'dateAdded' | 'usageCount' | 'linkedJobIds'>): Promise<string> => {
    if (resumes.length >= resumeLimit) {
      throw new Error(`Maximum limit of ${resumeLimit} resumes reached.`);
    }

    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const tempId = `res-${crypto.randomUUID()}`;

    const newResume: ResumeItem = {
      ...data,
      id: tempId,
      dateAdded: today,
      usageCount: 0,
      linkedJobIds: []
    };

    setResumes(prev => [newResume, ...prev]);

    if (!supabase) {
      console.warn('⚠️ Cannot insert to Supabase DB: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing/invalid in .env.local.');
      return tempId;
    }

    // Insert into Supabase PostgreSQL DB table
    try {
      const { data: dbRow, error } = await supabase
        .from('resumes')
        .insert({
          title: data.title,
          pdf_url: data.pdfUrl || '',
          source_name: data.sourceName || '',
          source_url: data.sourceUrl || '',
          public_id: data.public_id || '',
          version: data.version || 'v1.0',
          tags: data.tags || [],
          is_favorite: data.isFavorite || false,
          file_size: data.fileSize || '350 KB'
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase Insert Error:', error.message, error.details, error.hint);
        return tempId;
      } else if (dbRow) {
        console.log('✅ Successfully saved resume to Supabase DB:', dbRow);
        // Replace tempId with database UUID
        setResumes(prev => prev.map(r => r.id === tempId ? { ...r, id: dbRow.id } : r));
        return dbRow.id;
      }
    } catch (err: any) {
      console.error('❌ Supabase DB exception:', err);
    }
    return tempId;
  };

  const updateResume = async (updated: ResumeItem) => {
    setResumes(prev => prev.map(r => (r.id === updated.id ? updated : r)));

    if (!supabase) return;

    try {
      await supabase
        .from('resumes')
        .update({
          title: updated.title,
          pdf_url: updated.pdfUrl,
          source_name: updated.sourceName,
          source_url: updated.sourceUrl,
          public_id: updated.public_id,
          version: updated.version,
          tags: updated.tags,
          is_favorite: updated.isFavorite
        })
        .eq('id', updated.id);
    } catch (err) {
      // Ignored if DB table not active
    }
  };

  const deleteResume = async (id: string) => {
    setResumes(prev => prev.filter(r => r.id !== id));

    if (!supabase) return;

    try {
      await supabase.from('resumes').delete().eq('id', id);
    } catch (err) {
      // Ignored if DB table not active
    }
  };

  const toggleFavorite = async (id: string) => {
    const target = resumes.find(r => r.id === id);
    if (!target) return;
    const newFav = !target.isFavorite;

    setResumes(prev => prev.map(r => r.id === id ? { ...r, isFavorite: newFav } : r));

    if (!supabase) return;

    try {
      await supabase.from('resumes').update({ is_favorite: newFav }).eq('id', id);
    } catch (err) {
      // Ignored if DB table not active
    }
  };

  return (
    <ResumesContext.Provider value={{ resumes, addResume, updateResume, deleteResume, toggleFavorite }}>
      {children}
    </ResumesContext.Provider>
  );
};

export const useResumes = () => {
  const context = useContext(ResumesContext);
  if (!context) {
    throw new Error('useResumes must be used within a ResumesProvider');
  }
  return context;
};
