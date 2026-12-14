'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileCheck2, 
  LayoutDashboard, 
  UserCheck, 
  ShieldCheck, 
  Layers, 
  HardDrive, 
  AlertCircle, 
  Scale, 
  RotateCcw, 
  Mail 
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
  { id: 'agreement', label: '1. Agreement to Terms', icon: FileCheck2 },
  { id: 'user-accounts', label: '2. User Accounts & Security', icon: UserCheck },
  { id: 'acceptable-use', label: '3. Acceptable Use Policy', icon: ShieldCheck },
  { id: 'ownership', label: '4. Content Ownership', icon: Layers },
  { id: 'storage-limits', label: '5. Storage & Fair Use', icon: HardDrive },
  { id: 'disclaimer', label: '6. Disclaimer of Warranties', icon: AlertCircle },
  { id: 'liability', label: '7. Limitation of Liability', icon: Scale },
  { id: 'termination', label: '8. Account Termination', icon: RotateCcw },
  { id: 'contact', label: '9. Contact & Support', icon: Mail },
];

export default function TermsPage() {
  const [activeSection, setActiveSection] = useState<string>('agreement');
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
          <Link href="/privacy" className={styles.navLink}>
            Privacy Policy
          </Link>
          <Link href="/app/dashboard" className={styles.navCtaBtn}>
            Go to Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Banner Section */}
      <header className={styles.heroSection}>
        <div className={styles.heroIconWrapper}>
          <FileCheck2 size={28} />
        </div>
        <h1 className={styles.heroTitle}>Terms & Conditions</h1>
        <p className={styles.heroSubtitle}>
          Please read these terms and conditions carefully before using the ManageMe application.
          These terms outline our commitments, user responsibilities, and service guidelines.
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
          {/* 1. Agreement to Terms */}
          <section id="agreement" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <FileCheck2 size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>1. Agreement to Terms</h2>
            </div>
            <p className={styles.sectionText}>
              By accessing, browsing, or using ManageMe (&quot;the Service&quot;), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions (&quot;Terms&quot;) and our Privacy Policy. If you do not agree to these terms, you must discontinue use of the Service immediately.
            </p>
            <p className={styles.sectionText}>
              These terms apply to all visitors, registered workspace owners, and others who access or use the application.
            </p>
          </section>

          {/* 2. User Accounts */}
          <section id="user-accounts" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <UserCheck size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>2. User Accounts & Security</h2>
            </div>
            <p className={styles.sectionText}>
              To access the management dashboard, you must register with a valid email address and secure password:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li className={styles.bulletItem}>You must notify us immediately upon becoming aware of any breach of security or unauthorized access.</li>
              <li className={styles.bulletItem}>All actions taken under your authenticated session are your sole responsibility.</li>
            </ul>
          </section>

          {/* 3. Acceptable Use Policy */}
          <section id="acceptable-use" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <ShieldCheck size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>3. Acceptable Use Policy</h2>
            </div>
            <p className={styles.sectionText}>
              You agree not to misuse the Service or assist anyone else in doing so. Prohibited activities include:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>Uploading files containing malware, spyware, malicious scripts, or corrupted PDFs.</li>
              <li className={styles.bulletItem}>Attempting to bypass authentication, rate limiting, or quota controls.</li>
              <li className={styles.bulletItem}>Reverse-engineering, decompiling, or disassembling any part of our platform or APIs.</li>
              <li className={styles.bulletItem}>Using automated scrapers or bots to disrupt service infrastructure.</li>
            </ul>
          </section>

          {/* 4. Content Ownership */}
          <section id="ownership" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Layers size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>4. Content Ownership & Rights</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className={styles.subsectionCard}>
                <div className={styles.subsectionTitle}>Your Content (100% Yours)</div>
                <div className={styles.subsectionText}>
                  You retain full, exclusive ownership of all resumes, documents, notes, and application records you create or upload. ManageMe claims zero intellectual property rights over your data.
                </div>
              </div>
              <div className={styles.subsectionCard}>
                <div className={styles.subsectionTitle}>ManageMe Platform Property</div>
                <div className={styles.subsectionText}>
                  The ManageMe software, user interface design, logos, brand elements, and codebase are the proprietary property of the project maintainers.
                </div>
              </div>
            </div>
          </section>

          {/* 5. Storage Limits */}
          <section id="storage-limits" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <HardDrive size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>5. Storage Limits, Quotas & Fair Use</h2>
            </div>
            <p className={styles.sectionText}>
              To guarantee optimal performance and fair resource availability for all users:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}><strong>Hobbyist (Free):</strong> Up to 15 job applications, 3 resume versions (25 MB storage), 2 projects, and 2 vault credentials.</li>
              <li className={styles.bulletItem}><strong>Builder Plan:</strong> Up to 100 job applications, 15 resume versions (150 MB storage), 6 projects, and 5 vault credentials.</li>
              <li className={styles.bulletItem}><strong>Professional Plan:</strong> Up to 1,000 job applications, 500 MB resume storage, and unlimited projects &amp; vault credentials.</li>
              <li className={styles.bulletItem}><strong>Rate Limiting:</strong> Signature and delivery API endpoints are protected with sliding-window rate limiters.</li>
            </ul>
          </section>

          {/* 6. Disclaimer of Warranties */}
          <section id="disclaimer" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <AlertCircle size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>6. Disclaimer of Warranties</h2>
            </div>
            <p className={styles.sectionText}>
              The Service is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement.
            </p>
            <p className={styles.sectionText}>
              We do not guarantee that the Service will always be uninterrupted, timely, secure, or completely error-free.
            </p>
          </section>

          {/* 7. Limitation of Liability */}
          <section id="liability" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Scale size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>7. Limitation of Liability</h2>
            </div>
            <p className={styles.sectionText}>
              To the maximum extent permitted by applicable law, ManageMe and its developers shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of data, career opportunities, profits, or goodwill arising out of your access to or inability to use the Service.
            </p>
          </section>

          {/* 8. Account Termination */}
          <section id="termination" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <RotateCcw size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>8. Account Termination & Data Portability</h2>
            </div>
            <p className={styles.sectionText}>
              You may terminate your account at any time from your settings page. Before deleting your account, you have the full right to export all your job application and resume data in JSON or CSV format.
            </p>
            <p className={styles.sectionText}>
              We reserve the right to suspend accounts that severely violate our Acceptable Use Policy.
            </p>
          </section>

          {/* 9. Contact */}
          <section id="contact" className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <Mail size={22} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>9. Contact & Support</h2>
            </div>
            <p className={styles.sectionText}>
              For any questions or legal inquiries regarding these Terms & Conditions, you can reach out directly via our in-app support desk:
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                onClick={() => setIsContactOpen(true)} 
                className={styles.navCtaBtn}
                style={{ cursor: 'pointer', border: 'none' }}
              >
                Submit Support Inquiry
              </button>
              <Link href="/privacy" className={styles.navCtaBtn} style={{ background: '#ffffff', color: '#475569', borderColor: '#e2e8f0' }}>
                View Privacy Policy
              </Link>
            </div>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className={styles.footerArea}>
        © 2026 ManageMe. All rights reserved. Built with privacy, security, and transparent terms.
      </footer>

      {/* Contact & Support Modal */}
      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
        defaultCategory="Terms & Legal"
      />
    </div>
  );
}
