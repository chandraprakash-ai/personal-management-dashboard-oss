'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Send, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import styles from './ContactModal.module.css';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  defaultCategory = 'Privacy Request'
}) => {
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ ticketId: string; message: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const supabase = createClient();

  useEffect(() => {
    if (isOpen && supabase) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user?.email) {
          setEmail(user.email);
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    // 1. Email validation
    if (!cleanEmail) {
      setErrorMessage('Email address is required.');
      setIsLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      setIsLoading(false);
      return;
    }

    // 2. Message validation
    if (!cleanMessage || cleanMessage.length < 5) {
      setErrorMessage('Please provide a message of at least 5 characters.');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          category,
          subject: cleanSubject || 'Support Inquiry',
          message: cleanMessage,
          honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry.');
      }

      setSuccessInfo({ ticketId: data.ticketId, message: data.message });
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccessInfo(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Support & Privacy Portal" maxWidth="520px">
      {successInfo ? (
        <div className={styles.statusSuccess}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '1rem' }}>
            <CheckCircle2 size={20} color="#10b981" />
            <span>Inquiry Received Successfully</span>
          </div>
          <p style={{ margin: '4px 0', fontSize: '0.88rem', color: '#065f46', lineHeight: 1.5 }}>
            Thank you for reaching out. We have logged your request and our team will review it.
          </p>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#047857', display: 'block', marginBottom: '4px' }}>Reference Ticket ID:</span>
            <div className={styles.ticketBadge}>{successInfo.ticketId}</div>
          </div>
          <button 
            type="button" 
            onClick={handleClose} 
            className={styles.submitBtn}
            style={{ marginTop: '12px' }}
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          {errorMessage && (
            <div className={styles.statusError}>
              <AlertCircle size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              {errorMessage}
            </div>
          )}

          {/* Honeypot field for anti-spam bots */}
          <input
            type="text"
            name="website_verify"
            value={honeypot}
            onChange={e => setHoneypot(e.target.value)}
            className={styles.honeypot}
            tabIndex={-1}
            autoComplete="off"
          />

          <div className={styles.formGroup}>
            <label className={styles.label}>Your Email Address *</label>
            <input
              type="email"
              required
              className={styles.input}
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Inquiry Category *</label>
            <select
              className={styles.select}
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="Privacy Request">Data Privacy & Rights Request (GDPR / CCPA)</option>
              <option value="Terms & Legal">Terms of Service & Legal Question</option>
              <option value="Account Support">Account & Authentication Support</option>
              <option value="Bug Report">Report a Problem / Bug</option>
              <option value="General Feedback">Feedback & Feature Request</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Subject (Optional)</label>
            <input
              type="text"
              className={styles.input}
              placeholder="Brief description of your request"
              value={subject}
              onChange={e => setSubject(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Message / Details *</label>
            <textarea
              required
              className={styles.textarea}
              placeholder="Describe your request or inquiry in detail..."
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            <Send size={16} />
            <span>{isLoading ? 'Submitting...' : 'Submit Inquiry'}</span>
          </button>
        </form>
      )}
    </Modal>
  );
};
