import { MetadataRoute } from 'next';

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/login',
          '/privacy',
          '/terms',
          '/playbook',
          '/playbook/*',
          '/blog',
          '/help',
          '/help/*',
          '/changelog',
          '/playbook_hero.jpg',
          '/favicon.ico',
          '/favicon.svg',
          '/favicon-48x48.png',
          '/manageme-logo.png',
          '/apple-touch-icon.png',
          '/site.webmanifest',
          '/og-image.png',
          '/llms.txt',
          '/llms-full.txt',
          '/humans.txt',
        ],
        disallow: [
          '/app/',
          '/admin',
          '/api/',
        ],
      },
      {
        // Allow major AI crawlers to read llms.txt & llms-full.txt for AI-powered search ranking
        userAgent: ['GPTBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'Anthropic-AI'],
        allow: ['/llms.txt', '/llms-full.txt', '/humans.txt', '/'],
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
