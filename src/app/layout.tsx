import type { Metadata } from 'next';
import './globals.css';
import { JobsProvider } from '@/features/jobs/context/JobsContext';
import { ResumesProvider } from '@/features/resumes/context/ResumesContext';
import { ProjectsProvider } from '@/features/projects/context/ProjectsContext';
import { PlanProvider } from '@/features/plans/context/PlanContext';
import { ClientLayout } from './ClientLayout';
import { PostHogProvider } from './providers/PostHogProvider';

import { ThemeProvider } from '@/context/ThemeContext';
import { ProfileProvider } from '@/context/ProfileContext';
import { SettingsModalProvider } from '@/context/SettingsModalContext';
import { VaultProvider } from '@/features/vault/context/VaultContext';

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');


export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  alternates: {
    canonical: './',
  },
  title: {
    default: 'ManageMe — Job Application Tracker, Resume Manager & Personal Dashboard',
    template: '%s | ManageMe',
  },
  description:
    'ManageMe is a free all-in-one personal dashboard for job seekers, developers, students, and freelancers. Track job applications, link resumes to interviews, manage projects, and store documents — all in one secure workspace.',
  keywords: [
    'job application tracker',
    'resume manager',
    'personal dashboard',
    'job search organizer',
    'campus placement tracker',
    'freelance project manager',
    'document vault',
    'credential manager',
    'interview tracker',
    'SaaS productivity app',
  ],
  authors: [{ name: 'ManageMe Team' }],
  creator: 'ManageMe',
  publisher: 'ManageMe',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/manageme-logo.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'ManageMe • Personal Management Dashboard SaaS',
    description: 'Centralize and manage your job applications, versioned resumes, secure documents, and more.',
    type: 'website',
    locale: 'en_US',
    url: baseUrl,
    siteName: 'ManageMe',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ManageMe • Personal Management Dashboard SaaS',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ManageMe • Personal Management Dashboard SaaS',
    description: 'Centralize and manage your job applications, versioned resumes, secure documents, and more.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="describedby" href="/llms.txt" />
        <link rel="describedby" href="/llms-full.txt" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon-48x48.png" sizes="48x48" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="manifest" href="/site.webmanifest" />
        {/* Organization & WebSite structured data for Google Search Logo & Knowledge Graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': `${baseUrl}/#organization`,
                  name: 'ManageMe',
                  url: baseUrl,
                  logo: {
                    '@type': 'ImageObject',
                    url: `${baseUrl}/manageme-logo.png`,
                    width: 512,
                    height: 512,
                    caption: 'ManageMe Logo',
                  },
                  image: `${baseUrl}/manageme-logo.png`,
                  description: 'ManageMe is a free all-in-one personal dashboard for job seekers, developers, students, and freelancers.',
                },
                {
                  '@type': 'WebSite',
                  '@id': `${baseUrl}/#website`,
                  url: baseUrl,
                  name: 'ManageMe',
                  publisher: {
                    '@id': `${baseUrl}/#organization`,
                  },
                },
              ],
            }),
          }}
        />
        {/* Anti-flash theme script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('manageme_theme');if(t){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <PostHogProvider>
          <ThemeProvider>
            <ProfileProvider>
              <PlanProvider>
                <JobsProvider>
                  <ResumesProvider>
                    <ProjectsProvider>
                      <SettingsModalProvider>
                        <VaultProvider>
                          <ClientLayout>
                            {children}
                          </ClientLayout>
                        </VaultProvider>
                      </SettingsModalProvider>
                    </ProjectsProvider>
                  </ResumesProvider>
                </JobsProvider>
              </PlanProvider>
            </ProfileProvider>
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
