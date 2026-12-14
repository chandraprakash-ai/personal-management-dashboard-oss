import { NextResponse } from 'next/server';
import { verifyAdminSession, getAdminSupabaseClient } from '@/lib/admin/auth';
import { SiteAnnouncementConfig } from '@/features/admin/types';

// In-memory fallback cache so announcements persist across server requests even if Supabase table is not yet migrated
let cachedAnnouncement: SiteAnnouncementConfig = {
  id: 'announcement-banner-v2',
  message: 'ManageMe v2.2 is live! Explore our streamlined navigation & themes.',
  highlight: 'NEW UPDATE',
  ctaText: 'View Updates',
  ctaHref: '/app/dashboard',
  isActive: true,
  variant: 'gradient',
};

export async function GET() {
  try {
    // Attempt to read from Supabase if table exists
    try {
      const supabase = getAdminSupabaseClient();
      const { data, error } = await supabase
        .from('site_announcements')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        return NextResponse.json({
          announcement: {
            id: data.id,
            message: data.message,
            highlight: data.highlight,
            ctaText: data.cta_text,
            ctaHref: data.cta_href,
            isActive: data.is_active,
            variant: data.variant,
            updatedAt: data.updated_at,
          },
        });
      }
    } catch {
      // Supabase table or connection failed, use cached announcement
    }

    return NextResponse.json({ announcement: cachedAnnouncement });
  } catch (err: any) {
    console.error('[Announcements GET] Error:', err);
    return NextResponse.json({ announcement: cachedAnnouncement });
  }
}

export async function POST(req: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { id, message, highlight, ctaText, ctaHref, isActive, variant } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Announcement message is required.' }, { status: 400 });
    }

    const newAnnouncement: SiteAnnouncementConfig = {
      id: id || `announcement-${Date.now()}`,
      message: message.trim(),
      highlight: highlight?.trim() || undefined,
      ctaText: ctaText?.trim() || undefined,
      ctaHref: ctaHref?.trim() || undefined,
      isActive: Boolean(isActive),
      variant: variant || 'gradient',
    };

    // Update in-memory fallback cache
    cachedAnnouncement = newAnnouncement;

    // Attempt to upsert to Supabase table
    try {
      const supabase = auth.supabaseAdmin || getAdminSupabaseClient();
      await supabase.from('site_announcements').upsert({
        id: newAnnouncement.id,
        message: newAnnouncement.message,
        highlight: newAnnouncement.highlight || null,
        cta_text: newAnnouncement.ctaText || null,
        cta_href: newAnnouncement.ctaHref || null,
        is_active: newAnnouncement.isActive,
        variant: newAnnouncement.variant,
        updated_at: new Date().toISOString(),
      });
    } catch (dbErr) {
      console.warn('[Announcements POST] Supabase table upsert skipped, cached in memory:', dbErr);
    }

    return NextResponse.json({ success: true, announcement: newAnnouncement });
  } catch (err: any) {
    console.error('[Announcements POST] Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to save announcement' }, { status: 500 });
  }
}
