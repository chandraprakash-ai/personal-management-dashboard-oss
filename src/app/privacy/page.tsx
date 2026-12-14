'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Shield, 
  LayoutDashboard, 
  FileText, 
  Database, 
  Settings, 
  Globe, 
  Layers, 
  UserCheck, 
  Mail, 
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { ContactModal } from '@/components/common/ContactModal';
import { Logo } from '@/components/common/Logo';
import styles from '../legal.module.css';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'introduction', label: 'Introduction', icon: FileText },
  { id: 'data-collection', label: 'Data Collection', icon: Database },
  { id: 'use-of-data', label: 'Use of Data', icon: Settings },
  { id: 'cookies', label: 'Cookies & Tracking', icon: Globe },
  { id: 'third-party', label: 'Third-party Services', icon: Layers },
  { id: 'your-rights', label: 'Your Rights', icon: UserCheck },
  { id: 'contact-us', label: 'Contact Us', icon: Mail },
];

export default function PrivacyPage() {
  const [activeSection, setActiveSection] = useState<string>('introduction');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const lastUpdated = 'August 15, 2026';

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 160;
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {/* Top Navbar */}
      <nav className={styles.navbar}>
        <Link href="/" className={styles.navBrand}>
          <Logo />
        </Link>
        <div className={styles.navLinks}>
          <Link href="/terms" className={styles.navLink}>
            Terms of Service
          </Link>
          <Link href="/app/dashboard" className={styles.navCtaBtn}>
            Go to Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Banner Section */}
      <header className={styles.heroSection}>
        <div className={styles.heroIconWrapper}>
          <Shield size={28} />
        </div>
        <h1 className={styles.heroTitle}>Privacy Policy</h1>
        <p className={styles.heroSubtitle}>
          We&apos;re committed to protecting your privacy and ensuring transparency about how we
          collect, use, and safeguard your personal information on our personal management platform.
        </p>
        <p className={styles.heroLastUpdated}>Last updated: {lastUpdated}</p>
      </header>

      {/* Main Two-Column Layout */}
      <div className={styles.mainContainer}>
        {/* Left Sticky Quick Navigation */}
        <aside className={styles.quickNavCard}>
          <div className={styles.quickNavTitle}>Quick Navigation</div>
          <ul className={styles.quickNavList}>
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={`${styles.quickNavItem} ${isActive ? styles.quickNavItemActive : ''}`}
                  >
                    <Icon size={16} className={styles.quickNavIcon} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right Content Card */}
        <main className={styles.contentCard}>
          {/* 1. Introduction */}
          <section id="introduction" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <FileText size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Introduction</h2>
            </div>
            <p className={styles.sectionText}>
              Welcome to ManageMe. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our personal management dashboard and use our application services.
            </p>
            <p className={styles.sectionText}>
              By accessing or using our platform, you agree to the collection and use of information in accordance with this policy. We are strictly committed to protecting your privacy and ensuring your personal information and documents are handled responsibly with industry-grade security.
            </p>
          </section>

          {/* 2. Data Collection */}
          <section id="data-collection" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Database size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Data Collection</h2>
            </div>
            <p className={styles.sectionText}>
              We collect information you provide directly to us when you create an account, manage job applications, and upload documents:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>
                <strong>Account Credentials:</strong> Email address and encrypted password credentials managed securely via Supabase Authentication.
              </li>
              <li className={styles.bulletItem}>
                <strong>Career & Application Records:</strong> Job titles, target companies, salary expectations, interview timelines, and notes you add to your dashboard.
              </li>
              <li className={styles.bulletItem}>
                <strong>Resume Files & Metadata:</strong> PDF and LaTeX/Docx resumes uploaded to your authenticated vault. Files are stored as private encrypted assets on Cloudinary CDN.
              </li>
              <li className={styles.bulletItem}>
                <strong>Profile Information:</strong> Contact details, portfolio URL, LinkedIn profile, and career summaries you provide in your settings.
              </li>
            </ul>
          </section>

          {/* 3. Use of Data */}
          <section id="use-of-data" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Settings size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Use of Data</h2>
            </div>
            <p className={styles.sectionText}>
              We use the collected information exclusively to deliver, enhance, and secure your personal management dashboard:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>Provide, maintain, and personalize your job application tracker and resume repository.</li>
              <li className={styles.bulletItem}>Generate secure, time-limited 1-hour signed URLs for previewing and downloading your private resumes.</li>
              <li className={styles.bulletItem}>Send real-time interview timeline updates and quota utilization metrics.</li>
              <li className={styles.bulletItem}>Analyze system stability, monitor error crashes, and resolve application bugs.</li>
              <li className={styles.bulletItem}>We <strong>never sell</strong> your personal information or resume contents to third-party recruiters or advertisers.</li>
              <li className={styles.bulletItem}>We <strong>never use</strong> your uploaded documents or job notes to train public AI models.</li>
            </ul>
          </section>

          {/* 4. Cookies and Tracking */}
          <section id="cookies" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Globe size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Cookies and Tracking</h2>
            </div>
            <p className={styles.sectionText}>
              ManageMe uses essential and performance cookies to provide a reliable, secure user experience:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
              <div className={styles.subsectionCard}>
                <div className={styles.subsectionTitle}>Essential Authentication Cookies</div>
                <div className={styles.subsectionText}>
                  Secure HttpOnly session tokens provided by Supabase Auth to maintain your authenticated state across page refreshes.
                </div>
              </div>
              <div className={styles.subsectionCard}>
                <div className={styles.subsectionTitle}>Privacy-Preserving Analytics (PostHog)</div>
                <div className={styles.subsectionText}>
                  Lightweight usage analytics with <strong>automatic form input masking</strong>. All passwords, email inputs, and text fields are masked before recording begins.
                </div>
              </div>
            </div>
          </section>

          {/* 5. Third-party Services */}
          <section id="third-party" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Layers size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Third-party Services</h2>
            </div>
            <p className={styles.sectionText}>
              We partner with trusted, SOC2-compliant cloud providers to power ManageMe:
            </p>
            <div className={styles.thirdPartyGrid}>
              <div className={styles.thirdPartyCard}>
                <div>
                  <span className={styles.thirdPartyName}>Supabase</span>
                  <span className={styles.thirdPartyRole}>PostgreSQL Database & Auth</span>
                </div>
                <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className={styles.thirdPartyLink}>
                  Privacy Policy →
                </a>
              </div>

              <div className={styles.thirdPartyCard}>
                <div>
                  <span className={styles.thirdPartyName}>Cloudinary</span>
                  <span className={styles.thirdPartyRole}>Authenticated Encrypted Document Storage</span>
                </div>
                <a href="https://cloudinary.com/privacy" target="_blank" rel="noopener noreferrer" className={styles.thirdPartyLink}>
                  Privacy Policy →
                </a>
              </div>

              <div className={styles.thirdPartyCard}>
                <div>
                  <span className={styles.thirdPartyName}>PostHog</span>
                  <span className={styles.thirdPartyRole}>Product Analytics & Privacy-Masked Sessions</span>
                </div>
                <a href="https://posthog.com/privacy" target="_blank" rel="noopener noreferrer" className={styles.thirdPartyLink}>
                  Privacy Policy →
                </a>
              </div>

              <div className={styles.thirdPartyCard}>
                <div>
                  <span className={styles.thirdPartyName}>Sentry</span>
                  <span className={styles.thirdPartyRole}>Application Error & Crash Monitoring</span>
                </div>
                <a href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer" className={styles.thirdPartyLink}>
                  Privacy Policy →
                </a>
              </div>
            </div>
          </section>

          {/* 6. Your Rights */}
          <section id="your-rights" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <UserCheck size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Your Data Rights (GDPR & CCPA)</h2>
            </div>
            <p className={styles.sectionText}>
              You maintain complete ownership and control over your data on ManageMe:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}><strong>Right to Access:</strong> View all resumes, applications, and logs stored under your account.</li>
              <li className={styles.bulletItem}><strong>Right to Portability:</strong> Export your full workspace anytime as JSON or CSV from Settings.</li>
              <li className={styles.bulletItem}><strong>Right to Erasure:</strong> Delete any individual resume, job application, or your entire account with all associated files wiped immediately.</li>
            </ul>
          </section>

          {/* 7. Contact Us */}
          <section id="contact-us" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Mail size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Contact & Privacy Requests</h2>
            </div>
            <p className={styles.sectionText}>
              If you have any questions regarding this Privacy Policy, or wish to exercise your data rights (access, portability, deletion), you can submit an inquiry directly through our in-app privacy portal:
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                onClick={() => setIsContactOpen(true)} 
                className={styles.navCtaBtn}
                style={{ cursor: 'pointer', border: 'none' }}
              >
                Submit Privacy & Data Request
              </button>
              <Link href="/terms" className={styles.navCtaBtn} style={{ background: '#ffffff', color: '#475569', borderColor: '#e2e8f0' }}>
                View Terms of Service
              </Link>
            </div>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className={styles.footerArea}>
        © 2026 ManageMe. All rights reserved. Built with privacy and data ownership as core principles.
      </footer>

      {/* Contact & Privacy Inquiry Modal */}
      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
        defaultCategory="Privacy Request"
      />
    </div>
  );
}
