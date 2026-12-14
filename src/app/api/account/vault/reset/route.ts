import { NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const REQUIRED_PHRASE = 'i am deleting vault permanently';

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized. You must be signed in to reset your vault.' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const userEmail = user.email || '';

    let body: { password?: string; code?: string; phrase?: string; useOtp?: boolean } = {};
    try {
      body = await request.json();
    } catch {
      // Empty body
    }

    const { password, code, phrase, useOtp } = body;

    if (!phrase || phrase.trim().toLowerCase() !== REQUIRED_PHRASE) {
      return NextResponse.json(
        { error: `Please type "${REQUIRED_PHRASE}" to confirm.` },
        { status: 400 }
      );
    }

    const isEmailProvider =
      user.app_metadata?.provider === 'email' ||
      !user.app_metadata?.provider ||
      user.identities?.some((i: { provider?: string }) => i.provider === 'email');

    if (isEmailProvider && userEmail && !useOtp) {
      if (!password || typeof password !== 'string' || !password.trim()) {
        return NextResponse.json(
          { error: 'Please enter your current account password to authorize vault wipe.' },
          { status: 400 }
        );
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseAnonKey) {
        const verifyClient = createSupabaseJsClient(supabaseUrl, supabaseAnonKey, {
          auth: { persistSession: false },
        });
        const { error: signInErr } = await verifyClient.auth.signInWithPassword({
          email: userEmail,
          password: password.trim(),
        });

        if (signInErr) {
          return NextResponse.json(
            { error: 'Incorrect password. Please verify your password and try again.' },
            { status: 400 }
          );
        }
      }
    } else {
      // OAuth / no-password / OTP fallback: verify the confirmation code
      const cookieStore = await cookies();
      const storedCode = cookieStore.get('manageme_delete_code')?.value;

      if (!storedCode) {
        return NextResponse.json(
          { error: 'Confirmation code expired or not requested. Please request a new code.' },
          { status: 400 }
        );
      }

      if (!code || code.trim() !== storedCode) {
        return NextResponse.json(
          { error: 'Incorrect confirmation code.' },
          { status: 400 }
        );
      }
    }

    // Delete all encrypted vault items and key envelopes for this user
    const { error: itemsErr } = await supabase
      .from('project_vault_items')
      .delete()
      .eq('user_id', userId);

    if (itemsErr) {
      return NextResponse.json(
        { error: `Failed to wipe vault items: ${itemsErr.message}` },
        { status: 500 }
      );
    }

    const { error: keysErr } = await supabase
      .from('user_vault_keys')
      .delete()
      .eq('user_id', userId);

    if (keysErr) {
      return NextResponse.json(
        { error: `Failed to wipe vault keys: ${keysErr.message}` },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set({
      name: 'manageme_delete_code',
      value: '',
      maxAge: 0,
      path: '/api/account',
    });
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    console.error('[Vault Reset API] Error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

