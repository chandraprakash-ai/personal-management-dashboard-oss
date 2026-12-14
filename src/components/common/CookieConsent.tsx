'use client';

import React, { useState, useEffect } from 'react';
import styles from './CookieConsent.module.css';

export const CookieConsent = () => {
  const [showConsent, setShowConsent] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  
  // State for optional cookies
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    // Check if consent has already been given
    const consent = localStorage.getItem('manageme_cookie_consent');
    if (!consent) {
      setShowConsent(true);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('manageme_cookie_consent', JSON.stringify({ essential: true, analytics: true, marketing: true }));
    setShowConsent(false);
  };

  const handleAcceptSelected = () => {
    localStorage.setItem('manageme_cookie_consent', JSON.stringify({ essential: true, analytics, marketing }));
    setShowConsent(false);
  };

  if (!showConsent) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h3>We value your privacy</h3>
          </div>
          
          <p className={styles.description}>
            We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. 
            By clicking "Accept All", you consent to our use of cookies.
          </p>

          {showOptions && (
            <div className={styles.optionsGrid}>
              <div className={styles.optionRow}>
                <input type="checkbox" id="cookie-essential" checked disabled />
                <div className={styles.optionInfo}>
                  <label htmlFor="cookie-essential" className={styles.optionTitle}>Essential (Strictly Necessary)</label>
                  <span className={styles.optionDesc}>Required for the website to function properly, including security and session management. Cannot be disabled.</span>
                </div>
              </div>
              
              <div className={styles.optionRow}>
                <input 
                  type="checkbox" 
                  id="cookie-analytics" 
                  checked={analytics} 
                  onChange={(e) => setAnalytics(e.target.checked)} 
                />
                <div className={styles.optionInfo}>
                  <label htmlFor="cookie-analytics" className={styles.optionTitle}>Analytics & Performance</label>
                  <span className={styles.optionDesc}>Allows us to count visits and traffic sources so we can measure and improve the performance of our site.</span>
                </div>
              </div>
              
              <div className={styles.optionRow}>
                <input 
                  type="checkbox" 
                  id="cookie-marketing" 
                  checked={marketing} 
                  onChange={(e) => setMarketing(e.target.checked)} 
                />
                <div className={styles.optionInfo}>
                  <label htmlFor="cookie-marketing" className={styles.optionTitle}>Marketing & Tracking</label>
                  <span className={styles.optionDesc}>Used by our advertising partners to build a profile of your interests and show you relevant adverts on other sites.</span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className={styles.actions}>
          {!showOptions ? (
            <button className={styles.declineBtn} onClick={() => setShowOptions(true)}>
              Customize...
            </button>
          ) : (
            <button className={styles.declineBtn} onClick={handleAcceptSelected}>
              Accept Selected
            </button>
          )}
          <button className={styles.acceptBtn} onClick={handleAcceptAll}>
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
};
