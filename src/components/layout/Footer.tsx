import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerBrand}>
        <Logo />
        <p className={styles.footerCopyright}>© 2026 ManageMe. All rights reserved.</p>
        <a href="https://www.producthunt.com/products/manageme?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-manageme" target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1224198&theme=light&t=1786985565705" alt="ManageMe - Track, manage and stay productive | Product Hunt" style={{ width: '200px', height: '43px' }} width="200" height="43" />
        </a>
      </div>
      <div className={styles.footerLinksGrid}>
        <div className={styles.footerCol}>
          <h4>Product</h4>
          <Link href="/app/dashboard">Dashboard</Link>
          <Link href="/#features">Features</Link>
          <Link href="/changelog">Changelog</Link>
        </div>
        <div className={styles.footerCol}>
          <h4>Company</h4>
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
};
