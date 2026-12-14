-- Migration: Zero-Knowledge Client-Side Credential Vault
-- Target tables: public.user_vault_keys, public.project_vault_items

-- 1. Envelope Storage (1 row per user)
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

-- 2. Unified Vault Items Table (Polymorphic Project-Scoped Secrets & Personas)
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

-- Row-Level Security
ALTER TABLE public.user_vault_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_vault_items ENABLE ROW LEVEL SECURITY;

-- Permissions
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

