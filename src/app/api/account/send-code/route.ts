import { NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { Resend } from 'resend';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let purpose: 'delete_account' | 'vault_reset' = 'delete_account';
    try {
      const body = await request.json();
      if (body?.purpose === 'vault_reset') {
        purpose = 'vault_reset';
      }
    } catch {
      // No JSON body provided; default to delete_account
    }

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const response = NextResponse.json({ success: true, message: 'Code sent successfully' });

    // Store the code in an HttpOnly cookie that expires in 15 minutes
    response.cookies.set({
      name: 'manageme_delete_code',
      value: code,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 15,
      path: '/api/account',
    });

    const resendApiKey = process.env.RESEND_API_KEY;
    const supportEmail = process.env.SUPPORT_EMAIL || 'support@managemehub.app';
    const fromEmail = process.env.RESEND_FROM_EMAIL || (supportEmail.includes('@') ? `ManageMe Security <${supportEmail}>` : 'ManageMe Security <onboarding@resend.dev>');

    if (resendApiKey && resendApiKey.startsWith('re_') && resendApiKey !== 'your_resend_api_key_here') {
      const resend = new Resend(resendApiKey);
      const isVaultReset = purpose === 'vault_reset';
      const emailResult = await resend.emails.send({
        from: fromEmail,
        to: user.email,
        subject: isVaultReset ? 'Zero-Knowledge Vault Reset Confirmation Code' : 'Delete Account Confirmation Code',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 0;">${isVaultReset ? 'Vault Reset Request' : 'Account Deletion Request'}</h2>
            <p style="color: #2d3748; line-height: 1.6;">${isVaultReset ? 'You have requested to permanently wipe your Zero-Knowledge Credential Vault and all encrypted items stored inside it. This action cannot be undone.' : 'You have requested to permanently delete your ManageMe account. This action cannot be undone.'}</p>
            <p style="color: #2d3748; line-height: 1.6;">Your confirmation code is:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #e53e3e; text-align: center; padding: 20px; background: #fff5f5; border-radius: 8px; margin: 20px 0;">
              ${code}
            </div>
            <p style="color: #718096; font-size: 14px;">This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
          </div>
        `,
      });

      if (emailResult.error) {
        console.error('Error sending delete code via Resend:', emailResult.error);
        return NextResponse.json({ error: 'Failed to send confirmation email. Please try again later.' }, { status: 500 });
      }
    } else {
      console.warn('Resend API key missing. Code generated but not sent via email. Code is:', code);
      // For local development without Resend, we can optionally return it or just pretend it sent
      // But we shouldn't return it in production.
    }

    return response;
  } catch (err: any) {
    console.error('Unhandled error sending delete code:', err);
    return NextResponse.json({ error: err.message || 'An unexpected error occurred.' }, { status: 500 });
  }
}
