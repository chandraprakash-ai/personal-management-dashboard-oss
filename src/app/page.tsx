'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { Footer } from '@/components/layout/Footer';
import { useTheme } from '@/context/ThemeContext';
import { 
  Star, 
  Briefcase, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  Code2, 
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  CalendarDays,
  LayoutDashboard,
  Check,
  Users,
  Search,
  GraduationCap,
  ChevronDown,
  LifeBuoy,
  Building2,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { JobCard } from '@/features/jobs/components/JobCard';
import { ResumeCard } from '@/features/resumes/components/ResumeCard';
import styles from './Landing.module.css';

const FAQ_ITEMS = [
  {
    q: 'What is ManageMe?',
    a: 'ManageMe is a personal management dashboard that helps job seekers, developers, students, and freelancers organize their job applications, resumes, projects, and productivity all in one place — without switching between a dozen apps.'
  },
  {
    q: 'Is ManageMe free to use?',
    a: 'Yes! ManageMe has a free tier that lets you manage up to 50 job applications and link 3 resumes. You can upgrade to Pro for unlimited storage, resumes, and advanced tracking features.'
  },
  {
    q: 'How does the resume-to-job linking work?',
    a: 'When you add a job application, you can attach any of your uploaded resumes directly to it. This way you always remember which version of your resume you sent to which company — crucial when you are applying to dozens of roles.'
  },
  {
    q: 'Is my data private and secure?',
    a: 'Absolutely. Every resume and file you upload is stored as an authenticated private asset on Cloudinary — it is never publicly accessible. Your job and resume data is stored in a Row Level Security (RLS) protected Supabase database where only your account can read it.'
  },
  {
    q: 'Can I use ManageMe for campus placements?',
    a: 'Yes! ManageMe has a dedicated On-Campus vs Off-Campus tagging system specifically built for students navigating university placement drives alongside independent job applications.'
  },
  {
    q: 'What kind of files can I store in the Vault?',
    a: 'You can store PDFs, offer letters, certificates, ID documents, contracts, and any other important personal files securely in your encrypted Vault — accessible from any device.'
  },
  {
    q: 'Do I need to install anything?',
    a: 'No installation needed. ManageMe is a fully web-based SaaS application. Just sign in with your email or Google account and start tracking immediately from any browser.'
  },
  {
    q: 'How is ManageMe different from a spreadsheet?',
    a: 'Unlike spreadsheets, ManageMe gives you visual dashboards, direct file uploads, resume-job linking, interview stage timelines, progress analytics, and cross-device sync — all with a clean interface designed specifically for your career growth workflow.'
  }
];

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(true);
  const { theme } = useTheme();
  const landingTheme = theme.includes('dark') ? 'obsidian-dark' : 'default';
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const lastScrollY = lastScrollYRef.current;
      
      // Hide on scroll down, show on scroll up
      // Adding a 5px buffer to avoid jitter on small scroll shakes
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY - 5) {
        setIsVisible(true);
      }
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={styles.pageWrapper} data-theme={landingTheme}>
      {/* Decorative Blobs */}
      <div className={styles.blob1} />
      <div className={styles.blob3} />

      {/* WebApplication JSON-LD for Google rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'ManageMe',
            url: 'https://managemehub.app',
            image: 'https://managemehub.app/manageme-logo.png',
            screenshot: 'https://managemehub.app/og-image.png',
            applicationCategory: 'ProductivityApplication',
            operatingSystem: 'Web',
            offers: [
              { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Basic' },
              { '@type': 'Offer', price: '9', priceCurrency: 'USD', name: 'Pro', billingPeriod: 'P1M' }
            ],
            description: 'ManageMe is a free all-in-one personal dashboard for job seekers, developers, students, and freelancers. Track job applications, link resumes to interviews, manage projects, and store documents securely.',
            featureList: [
              'Job Application Tracker',
              'Resume Manager with resume-to-job linking',
              'Secure Document Vault',
              'Project Portfolio Manager',
              'Task & Productivity Tracker',
              'Campus Placement tagging (On-Campus / Off-Campus)'
            ]
          })
        }}
      />

      {/* Navigation */}
      <nav className={`${styles.topNav} ${!isVisible ? styles.navHidden : ''}`}>
        <div className={styles.brand}>
          <Logo />
        </div>
        <div className={styles.navLinks}>
          <Link href="#features">Features</Link>
          <Link href="#use-cases">Use Cases</Link>
          <Link href="#faq">FAQ</Link>
        </div>
        <div className={styles.navActions}>
          <Link href="/login" className={styles.loginLink}>
            Log In
          </Link>
          <Link href="/app/dashboard" className={styles.getStartedBtn}>
            <span>Get started</span>
            <span className={styles.btnSuffix}> for free</span>
          </Link>
        </div>
      </nav>

      <div className={styles.heroContainer}>
        {/* Hero Content */}


        <h1 className={styles.heroTitle}>
          ManageMe: Your Personal Management Dashboard
        </h1>
        
        <p className={styles.heroSubtitle}>
          ManageMe is a productivity application that centralizes your job search with a connected resume manager, tracks your personal progress, and organizes your projects all in one secure workspace. Sign in to securely store and sync your data across devices.
        </p>

        <Link href="/app/dashboard" className={styles.ctaBtn}>
          Start your journey <ArrowRight size={20} />
        </Link>

        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center' }}>
          <a href="https://www.producthunt.com/products/manageme?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-manageme" target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1224198&theme=light&t=1786985565705" alt="ManageMe - Track, manage and stay productive | Product Hunt" style={{ width: '250px', height: '54px' }} width="250" height="54" />
          </a>
        </div>

        {/* Features Grid */}
        <div className={styles.featuresGrid}>
          {/* Column 1: Progress Tracking */}
          <div className={styles.column}>
            {/* Feature: Tracking Progress */}
            <div className={styles.featureCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardIcon}>
                  <TrendingUp size={24} />
                </div>
                Progress Tracking
              </div>
              <p className={styles.cardDesc}>
                Monitor your daily tasks and overall goals. Visualize your growth and keep your productivity high.
              </p>
              
              <div className={styles.visualMockup}>
                <div className={styles.mockupRow} style={{ marginBottom: '8px' }}>
                  <CalendarDays size={16} color="var(--text-secondary)" />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>This Week</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <CheckSquare size={14} color="#10b981" />
                  <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>Revise React Hooks</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <div style={{ width: 14, height: 14, borderRadius: 4, border: '1px solid var(--border-subtle)' }} />
                  <span style={{ color: 'var(--text-primary)' }}>System Design Prep</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <div style={{ width: 14, height: 14, borderRadius: 4, border: '1px solid var(--border-subtle)' }} />
                  <span style={{ color: 'var(--text-primary)' }}>Update Google Resume</span>
                </div>
              </div>
            </div>

            {/* Metric Card */}
            <div className={styles.metricCard}>
              <div className={styles.metricHeader}>
                <CheckSquare size={16} /> Task Insights
              </div>
              <div className={styles.metricBigStat}>
                <span className={styles.metricValue}>42</span>
                <span className={styles.metricLabel}>Tasks Completed</span>
              </div>
              <div className={styles.metricStatsGrid}>
                <div className={styles.statBox}>
                  <TrendingUp size={14} />
                  <span>15% completion rate</span>
                </div>
                <div className={`${styles.statBox} ${styles.statBoxDanger}`}>
                  <TrendingDown size={14} />
                  <span>20% procrastination</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Jobs and Resumes (Center - shifted up) */}
          <div className={`${styles.column} ${styles.centerColumn}`}>
            {/* Feature: Jobs and Resumes */}
            <div className={styles.featureCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardIcon}>
                  <Briefcase size={24} />
                </div>
                  Jobs & Resumes
              </div>
              <p className={styles.cardDesc}>
                Seamlessly link specific resumes to job applications. Track interviews, offers, and campus placements.
              </p>
              
              <div className={styles.visualMockup}>
                <div className={styles.mockupRow}>
                  <span className={styles.cardTitle}>Google - Frontend</span>
                  <span className={styles.mockupBadge}>Interviewing</span>
                </div>
                <div className={styles.mockupRow} style={{ color: 'var(--text-secondary)', justifyContent: 'flex-start', gap: '8px' }}>
                  <FileText size={14} /> <span>Resume_v3.pdf</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Passed technical screen</span>
                </div>
              </div>
            </div>

            {/* Metric Card */}
            <div className={styles.metricCard}>
              <div className={styles.metricHeader}>
                <Briefcase size={16} /> Application Status
              </div>
              <div className={styles.metricBigStat}>
                <span className={styles.metricValue}>124</span>
                <span className={styles.metricLabel}>Total Applied</span>
              </div>
              <div className={styles.metricProgressBar}>
                <div className={styles.progressFill} style={{ width: '65%' }}></div>
              </div>
              <div className={styles.metricLabel} style={{ marginTop: '4px', fontSize: '0.8rem' }}>
                Using 3 tailored resumes
              </div>
            </div>
          </div>

          {/* Column 3: Projects Manager */}
          <div className={styles.column}>
            {/* Feature: Projects Manager */}
            <div className={styles.featureCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardIcon}>
                  <Code2 size={24} />
                </div>
                Projects &amp; Zero-Trust Vault
              </div>
              <p className={styles.cardDesc}>
                Organize your portfolio, services, and QA test accounts encrypted client-side with zero server knowledge.
              </p>
              
              <div className={styles.visualMockup}>
                <div className={styles.mockupRow}>
                  <span className={styles.cardTitle} style={{ margin: 0 }}>Skin-Assist App</span>
                  <span className={styles.mockupBadge} style={{ background: '#fef9c3', color: '#ca8a04', borderColor: '#fef08a', fontSize: '0.7rem' }}>Maintenance</span>
                </div>
                <div className={styles.techStackTags}>
                  <span className={styles.techTag}>React</span>
                  <span className={styles.techTag}>Next.js</span>
                  <span className={styles.techTag}>Tailwind</span>
                </div>
                <div className={styles.mockupRow} style={{ marginTop: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Demo Account:</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>test@demo.com</span>
                </div>
              </div>
            </div>

            {/* Metric Card */}
            <div className={styles.metricCard}>
              <div className={styles.metricHeader}>
                <Code2 size={16} /> Portfolio Health
              </div>
              <div className={styles.metricBigStat}>
                <span className={styles.metricValue}>6</span>
                <span className={styles.metricLabel}>Total Projects</span>
              </div>
              <div className={styles.statusList}>
                <div className={styles.statusItem}>
                  <span className={styles.statusDot} style={{ background: '#10b981' }}></span>
                  <span className={styles.statusText}>3 Live</span>
                </div>
                <div className={styles.statusItem}>
                  <span className={styles.statusDot} style={{ background: '#3b82f6' }}></span>
                  <span className={styles.statusText}>2 Upcoming</span>
                </div>
                <div className={styles.statusItem}>
                  <span className={styles.statusDot} style={{ background: '#f59e0b' }}></span>
                  <span className={styles.statusText}>1 Needs Maintenance</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Feature Deep Dives */}
      <section id="features" className={styles.section}>
        <div className={styles.deepDiveRow}>
          <div className={styles.deepDiveText}>
            <h2 className={styles.deepDiveTitle}>Smarter Job Searching</h2>
            <p className={styles.deepDiveDesc}>
              Stop losing track of which resume you used for which job. ManageMe connects your specific tailored resumes directly to your applications.
            </p>
            <ul className={styles.deepDiveList}>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Timeline tracking from Applied to Offered
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> One-click On-Campus vs Off-Campus tagging
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Salary & Interview notes at your fingertips
              </li>
            </ul>
          </div>
          <div className={styles.deepDiveVisual}>
            <div style={{ pointerEvents: 'none', width: '100%', maxWidth: '480px', minHeight: '260px', display: 'flex', flexDirection: 'column' }}>
              <JobCard
                id="dummy-job"
                company="Acme Corp"
                role="Senior Frontend Engineer"
                status="Interviewing"
                notes="They asked a lot about React Server Components."
                location="San Francisco, CA"
                salary="$160k - $180k"
                resumeUsed="Frontend_v4.pdf"
                dateApplied="Sep 10, 2026"
                isPriority={true}
                activityText="Next interview: System Design on Friday"
                icon={<Building2 size={24} color="var(--bg-body)" />}
                iconColor="blue"
                onEdit={() => {}}
                onDelete={() => {}}
              />
            </div>
          </div>
        </div>

        <div className={`${styles.deepDiveRow} ${styles.reverse}`}>
          <div className={styles.deepDiveText}>
            <h2 className={styles.deepDiveTitle}>Unified Project Portfolio</h2>
            <p className={styles.deepDiveDesc}>
              Keep all your project credentials, tech stacks, and demo accounts securely organized. Never forget a test password again when showing off your work.
            </p>
            <ul className={styles.deepDiveList}>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Store live and repo links
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Track project maintenance status
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Document complex tech stacks easily
              </li>
            </ul>
          </div>
          <div className={styles.deepDiveVisual}>
            <div style={{ pointerEvents: 'none', width: '100%', maxWidth: '480px', minHeight: '260px', display: 'flex', flexDirection: 'column' }}>
              <ResumeCard
                resume={{
                  id: 'dummy-res',
                  title: 'Senior Frontend - Dark Mode',
                  pdfName: 'Frontend_v4.pdf',
                  tags: ['React', 'Next.js', 'Frontend'],
                  dateAdded: 'Sep 01, 2026',
                  fileSize: '1.2 MB',
                  version: 'v4',
                  usageCount: 12,
                  linkedJobIds: ['dummy-job-1', 'dummy-job-2'],
                  isFavorite: true
                }}
                onEdit={() => {}}
                onDelete={() => {}}
                onViewUsage={() => {}}
              />
            </div>
          </div>
        </div>
        <div className={styles.deepDiveRow} id="security">
          <div className={styles.deepDiveText}>
            <h2 className={styles.deepDiveTitle}>Zero-Trust Credential Vault</h2>
            <p className={styles.deepDiveDesc}>
              Your project API keys, service logins, and QA test accounts are encrypted in your browser before touching any server.
            </p>
            <ul className={styles.deepDiveList}>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> Client-side Argon2id + AES-256-GCM encryption
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> 12-word BIP-39 recovery &amp; instant PIN rotation
              </li>
              <li className={styles.deepDiveListItem}>
                <CheckCircle2 size={20} className={styles.deepDiveIcon} /> 5-minute auto-lock &amp; 30s clipboard clear
              </li>
            </ul>
          </div>
          <div className={styles.deepDiveVisual}>
            <div style={{ width: '100%', maxWidth: '480px', background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-subtle, #e2e8f0)', borderRadius: '16px', padding: '20px', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  <ShieldCheck size={18} color="#10b981" />
                  <span>Test Accounts &amp; Personas</span>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(16, 185, 129, 0.1)', color: '#059669' }}>
                  <Lock size={12} /> Vault Unlocked · 4:52
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle, #e2e8f0)', background: 'var(--bg-input, #f8fafc)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--text-primary)' }}>Admin User</span>
                  <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>AES-256-GCM</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                  admin@acme.internal
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  <span>••••••••••••</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--brand-color)', fontWeight: 600 }}>Copy · 30s wipe</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Zero server knowledge • RAM only</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who is This For? */}
      <section id="who-is-this-for" className={styles.section}>
        <h2 className={styles.sectionTitle}>Who is ManageMe built for?</h2>
        <p className={styles.sectionSubtitle}>Whether you are just starting out or pivoting careers, ManageMe grows with you.</p>
        <div className={styles.targetGrid}>
          {[
            {
              emoji: '🔍',
              title: 'Active Job Seekers',
              desc: 'Applying to 10+ companies a week? Stop using a messy spreadsheet. Get a visual pipeline from Applied → Interviewing → Offered with salary notes in one place.'
            },
            {
              emoji: '👨‍💻',
              title: 'Developers',
              desc: 'Built side projects but forget demo credentials or tech stacks? ManageMe is your personal project CMS — store live links, repo URLs, and demo accounts securely.'
            },
            {
              emoji: '🎓',
              title: 'Final-Year Students',
              desc: 'Juggling campus placements and off-campus applications? Tag applications as On-Campus or Off-Campus, track interview rounds, and know exactly which resume you sent where.'
            },
            {
              emoji: '💼',
              title: 'Freelancers',
              desc: 'Managing multiple clients means juggling multiple projects and credentials. ManageMe keeps everything organized and accessible from anywhere.'
            }
          ].map((p, i) => (
            <div key={i} className={styles.targetItem}>
              <div className={styles.targetIcon}>{p.emoji}</div>
              <h3 className={styles.targetTitle}>{p.title}</h3>
              <p className={styles.targetDesc}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Strip */}
      <section style={{
        padding: '48px 24px',
        textAlign: 'center',
        borderTop: '1px solid rgba(63,54,143,0.1)',
        borderBottom: '1px solid rgba(63,54,143,0.1)',
        background: 'rgba(63,54,143,0.03)',
        position: 'relative', zIndex: 1
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', flexWrap: 'wrap', maxWidth: '900px', margin: '0 auto' }}>
          {[
            { stat: '100%', label: 'Free to start' },
            { stat: '$0', label: 'No credit card needed' },
            { stat: '< 1 min', label: 'Time to set up' },
            { stat: '🔒', label: 'Privacy-first by design' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '8px 24px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3f368f', lineHeight: 1 }}>{s.stat}</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '8px', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className={styles.section}>
        {/* JSON-LD structured data for Google rich results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: FAQ_ITEMS.map(item => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a
                }
              }))
            })
          }}
        />
        <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        <p className={styles.sectionSubtitle}>Everything you need to know before getting started.</p>
        <div style={{ maxWidth: '760px', margin: '48px auto 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {FAQ_ITEMS.map((item, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                overflow: 'hidden',
                transition: 'border-color 0.2s'
              }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '18px 24px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  gap: '16px'
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {item.q}
                </span>
                <ChevronDown
                  size={20}
                  color="var(--text-secondary)"
                  style={{
                    flexShrink: 0,
                    transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease'
                  }}
                />
              </button>
              {openFaq === i && (
                <div style={{ padding: '0 24px 20px', color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem', textAlign: 'left' }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA & Footer */}
      <section className={styles.section} style={{ paddingBottom: '60px' }}>
        <h2 className={styles.sectionTitle}>Ready to get organized?</h2>
        <Link href="/app/dashboard" className={styles.ctaBtn} style={{ marginTop: '24px' }}>
          Start your journey <ArrowRight size={20} />
        </Link>
      </section>

      <Footer />
    </div>
  );
}
