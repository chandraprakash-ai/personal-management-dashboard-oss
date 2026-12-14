import { NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { deleteFromCloudinary } from '@/lib/cloudinary/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized. You must be signed in to delete your account.' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const userEmail = user.email || '';

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      // Empty body
    }

    const { password, code } = body;

    // 0. Verify password (for email users) or code (for OAuth users)

    const isEmailProvider = user.app_metadata?.provider === 'email' || 
                            !user.app_metadata?.provider ||
                            user.identities?.some((i: any) => i.provider === 'email');

    if (isEmailProvider && userEmail) {
      if (!password || typeof password !== 'string' || !password.trim()) {
        return NextResponse.json(
          { error: 'Please enter your current account password to authorize deletion.' },
          { status: 400 }
        );
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseAnonKey) {
        const verifyClient = createSupabaseJsClient(supabaseUrl, supabaseAnonKey, {
          auth: { persistSession: false }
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
      // OAuth Provider: verify the confirmation code
      const cookieStore = await cookies();
      const storedCode = cookieStore.get('manageme_delete_code')?.value;

      if (!storedCode) {
        return NextResponse.json(
          { error: 'Confirmation code expired or not requested. Please request a new code.' },
          { status: 400 }
        );
      }

      if (!code || code !== storedCode) {
        return NextResponse.json(
          { error: 'Incorrect confirmation code.' },
          { status: 400 }
        );
      }
      
      
      // We will clear the code from the response at the end of the file.
    }

    // 1. Fetch & Purge Cloudinary storage assets (Resumes & Vault Documents)
    try {
      const [{ data: userResumes }, { data: userVaultDocs }] = await Promise.all([
        supabase.from('resumes').select('public_id').eq('user_id', userId),
        supabase.from('vault_documents').select('file_url').eq('user_id', userId),
      ]);

      const deletePromises: Promise<any>[] = [];

      if (userResumes && userResumes.length > 0) {
        for (const r of userResumes) {
          if (r.public_id) {
            deletePromises.push(deleteFromCloudinary(r.public_id, 'raw').catch(() => {}));
            deletePromises.push(deleteFromCloudinary(r.public_id, 'image').catch(() => {}));
          }
        }
      }

      if (userVaultDocs && userVaultDocs.length > 0) {
        for (const doc of userVaultDocs) {
          if (doc.file_url && doc.file_url.includes('cloudinary.com')) {
            const parts = doc.file_url.split('/');
            const fileName = parts.pop()?.split('.')[0];
            const folder = parts.slice(parts.indexOf('upload') + 1).join('/');
            const publicId = folder && fileName ? `${folder}/${fileName}` : fileName;
            if (publicId) {
              deletePromises.push(deleteFromCloudinary(publicId, 'raw').catch(() => {}));
            }
          }
        }
      }

      await Promise.allSettled(deletePromises);
    } catch (cdnErr) {
      console.warn('[Account Delete] Non-fatal CDN purge warning:', cdnErr);
    }

    // 2. Purge all user data in application database tables
    try {
      await Promise.allSettled([
        supabase.from('jobs').delete().eq('user_id', userId),
        supabase.from('resumes').delete().eq('user_id', userId),
        supabase.from('vault_documents').delete().eq('user_id', userId),
        supabase.from('projects').delete().eq('user_id', userId),
        supabase.from('project_credentials').delete().eq('user_id', userId),
        supabase.from('tasks').delete().eq('user_id', userId),
        supabase.from('links').delete().eq('user_id', userId),
        userEmail 
          ? supabase.from('support_inquiries').delete().or(`user_id.eq.${userId},email.eq.${userEmail}`)
          : supabase.from('support_inquiries').delete().eq('user_id', userId),
      ]);
    } catch (tableErr) {
      console.warn('[Account Delete] Non-fatal table purge warning:', tableErr);
    }

    // 3. Delete the user from Supabase Auth admin using Service Role Key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey && !supabaseUrl.includes('placeholder')) {
      try {
        const adminClient = createSupabaseJsClient(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false }
        });
        await adminClient.auth.admin.deleteUser(userId);
      } catch (adminErr) {
        console.error('[Account Delete] Error deleting user from Supabase Auth admin:', adminErr);
      }
    }

    // 4. Invalidate session & sign out
    try {
      await supabase.auth.signOut();
    } catch (signOutErr) {
      console.warn('[Account Delete] Non-fatal sign out error:', signOutErr);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Your account, Cloudinary files, and all associated personal data have been permanently deleted.'
    });
    
    // Clear the delete code cookie if it exists
    response.cookies.delete('manageme_delete_code');
    
    return response;
  } catch (err: any) {
    console.error('[Account Delete] Unhandled error:', err);
    return NextResponse.json(
      { error: err.message || 'An unexpected error occurred while deleting your account.' },
      { status: 500 }
    );
  }
}
