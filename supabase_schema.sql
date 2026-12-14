-- =================================================================
-- MANAGEME DATABASE SCHEMA (Supabase PostgreSQL)
-- Paste and Run this script in your Supabase SQL Editor:
-- Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. JOBS TABLE
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Saved', -- 'Saved', 'Applied', 'Interviewing', 'Offered', 'Rejected'
  notes TEXT,
  location TEXT,
  salary TEXT,
  resume_used TEXT DEFAULT 'Pending',
  resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL,
  date_applied TEXT,
  is_priority BOOLEAN DEFAULT FALSE,
  activity_text TEXT,
  icon_color TEXT DEFAULT 'blue',
  description TEXT,
  contact_name TEXT,
  contact_email TEXT,
  job_url TEXT,
  is_on_campus BOOLEAN DEFAULT FALSE,
  timeline JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. RESUMES TABLE
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title TEXT NOT NULL,
  pdf_url TEXT,
  source_name TEXT,
  source_url TEXT,
  public_id TEXT,
  version TEXT DEFAULT 'v1.0',
  file_size TEXT DEFAULT '0 KB',
  is_favorite BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  usage_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. VAULT DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.vault_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Education', 'Identity', 'Tax', 'Certificates'
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. PROJECTS & CREDENTIALS TABLES
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  description TEXT,
  category TEXT DEFAULT 'fullstack',
  status TEXT DEFAULT 'in-development',
  repo_url TEXT,
  demo_url TEXT,
  docs_url TEXT DEFAULT '',
  tech_stack TEXT[] DEFAULT '{}',
  maintenance_status TEXT DEFAULT 'Live', -- 'Live', 'Upcoming', 'Maintenance'
  is_favorite BOOLEAN DEFAULT FALSE,
  notes TEXT DEFAULT '',
  services JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_credentials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  label TEXT NOT NULL, -- e.g. 'Admin Test Account'
  email_username TEXT NOT NULL,
  encrypted_password TEXT NOT NULL, -- AES-256-GCM Encrypted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title TEXT NOT NULL,
  status TEXT DEFAULT 'Todo', -- 'Todo', 'InProgress', 'Done'
  due_date TEXT,
  linked_entity_type TEXT, -- 'Job', 'Project', 'General'
  linked_entity_id UUID,
  is_urgent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. LINKS TABLE
CREATE TABLE IF NOT EXISTS public.links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. SUPPORT INQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.support_inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  email TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  subject TEXT DEFAULT 'Support Request',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open', -- 'Open', 'In Progress', 'Resolved', 'Closed'
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================
-- TABLE PERMISSIONS & RLS POLICIES
-- =================================================================

-- Grant permissions to anon, authenticated, and service_role
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;



-- 3. Update Existing Table Structure (if table already exists)
-- This adds the columns if they were missing from previous versions
ALTER TABLE public.resumes
ADD COLUMN IF NOT EXISTS public_id TEXT,
ADD COLUMN IF NOT EXISTS version TEXT DEFAULT 'v1.0',
ADD COLUMN IF NOT EXISTS file_size TEXT DEFAULT '0 KB',
ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN DEFAULT false;

ALTER TABLE public.jobs
ADD COLUMN IF NOT EXISTS resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL;

ALTER TABLE public.support_inquiries
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Open',
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Drop redundant columns no longer needed
ALTER TABLE public.resumes DROP COLUMN IF EXISTS pdf_name;

-- Set user_id defaults to auth.uid() automatically for all tables
ALTER TABLE public.jobs ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.resumes ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.vault_documents ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.projects ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.project_credentials ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.tasks ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.links ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE public.support_inquiries ALTER COLUMN user_id SET DEFAULT auth.uid();

-- 4. Enable Row Level Security (RLS) for ALL Tables
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vault_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_inquiries ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS Policies for ALL Tables
-- We use a standard template: Users can only select, insert, update, or delete rows where user_id matches their auth.uid()

-- JOBS
DROP POLICY IF EXISTS "Users can manage own jobs" ON public.jobs;
CREATE POLICY "Users can manage own jobs" ON public.jobs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RESUMES
DROP POLICY IF EXISTS "Users can manage own resumes" ON public.resumes;
CREATE POLICY "Users can manage own resumes" ON public.resumes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- VAULT DOCUMENTS
DROP POLICY IF EXISTS "Users can manage own vault documents" ON public.vault_documents;
CREATE POLICY "Users can manage own vault documents" ON public.vault_documents FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- PROJECTS
DROP POLICY IF EXISTS "Users can manage own projects" ON public.projects;
CREATE POLICY "Users can manage own projects" ON public.projects FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- PROJECT CREDENTIALS
DROP POLICY IF EXISTS "Users can manage own project credentials" ON public.project_credentials;
CREATE POLICY "Users can manage own project credentials" ON public.project_credentials FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- TASKS
DROP POLICY IF EXISTS "Users can manage own tasks" ON public.tasks;
CREATE POLICY "Users can manage own tasks" ON public.tasks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- LINKS
DROP POLICY IF EXISTS "Users can manage own links" ON public.links;
CREATE POLICY "Users can manage own links" ON public.links FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- SUPPORT INQUIRIES
-- Allow any visitor (anon & authenticated) to insert a support ticket
DROP POLICY IF EXISTS "Anyone can submit support inquiries" ON public.support_inquiries;
CREATE POLICY "Anyone can submit support inquiries" ON public.support_inquiries 
  FOR INSERT WITH CHECK (true);

-- Allow authenticated users to view tickets they created
DROP POLICY IF EXISTS "Users can view own support inquiries" ON public.support_inquiries;
CREATE POLICY "Users can view own support inquiries" ON public.support_inquiries 
  FOR SELECT USING (auth.uid() = user_id OR email = (auth.jwt() ->> 'email'));

-- Allow users to delete tickets related to them
DROP POLICY IF EXISTS "Users can delete own support inquiries" ON public.support_inquiries;
CREATE POLICY "Users can delete own support inquiries" ON public.support_inquiries 
  FOR DELETE USING (auth.uid() = user_id OR email = (auth.jwt() ->> 'email'));

-- 9. SITE ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.site_announcements (
  id TEXT PRIMARY KEY,
  message TEXT NOT NULL,
  highlight TEXT,
  cta_text TEXT,
  cta_href TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  variant TEXT DEFAULT 'gradient',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.site_announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view announcements" ON public.site_announcements;
CREATE POLICY "Anyone can view announcements" ON public.site_announcements
  FOR SELECT USING (true);

-- =================================================================
-- 10. ZERO-KNOWLEDGE CLIENT-SIDE VAULT TABLES
-- =================================================================

-- Envelope Storage (1 row per user)
CREATE TABLE IF NOT EXISTS public.user_vault_keys (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  pin_salt TEXT NOT NULL,           -- Base64 (16 bytes)
  daily_iv TEXT NOT NULL,           -- Base64 (12 bytes)
  wrapped_mk_daily TEXT NOT NULL,   -- Base64 (48 bytes: 32B MK + 16B Tag)
  backup_salt TEXT NOT NULL,         -- Base64 (16 bytes)
  backup_iv TEXT NOT NULL,           -- Base64 (12 bytes)
  wrapped_mk_backup TEXT NOT NULL,   -- Base64 (48 bytes: 32B MK + 16B Tag)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Unified Vault Items Table (Polymorphic Project-Scoped Secrets & Personas)
CREATE TABLE IF NOT EXISTS public.project_vault_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  item_type TEXT NOT NULL CHECK (item_type IN ('service', 'demo_persona')),
  title TEXT NOT NULL,
  tag TEXT,
  display_order INT DEFAULT 0,
  data_iv TEXT NOT NULL,            -- Base64 (12 bytes)
  encrypted_payload TEXT NOT NULL,  -- Base64 (Ciphertext + 16B Auth Tag)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_vault_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_vault_items ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.user_vault_keys TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.project_vault_items TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Users access own vault keys" ON public.user_vault_keys;
CREATE POLICY "Users access own vault keys"
  ON public.user_vault_keys FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users access own vault items" ON public.project_vault_items;
CREATE POLICY "Users access own vault items"
  ON public.project_vault_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_project_vault_items_project ON public.project_vault_items(project_id);
CREATE INDEX IF NOT EXISTS idx_project_vault_items_user ON public.project_vault_items(user_id);

-- ============================================================================
-- RAZORPAY SUBSCRIPTIONS & 7-DAY TRIAL ANTI-ABUSE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'hobbyist' CHECK (plan IN ('hobbyist', 'builder', 'professional')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  trial_starts_at TIMESTAMPTZ,
  trial_ends_at TIMESTAMPTZ,
  trial_used_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  razorpay_customer_id TEXT,
  razorpay_subscription_id TEXT UNIQUE,
  razorpay_plan_id TEXT,
  razorpay_last_payment_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.trial_claims (
  email_hash TEXT PRIMARY KEY,
  first_user_id UUID,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_claims ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.user_subscriptions FROM anon, authenticated;
GRANT SELECT ON TABLE public.user_subscriptions TO authenticated;
GRANT ALL ON TABLE public.user_subscriptions TO service_role;

REVOKE ALL ON TABLE public.trial_claims FROM anon, authenticated;
GRANT ALL ON TABLE public.trial_claims TO service_role;

DROP POLICY IF EXISTS "Users can view own subscription" ON public.user_subscriptions;
CREATE POLICY "Users can view own subscription"
  ON public.user_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_rzp_sub ON public.user_subscriptions(razorpay_subscription_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_rzp_cust ON public.user_subscriptions(razorpay_customer_id);


