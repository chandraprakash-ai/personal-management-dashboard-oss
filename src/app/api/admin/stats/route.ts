import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/admin/auth';
import { AdminStats, SystemServiceStatus } from '@/features/admin/types';

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const startTime = Date.now();

    // 1. Fetch Users from Supabase Auth Admin
    const { data: usersData, error: usersErr } = await auth.supabaseAdmin.auth.admin.listUsers({
      perPage: 1000,
    });

    const authLatency = Date.now() - startTime;

    const users = usersData?.users || [];
    const totalUsers = users.length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let activeUsers30d = 0;
    let proUsersCount = 0;
    let freeUsersCount = 0;

    users.forEach(u => {
      const meta = u.user_metadata || {};
      const plan = meta.plan || meta.tier || 'free';
      if (plan === 'pro') {
        proUsersCount++;
      } else {
        freeUsersCount++;
      }

      if (u.last_sign_in_at && new Date(u.last_sign_in_at) >= thirtyDaysAgo) {
        activeUsers30d++;
      }
    });

    // 2. Query Jobs and Resumes and Support Inquiries
    let totalJobs = 0;
    let totalResumes = 0;
    let totalInquiries = 0;
    let needsSqlGrant = false;

    const inquiriesByStatus = {
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
    };

    let dbLatency = 0;
    let dbStatus: SystemServiceStatus = {
      name: 'Supabase PostgreSQL',
      status: 'operational',
      description: 'Database connected and responsive',
    };

    try {
      const dbStart = Date.now();
      const [jobsRes, resumesRes, inquiriesRes] = await Promise.allSettled([
        auth.supabaseAdmin.from('jobs').select('*', { count: 'exact', head: true }),
        auth.supabaseAdmin.from('resumes').select('*', { count: 'exact', head: true }),
        auth.supabaseAdmin.from('support_inquiries').select('status'),
      ]);

      dbLatency = Date.now() - dbStart;
      dbStatus.latencyMs = dbLatency;

      if (jobsRes.status === 'fulfilled' && !jobsRes.value.error) {
        totalJobs = jobsRes.value.count || 0;
      }
      if (resumesRes.status === 'fulfilled' && !resumesRes.value.error) {
        totalResumes = resumesRes.value.count || 0;
      }

      if (inquiriesRes.status === 'fulfilled') {
        if (inquiriesRes.value.error) {
          if (inquiriesRes.value.error.code === '42501') {
            needsSqlGrant = true;
            dbStatus = {
              name: 'Supabase PostgreSQL',
              status: 'warning',
              description: 'Tables need service_role permission grant',
              latencyMs: dbLatency,
            };
          }
        } else if (inquiriesRes.value.data) {
          const tickets = inquiriesRes.value.data;
          totalInquiries = tickets.length;
          tickets.forEach((t: any) => {
            const status = (t.status || 'Open').toLowerCase();
            if (status === 'open') inquiriesByStatus.open++;
            else if (status.includes('progress')) inquiriesByStatus.inProgress++;
            else if (status === 'resolved') inquiriesByStatus.resolved++;
            else if (status === 'closed') inquiriesByStatus.closed++;
          });
        }
      }
    } catch (dbEx: any) {
      dbStatus = {
        name: 'Supabase PostgreSQL',
        status: 'degraded',
        description: dbEx.message || 'Database error',
      };
    }

    // 3. Evaluate Cloudinary Status
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const cdnKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
    const cdnSecret = process.env.CLOUDINARY_API_SECRET;

    const storageStatus: SystemServiceStatus = (cloudName && cdnKey && cdnSecret && !cloudName.includes('placeholder'))
      ? { name: 'Cloudinary CDN', status: 'operational', description: `Connected (${cloudName})` }
      : { name: 'Cloudinary CDN', status: 'warning', description: 'Cloudinary API credentials missing' };

    // 4. Evaluate Resend Email Status
    const resendKey = process.env.RESEND_API_KEY;
    const emailStatus: SystemServiceStatus = (resendKey && resendKey.startsWith('re_') && resendKey !== 'your_resend_api_key_here')
      ? { name: 'Resend Email Service', status: 'operational', description: 'Email notifications active' }
      : { name: 'Resend Email Service', status: 'warning', description: 'API Key unconfigured or mock' };

    const authStatus: SystemServiceStatus = {
      name: 'Supabase Auth Admin',
      status: usersErr ? 'degraded' : 'operational',
      description: usersErr ? usersErr.message : `Active (${totalUsers} registered users)`,
      latencyMs: authLatency,
    };

    const stats: AdminStats = {
      totalUsers,
      activeUsers30d,
      proUsersCount,
      freeUsersCount,
      totalJobs,
      totalResumes,
      totalInquiries,
      inquiriesByStatus,
      needsSqlGrant,
      grantSqlHint: 'GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;',
      systemHealth: {
        database: dbStatus,
        auth: authStatus,
        storage: storageStatus,
        email: emailStatus,
      },
    };

    return NextResponse.json(stats);
  } catch (err: any) {
    console.error('[Admin Stats API] Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to aggregate statistics' }, { status: 500 });
  }
}
