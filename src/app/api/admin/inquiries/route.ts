import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/admin/auth';
import { AdminInquiry, TicketStatus } from '@/features/admin/types';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');
    const search = (searchParams.get('search') || '').toLowerCase().trim();

    let query = auth.supabaseAdmin
      .from('support_inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;

    if (error) {
      // Check for PostgreSQL table permission error (code 42501)
      if (error.code === '42501' || error.message.includes('permission denied')) {
        return NextResponse.json({
          inquiries: [],
          needsSqlGrant: true,
          grantSqlHint: 'GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;',
          error: 'Supabase table permissions required for service_role.',
        });
      }

      console.error('[Admin Inquiries API] Fetch error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let inquiries: AdminInquiry[] = (data || []).map((row: any) => ({
      id: row.id,
      ticket_id: row.ticket_id,
      user_id: row.user_id,
      email: row.email,
      category: row.category || 'General',
      subject: row.subject || 'Support Request',
      message: row.message || '',
      status: (row.status as TicketStatus) || 'Open',
      created_at: row.created_at,
      updated_at: row.updated_at,
      ip_address: row.ip_address,
    }));

    if (search) {
      inquiries = inquiries.filter(inq =>
        inq.ticket_id.toLowerCase().includes(search) ||
        inq.email.toLowerCase().includes(search) ||
        inq.subject.toLowerCase().includes(search) ||
        inq.message.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      inquiries,
      totalCount: inquiries.length,
      needsSqlGrant: false,
    });
  } catch (err: any) {
    console.error('[Admin Inquiries API] Exception:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { ticketId, status } = body;

    if (!ticketId || !status) {
      return NextResponse.json({ error: 'ticketId and status are required' }, { status: 400 });
    }

    const validStatuses: TicketStatus[] = ['Open', 'In Progress', 'Resolved', 'Closed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, { status: 400 });
    }

    const { data, error } = await auth.supabaseAdmin
      .from('support_inquiries')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('ticket_id', ticketId)
      .select()
      .single();

    if (error) {
      console.error('[Admin Inquiries API] Update status error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      inquiry: data,
      message: `Ticket ${ticketId} status changed to ${status}`,
    });
  } catch (err: any) {
    console.error('[Admin Inquiries API] PATCH exception:', err);
    return NextResponse.json({ error: err.message || 'Failed to update ticket' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized || !auth.supabaseAdmin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const ticketId = searchParams.get('ticketId');

    if (!ticketId) {
      return NextResponse.json({ error: 'ticketId parameter is required.' }, { status: 400 });
    }

    const { error } = await auth.supabaseAdmin
      .from('support_inquiries')
      .delete()
      .eq('ticket_id', ticketId);

    if (error) {
      console.error('[Admin Inquiries API] Delete ticket error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Ticket ${ticketId} has been deleted.`,
    });
  } catch (err: any) {
    console.error('[Admin Inquiries API] DELETE exception:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete ticket' }, { status: 500 });
  }
}
