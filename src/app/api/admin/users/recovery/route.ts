import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/admin/auth';

export async function POST(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { email } = body;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid user email is required' }, { status: 400 });
    }

    // Generate password recovery link using Supabase Admin
    const { data, error } = await auth.supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email: email.trim(),
    });

    if (error) {
      console.error('[Admin Recovery API] Error generating recovery link:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const recoveryUrl = data?.properties?.action_link;

    return NextResponse.json({
      success: true,
      recoveryUrl,
      message: `Password recovery link generated successfully for ${email}.`,
    });
  } catch (err: any) {
    console.error('[Admin Recovery API] Exception:', err);
    return NextResponse.json({ error: err.message || 'Failed to generate recovery link' }, { status: 500 });
  }
}
