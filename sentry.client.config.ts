import * as Sentry from "@sentry/nextjs";

if (!process.env.NEXT_PUBLIC_SENTRY_DSN) {
  console.warn("⚠️ Sentry: DSN is missing. Client-side error tracking is disabled.");
} else {
  console.log("⚡ Sentry: Client-side error tracking initialized successfully.");
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    // Route telemetry via Next.js first-party tunnel to eliminate CORS errors and ad-blocker blocks
    tunnel: "/monitoring",

    // Adjust this value in production, or use tracesSampler for greater control
    tracesSampleRate: 1.0,

    // Setting this option to true will print useful information to the console regarding SDK integration.
    debug: false,

    replaysOnErrorSampleRate: 1.0,

    // This sets the sample rate to be 10%. You may want this to be 100% while
    // in development and sample in production
    replaysSessionSampleRate: 0.1,
  });
}
