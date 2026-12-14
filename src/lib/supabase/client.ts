import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Validate if real Supabase environment variables are provided
  if (
    !supabaseUrl || 
    !supabaseAnonKey || 
    supabaseUrl.includes('placeholder') || 
    supabaseUrl.includes('your-supabase-url') ||
    supabaseAnonKey.includes('placeholder')
  ) {
    return null;
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
