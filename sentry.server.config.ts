import * as Sentry from "@sentry/nextjs";

if (!process.env.NEXT_PUBLIC_SENTRY_DSN) {
  console.warn("⚠️ Sentry: DSN is missing. Server-side error tracking is disabled.");
} else {
  console.log("⚡ Sentry: Server-side error tracking initialized successfully.");
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

    // Adjust this value in production, or use tracesSampler for greater control
    tracesSampleRate: 1.0,

    // Setting this option to true will print useful information to the console regarding SDK integration.
    debug: false,
  });
}
