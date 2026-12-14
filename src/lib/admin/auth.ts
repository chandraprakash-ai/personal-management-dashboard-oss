import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';

const DEFAULT_ADMIN_EMAILS: string[] = [];

/**
 * Checks if a user has administrative access.
 * Strictly checks server-controlled Supabase app_metadata and configured admin emails.
 * Never trusts user_metadata (which is client-writable via supabase.auth.updateUser).
 */
export function isAdminUser(user: any): boolean {
  if (!user) return false;

  // 1. Check server-controlled app_metadata only
  const appRole = user.app_metadata?.role;
  const isAppAdminFlag = user.app_metadata?.is_admin === true;

  if (appRole === 'admin' || isAppAdminFlag) {
    return true;
  }

  // 2. Check email whitelist
  const userEmail = (user.email || '').toLowerCase().trim();
  if (!userEmail) return false;

  const envAdminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);

  const allowedEmails = [...DEFAULT_ADMIN_EMAILS, ...envAdminEmails];
  return allowedEmails.includes(userEmail);
}

/**
 * Creates a privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 */
export function getAdminSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes('placeholder')) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL is missing in environment variables.');
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Verifies if the incoming request comes from an authenticated admin user.
 */
export async function verifyAdminSession() {
  try {
    const serverSupabase = await createServerClient();
    const { data: { user }, error: authError } = await serverSupabase.auth.getUser();

    if (authError || !user) {
      return {
        authorized: false,
        status: 401,
        error: 'Unauthorized. Please sign in to access the Admin Console.',
        user: null,
        supabaseAdmin: null,
      };
    }

    if (!isAdminUser(user)) {
      return {
        authorized: false,
        status: 403,
        error: 'Forbidden. Administrator privileges required to access this resource.',
        user,
        supabaseAdmin: null,
      };
    }

    const supabaseAdmin = getAdminSupabaseClient();
    return {
      authorized: true,
      status: 200,
      error: null,
      user,
      supabaseAdmin,
    };
  } catch (err: any) {
    return {
      authorized: false,
      status: 500,
      error: err.message || 'Internal error verifying admin credentials.',
      user: null,
      supabaseAdmin: null,
    };
  }
}
