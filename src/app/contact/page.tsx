import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { Footer } from '@/components/layout/Footer';
import styles from '../legal.module.css';

export const metadata = {
  title: 'Contact Us | ManageMe',
  description: 'Get in touch with the ManageMe team for support, billing, and feedback.',
};

export default function ContactPage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand}>
            <Logo />
          </Link>
          <Link href="/app/dashboard" className={styles.backBtn}>
            Open Dashboard
          </Link>
        </div>
      </header>

      <main className={styles.main} style={{ maxWidth: '820px', margin: '0 auto', padding: '48px 24px' }}>
        <h1 className={styles.title}>Contact Us</h1>
        <p className={styles.subtitle}>We typically respond within 24 hours on business days.</p>

        <section className={styles.section}>
          <h2>Support &amp; Billing</h2>
          <p>
            <strong>Email:</strong> <a href="mailto:support@managemehub.app">support@managemehub.app</a>
          </p>
          <p>
            <strong>Website:</strong> <a href="https://managemehub.app">https://managemehub.app</a>
          </p>
          <p>
            <strong>Operating Hours:</strong> Monday – Saturday, 10:00 AM – 6:00 PM IST
          </p>
          <p>
            <strong>Location:</strong> India (Digital SaaS Operations)
          </p>
        </section>

        <section className={styles.section}>
          <h2>Quick Links</h2>
          <p>
            Review our{' '}
            <Link href="/privacy">Privacy Policy</Link> and{' '}
            <Link href="/terms">Terms of Service</Link>.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

