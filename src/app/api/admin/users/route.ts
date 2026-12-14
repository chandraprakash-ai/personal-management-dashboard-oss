import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/admin/auth';
import { AdminUser, UserRole, PlanTier } from '@/features/admin/types';
import { PLAN_LIMITS } from '@/config/plans';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').toLowerCase().trim();
    const roleFilter = searchParams.get('role');
    const planFilter = searchParams.get('plan');
    const overLimitFilter = searchParams.get('overLimit');

    // 1. Fetch users using Supabase Auth Admin API
    const { data, error: listError } = await auth.supabaseAdmin.auth.admin.listUsers({
      perPage: 100,
    });

    if (listError) {
      console.error('[Admin Users API] Error listing users:', listError);
      return NextResponse.json({ error: listError.message }, { status: 500 });
    }

    const rawUsers = data?.users || [];

    // 2. Query resource counts across all tables for all users in parallel
    const [resumesRes, jobsRes, vaultRes, projectsRes] = await Promise.allSettled([
      auth.supabaseAdmin.from('resumes').select('user_id'),
      auth.supabaseAdmin.from('jobs').select('user_id'),
      auth.supabaseAdmin.from('vault_documents').select('user_id'),
      auth.supabaseAdmin.from('projects').select('user_id'),
    ]);

    const resumeCountMap: Record<string, number> = {};
    if (resumesRes.status === 'fulfilled' && resumesRes.value.data) {
      for (const r of resumesRes.value.data) {
        if (r.user_id) resumeCountMap[r.user_id] = (resumeCountMap[r.user_id] || 0) + 1;
      }
    }

    const jobCountMap: Record<string, number> = {};
    if (jobsRes.status === 'fulfilled' && jobsRes.value.data) {
      for (const j of jobsRes.value.data) {
        if (j.user_id) jobCountMap[j.user_id] = (jobCountMap[j.user_id] || 0) + 1;
      }
    }

    const vaultCountMap: Record<string, number> = {};
    if (vaultRes.status === 'fulfilled' && vaultRes.value.data) {
      for (const v of vaultRes.value.data) {
        if (v.user_id) vaultCountMap[v.user_id] = (vaultCountMap[v.user_id] || 0) + 1;
      }
    }

    const projectCountMap: Record<string, number> = {};
    if (projectsRes.status === 'fulfilled' && projectsRes.value.data) {
      for (const p of projectsRes.value.data) {
        if (p.user_id) projectCountMap[p.user_id] = (projectCountMap[p.user_id] || 0) + 1;
      }
    }

    const mappedUsers: AdminUser[] = rawUsers.map(u => {
      const meta = u.user_metadata || {};
      const appMeta = u.app_metadata || {};

      const role: UserRole = (appMeta.role === 'admin' || appMeta.is_admin === true) ? 'admin' : 'user';
      const plan: PlanTier = (meta.plan === 'pro' || meta.tier === 'pro') ? 'pro' : 'free';
      const isBeta: boolean = Boolean(meta.is_beta || appMeta.is_beta);

      const fullName = meta.full_name || meta.name || u.email?.split('@')[0] || 'User';
      const avatarUrl = meta.avatar_url || meta.picture || null;
      const provider = (appMeta.provider as string) || (u.app_metadata?.providers?.[0] as string) || 'email';

      const usage = {
        resumes: resumeCountMap[u.id] || 0,
        jobs: jobCountMap[u.id] || 0,
        vaultDocs: vaultCountMap[u.id] || 0,
        projects: projectCountMap[u.id] || 0,
      };

      const planConfig = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
      const limits = {
        maxResumes: planConfig.maxResumes,
        maxJobs: planConfig.maxJobs,
        maxVaultDocuments: planConfig.maxVaultDocuments,
        maxProjects: planConfig.maxProjects,
      };

      const isOverLimit = (
        usage.resumes > limits.maxResumes ||
        usage.jobs > limits.maxJobs ||
        usage.vaultDocs > limits.maxVaultDocuments ||
        usage.projects > limits.maxProjects
      );

      return {
        id: u.id,
        email: u.email || '',
        fullName,
        avatarUrl,
        role,
        plan,
        isBeta,
        createdAt: u.created_at,
        lastSignInAt: u.last_sign_in_at || null,
        provider,
        rawUserMetadata: meta,
        rawAppMetadata: appMeta,
        usage,
        limits,
        isOverLimit,
      };
    });

    // Apply filtering
    let filteredUsers = mappedUsers;

    if (search) {
      filteredUsers = filteredUsers.filter(u => 
        u.email.toLowerCase().includes(search) || 
        u.fullName.toLowerCase().includes(search)
      );
    }

    if (roleFilter && roleFilter !== 'all') {
      filteredUsers = filteredUsers.filter(u => u.role === roleFilter);
    }

    if (planFilter && planFilter !== 'all') {
      filteredUsers = filteredUsers.filter(u => u.plan === planFilter);
    }

    if (overLimitFilter === 'true') {
      filteredUsers = filteredUsers.filter(u => u.isOverLimit);
    } else if (overLimitFilter === 'false') {
      filteredUsers = filteredUsers.filter(u => !u.isOverLimit);
    }

    // Sort newest created first
    filteredUsers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({
      users: filteredUsers,
      totalCount: mappedUsers.length,
    });
  } catch (err: any) {
    console.error('[Admin Users API] Exception:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}

async function verifyAdminActionAuth(authUser: any, authConfirmation?: string): Promise<{ success: boolean; error?: string }> {
  if (!authConfirmation || typeof authConfirmation !== 'string' || !authConfirmation.trim()) {
    return { success: false, error: 'Administrator authentication required to authorize this action.' };
  }

  const isEmailProvider = authUser.app_metadata?.provider === 'email' || 
                          authUser.identities?.some((i: any) => i.provider === 'email');

  if (isEmailProvider && authUser.email) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      const { createClient: createSupabaseJsClient } = await import('@supabase/supabase-js');
      const verifyClient = createSupabaseJsClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false },
      });
      const { error: signInErr } = await verifyClient.auth.signInWithPassword({
        email: authUser.email,
        password: authConfirmation.trim(),
      });

      if (signInErr) {
        return { success: false, error: 'Incorrect administrator password.' };
      }
      return { success: true };
    }
  }

  // OAuth / SSO Provider (e.g. Google) or fallback confirmation phrase:
  const normalizedInput = authConfirmation.trim().toLowerCase();
  const adminEmail = (authUser.email || '').toLowerCase().trim();

  if (normalizedInput === adminEmail || normalizedInput === 'confirm') {
    return { success: true };
  }

  return {
    success: false,
    error: `Authentication failed. Please type "${authUser.email}" or "CONFIRM" to authorize.`,
  };
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { userId, role, plan, isBeta, authConfirmation } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
    }

    // Role changes require administrator authentication
    if (role !== undefined) {
      const authResult = await verifyAdminActionAuth(auth.user, authConfirmation);
      if (!authResult.success) {
        return NextResponse.json({ error: authResult.error }, { status: 403 });
      }
    }

    // Prepare metadata payload
    const updatePayload: Record<string, any> = {};

    if (role !== undefined) {
      updatePayload.app_metadata = {
        role: role === 'admin' ? 'admin' : 'user',
        is_admin: role === 'admin',
      };
    }

    const userMetaUpdates: Record<string, any> = {};
    if (plan !== undefined) {
      userMetaUpdates.plan = plan;
      userMetaUpdates.tier = plan;
    }
    if (isBeta !== undefined) {
      userMetaUpdates.is_beta = Boolean(isBeta);
    }

    if (Object.keys(userMetaUpdates).length > 0) {
      updatePayload.user_metadata = userMetaUpdates;
    }

    const { data: updated, error: updateErr } = await auth.supabaseAdmin.auth.admin.updateUserById(
      userId,
      updatePayload
    );

    if (updateErr) {
      console.error('[Admin Users API] Error updating user:', updateErr);
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      user: updated.user,
      message: 'User attributes updated successfully.',
    });
  } catch (err: any) {
    console.error('[Admin Users API] Update error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    let targetUserId = '';
    let authConfirmation = '';

    if (req.headers.get('content-type')?.includes('application/json')) {
      try {
        const body = await req.json();
        targetUserId = body.userId;
        authConfirmation = body.authConfirmation;
      } catch {}
    }

    if (!targetUserId) {
      const { searchParams } = new URL(req.url);
      targetUserId = searchParams.get('userId') || '';
      if (!authConfirmation) {
        authConfirmation = searchParams.get('authConfirmation') || req.headers.get('x-admin-auth') || '';
      }
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    if (auth.user?.id === targetUserId) {
      return NextResponse.json({ error: 'Cannot delete your own active administrator account.' }, { status: 400 });
    }

    // Permanently deleting an account requires administrator authentication
    const authResult = await verifyAdminActionAuth(auth.user, authConfirmation);
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 403 });
    }

    // Purge user data across application database tables
    try {
      await Promise.allSettled([
        auth.supabaseAdmin.from('jobs').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('resumes').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('vault_documents').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('projects').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('project_credentials').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('tasks').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('links').delete().eq('user_id', targetUserId),
        auth.supabaseAdmin.from('support_inquiries').delete().eq('user_id', targetUserId),
      ]);
    } catch (tableErr) {
      console.warn('[Admin Delete User] Non-fatal table purge error:', tableErr);
    }

    // Delete user from Supabase auth
    const { error: deleteErr } = await auth.supabaseAdmin.auth.admin.deleteUser(targetUserId);

    if (deleteErr) {
      console.error('[Admin Users API] Error deleting user:', deleteErr);
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'User account and associated records deleted permanently.',
    });
  } catch (err: any) {
    console.error('[Admin Users API] Delete error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete user' }, { status: 500 });
  }
}
