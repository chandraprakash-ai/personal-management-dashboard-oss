import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      {
        source: "/blog",
        destination: "/playbook",
        permanent: true,
      },
      {
        source: "/blog/:slug",
        destination: "/playbook/:slug",
        permanent: true,
      },
      {
        source: "/changelog",
        destination: "/help/articles/changelog-2026",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
      {
        source: "/ingest/decide",
        destination: "https://eu.i.posthog.com/decide",
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  silent: true, // Suppresses source map uploading logs during bundling
  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers & third-party robots.txt warnings
  tunnelRoute: "/monitoring",
  disableLogger: true,
});
