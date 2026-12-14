import { ChangelogItem, AnnouncementBannerConfig } from '../types';

export const changelogData: ChangelogItem[] = [
  {
    id: 'v2-3-0-zero-knowledge-vault',
    version: 'v2.3.0',
    title: 'Zero-Knowledge Credential Vault & Workspace Redesign',
    date: '2026-12-11',
    displayDate: 'December 11, 2026',
    category: 'new',
    badges: ['Security', 'Projects', 'UI/UX'],
    summary: 'Store project services and QA test accounts with client-side Argon2id + AES-256-GCM encryption, alongside a cleaner App Shell and redesigned Project cards.',
    details: [
      'Shipped client-side Zero-Knowledge Credential Vault using Argon2id (64 MB) and WebCrypto AES-256-GCM.',
      'Added 12-word BIP-39 recovery phrase generation, O(1) PIN rotation, 5-minute inactivity auto-lock, and 30-second clipboard clearing.',
      'Moved vault management into Settings → Credential Vault with a verified Reset & Wipe Vault flow.',
      'Unified detail pages (/projects/[id], /jobs/[id], /resumes/[id]) inside the persistent App Shell and redesigned Project cards with corner favorite ribbons and hover status edges.'
    ],
    ctaLink: '/app/projects',
    ctaText: 'Explore Projects & Creds',
    isMajor: true,
  },
  {
    id: 'v2-2-0-landing-ui-polish',
    version: 'v2.2.0',
    title: 'Dynamic Landing Page & Aesthetic Polish',
    date: '2026-09-14',
    displayDate: 'September 14, 2026',
    category: 'improvement',
    badges: ['UI/UX', 'Landing'],
    summary: 'We completely revamped the landing page to feature a stunning new 2x2 grid layout and deeply integrated dynamic mockups that look exactly like the real app.',
    details: [
      'Refactored the "Built for your workflow" section into a clean 2x2 grid with minimalist inner dividers.',
      'Replaced static placeholder cards with dynamic, context-aware Job and Resume components.',
      'Updated the miniature mockup UIs to properly contrast against the glassmorphic background with true-to-life dummy data.',
      'Added realistic status badges (like the yellow Maintenance badge) for a more authentic preview experience.'
    ],
    ctaLink: '/',
    ctaText: 'View the new Landing Page',
    isMajor: true,
  },
  {
    id: 'v2-1-0-navigation-auth-flow',
    version: 'v2.1.0',
    title: 'Streamlined Navigation & Password Recovery',
    date: '2026-09-13',
    displayDate: 'September 13, 2026',
    category: 'new',
    badges: ['Auth', 'Navigation'],
    summary: 'We cleaned up the sidebar to focus purely on the core tracking experience and shipped a fully functional password recovery flow.',
    details: [
      'Removed deprecated and upcoming placeholder modules (Document Vault, QuickDrop, Link Manager) from the main navigation.',
      'Shipped a new Forgot Password page matching our signature glassmorphic design system.',
      'Wired the "Forgot Password?" link on the login screen directly to the new recovery flow.',
      'Added a beautiful success state simulation for password reset emails.'
    ],
    ctaLink: '/forgot-password',
    ctaText: 'Try Password Recovery',
    isMajor: false,
  },
  {
    id: 'v2-0-0-playbook-support-routing',
    version: 'v2.0.0',
    title: 'Playbook Navigation & Support Connectivity',
    date: '2026-09-10',
    displayDate: 'September 10, 2026',
    category: 'fix',
    badges: ['Routing', 'Support'],
    summary: 'Resolved several routing dead-ends across the Playbook and Help Center, ensuring a seamless navigational experience.',
    details: [
      'The ManageMe logo in the Playbook and individual post pages now correctly routes back to the application home.',
      'The "Contact Support" button in the Help center is now fully functional and directs to the contact form.',
      'Updated the support button styling to use our primary brand color for better visibility.',
      'Polished the Playbook theme to ensure aesthetic consistency with the rest of the application.'
    ],
    ctaLink: '/playbook',
    ctaText: 'Read the Playbook',
    isMajor: false,
  },
];

export const activeAnnouncementBanner: AnnouncementBannerConfig | null = null;
