import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/ratelimit';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { Resend } from 'resend';

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting: 5 contact requests per IP per 10 minutes
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
    const rateCheck = checkRateLimit(`contact:${ip}`, { limit: 5, windowSeconds: 600 });
    
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before submitting another inquiry.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, category, subject, message, honeypot } = body;

    // 2. Anti-spam honeypot check (bots fill hidden honeypot fields)
    if (honeypot && honeypot.length > 0) {
      // Silently accept to fool bots without sending anything
      return NextResponse.json({ success: true, ticketId: 'REQ-HONEYPOT' });
    }

    // Sanitize and trim inputs to prevent HTML injection and cross-site scripting (XSS)
    const cleanEmail = email ? email.trim() : '';
    const cleanCategory = escapeHtml(category || 'General');
    const cleanSubject = escapeHtml(subject ? subject.trim() : 'Support Request');
    const cleanMessage = escapeHtml(message ? message.trim() : '');

    // 3. Validation
    if (!cleanEmail || !cleanMessage || cleanMessage.length < 5) {
      return NextResponse.json(
        { error: 'Please provide a valid email and a descriptive message (at least 5 characters).' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    // 4. Resolve authenticated user if session exists
    let userId: string | null = null;
    try {
      const serverSupabase = await createServerClient();
      const { data: { user } } = await serverSupabase.auth.getUser();
      if (user) {
        userId = user.id;
      }
    } catch {
      // Ignore if unauthenticated or cookie parse fails
    }

    // 5. Record to Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || supabaseUrl.includes('placeholder') || (!serviceRoleKey && !anonKey)) {
      console.error('[Contact API] Supabase URL or Key is not configured in environment variables.');
      return NextResponse.json(
        { error: 'Database is not configured. Please check your Supabase environment variables.' },
        { status: 500 }
      );
    }

    // Prefer service role key if available for administrative inserts; otherwise use anon key client
    const supabase = serviceRoleKey
      ? createSupabaseClient(supabaseUrl, serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        })
      : createSupabaseClient(supabaseUrl, anonKey!);

    const insertPayload: Record<string, any> = {
      ticket_id: ticketId,
      email: cleanEmail,
      category: cleanCategory,
      subject: cleanSubject,
      message: cleanMessage,
      created_at: timestamp,
      ip_address: ip,
    };

    if (userId) {
      insertPayload.user_id = userId;
    }

    const { error: dbErr } = await supabase
      .from('support_inquiries')
      .insert([insertPayload]);

    if (dbErr) {
      console.error('[Contact API] Could not insert to support_inquiries table:', dbErr);
      return NextResponse.json(
        { 
          error: `Database insertion failed: ${dbErr.message}. Ensure the support_inquiries table is created in Supabase.`,
          ticketId 
        },
        { status: 500 }
      );
    }

    // 6. Log securely without exposing full email to crawlers
    console.info(`[Contact Inquiry Received] ID: ${ticketId}, Category: ${cleanCategory}, Email: ${cleanEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3')}`);

    // 7. Send Emails via Resend (Option D)
    const resendApiKey = process.env.RESEND_API_KEY;
    const supportEmail = process.env.SUPPORT_EMAIL || 'support@managemehub.app';
    const fromEmail = process.env.RESEND_FROM_EMAIL || (supportEmail.includes('@') ? `ManageMe Support <${supportEmail}>` : 'ManageMe Support <onboarding@resend.dev>');

    if (resendApiKey && resendApiKey.startsWith('re_') && resendApiKey !== 'your_resend_api_key_here') {
      try {
        const resend = new Resend(resendApiKey);

        // 7a. Send notification email to Admin (Support Inbox)
        const adminResult = await resend.emails.send({
          from: fromEmail,
          to: supportEmail,
          subject: `[New Support Ticket] ${cleanSubject} - ${ticketId}`,
          replyTo: cleanEmail,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 0;">New Support Inquiry Received</h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #4a5568; width: 120px;">Ticket ID:</td>
                  <td style="padding: 8px 0; color: #1a202c;">${ticketId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #4a5568;">User Email:</td>
                  <td style="padding: 8px 0; color: #1a202c;"><a href="mailto:${cleanEmail}">${cleanEmail}</a></td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #4a5568;">Category:</td>
                  <td style="padding: 8px 0; color: #1a202c;">${cleanCategory}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #4a5568;">Subject:</td>
                  <td style="padding: 8px 0; color: #1a202c;">${cleanSubject}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #4a5568;">Created At:</td>
                  <td style="padding: 8px 0; color: #1a202c;">${timestamp}</td>
                </tr>
              </table>
              <div style="margin-top: 20px; padding: 15px; background-color: #f7fafc; border-radius: 6px; border-left: 4px solid #3182ce;">
                <p style="margin: 0; font-weight: bold; color: #4a5568; margin-bottom: 5px;">Message:</p>
                <p style="margin: 0; white-space: pre-wrap; color: #2d3748; line-height: 1.6;">${cleanMessage}</p>
              </div>
              <p style="margin-top: 25px; font-size: 12px; color: #718096; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; margin-bottom: 0;">
                This inquiry has been logged in Supabase. You can reply directly to this email to contact the user.
              </p>
            </div>
          `
        });

        if (adminResult.error) {
          console.error('❌ [Contact API] Resend error sending admin notification:', adminResult.error);
        } else {
          console.info('✅ [Contact API] Admin notification sent successfully:', adminResult.data?.id);
        }

        // 7b. Send confirmation email to Customer
        const customerResult = await resend.emails.send({
          from: fromEmail,
          to: cleanEmail,
          subject: `We've received your request - ${ticketId}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 0;">Request Received</h2>
              <p style="color: #2d3748; line-height: 1.6; margin-top: 15px;">
                Hi there,
              </p>
              <p style="color: #2d3748; line-height: 1.6;">
                Thank you for contacting ManageMe Support. We have logged your request under ticket ID <strong>${ticketId}</strong>.
              </p>
              <p style="color: #2d3748; line-height: 1.6;">
                Our team is currently reviewing your inquiry and will get back to you as soon as possible.
              </p>
              <div style="margin: 20px 0; padding: 15px; background-color: #f8fafc; border-radius: 6px; font-size: 14px; color: #475569; border: 1px solid #e2e8f0;">
                <strong style="color: #334155;">Inquiry Summary:</strong><br/>
                <span style="display:inline-block; margin-top: 5px;"><strong>Subject:</strong> ${cleanSubject}</span><br/>
                <span><strong>Category:</strong> ${cleanCategory}</span>
              </div>
              <p style="color: #2d3748; line-height: 1.6;">
                If you have any additional details to add, you can reply directly to this email.
              </p>
              <p style="margin-top: 25px; color: #475569; font-weight: bold; margin-bottom: 0;">
                Best regards,<br/>
                The ManageMe Team
              </p>
            </div>
          `
        });

        if (customerResult.error) {
          console.error('❌ [Contact API] Resend error sending customer confirmation:', customerResult.error);
        } else {
          console.info('✅ [Contact API] Customer confirmation sent successfully:', customerResult.data?.id);
        }
      } catch (emailErr) {
        console.error('❌ [Contact API] Exception during Resend dispatch:', emailErr);
      }
    } else {
      console.warn('⚠️ [Contact API] RESEND_API_KEY is missing or still set to the placeholder in .env.local. Email dispatch skipped.');
    }

    return NextResponse.json({
      success: true,
      ticketId,
      message: 'Your inquiry has been received. Our team will review your request.'
    });
  } catch (error: any) {
    console.error('Contact API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process inquiry. Please try again shortly.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in to view your support inquiries.' },
        { status: 401 }
      );
    }

    const { data, error: queryErr } = await supabase
      .from('support_inquiries')
      .select('*')
      .or(`user_id.eq.${user.id},email.eq.${user.email}`)
      .order('created_at', { ascending: false });

    if (queryErr) {
      console.warn('[Contact API] Failed to fetch support inquiries:', queryErr);
      return NextResponse.json({ inquiries: [] });
    }

    return NextResponse.json({ inquiries: data || [] });
  } catch (err: any) {
    console.error('[Contact API] GET inquiries error:', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch inquiries' }, { status: 500 });
  }
}

// Utility function to sanitize HTML inputs and prevent script injection/XSS
function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
