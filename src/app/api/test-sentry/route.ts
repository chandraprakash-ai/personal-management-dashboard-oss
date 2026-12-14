import * as Sentry from '@sentry/nextjs';
import { NextResponse } from 'next/server';

// Next.js Dev/Turbopack does not automatically load sentry.server.config.ts in dev mode.
// We manually initialize it here for testing.
if (!Sentry.getClient() && process.env.NEXT_PUBLIC_SENTRY_DSN) {
  console.log('⚡ Manually initializing Sentry server-side for test route...');
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

export async function GET() {
  console.log('Sentry DSN configured:', process.env.NEXT_PUBLIC_SENTRY_DSN ? 'YES (Loaded)' : 'NO (Missing)');
  console.log('Triggering Sentry backend test error...');
  
  const error = new Error('Sentry Test Backend Error from ManageMe!');
  Sentry.captureException(error);
  
  // Flush Sentry event queue to ensure the error is sent before API completes
  await Sentry.flush(2000);

  return NextResponse.json({ 
    success: true, 
    message: 'Sentry test error triggered and flushed successfully.',
    dsn_status: process.env.NEXT_PUBLIC_SENTRY_DSN ? 'Loaded' : 'Missing'
  });
}
