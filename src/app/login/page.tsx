'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { LegalReviewModal, LegalDocType } from '@/components/common/LegalReviewModal';
import styles from './Login.module.css';
import { Eye, EyeOff, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import Image from 'next/image';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [deletedNotice, setDeletedNotice] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isForgotPasswordSubmitted, setIsForgotPasswordSubmitted] = useState(false);
  
  // Mandatory Consent States
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [hasAcceptedPrivacy, setHasAcceptedPrivacy] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<LegalDocType>('terms');

  const router = useRouter();
  const [supabase, setSupabase] = useState<any>(null);

  useEffect(() => {
    setSupabase(createClient());
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('deleted') === '1') {
        setDeletedNotice(true);
      }
    }
  }, []);

  const openLegalModal = (type: LegalDocType) => {
    setLegalModalType(type);
    setIsLegalModalOpen(true);
  };

  const handleLegalAccept = (type: LegalDocType) => {
    if (type === 'terms') {
      setHasAcceptedTerms(true);
    } else if (type === 'privacy') {
      setHasAcceptedPrivacy(true);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // Simulate sending email
    setTimeout(() => {
      setLoading(false);
      setIsForgotPasswordSubmitted(true);
    }, 800);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setLoading(true);
    setError('');

    const trimmedEmail = email.trim();
    const cleanEmail = trimmedEmail.toLowerCase();
    const cleanFullName = fullName.trim();

    // 1. Validate Email Presence & Format
    if (!cleanEmail) {
      setError('Email address is required.');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    // 2. Validate Password Length
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    // 3. Signup specific validation
    if (isSignUp) {
      if (!cleanFullName || cleanFullName.length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        setLoading(false);
        return;
      }
    }

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: cleanFullName,
            }
          },
        });
        if (signUpError) throw signUpError;
        
        setError('Check your email to confirm your account if required, or try logging in.');
        setIsSignUp(false);
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) throw signInError;
        
        router.push('/app/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Error with Google login');
    }
  };

  const handleGithubLogin = async () => {
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Error with GitHub login');
    }
  };

  return (
    <div className={styles.container}>
      {/* Left Column: Form */}
      <div className={styles.leftCol}>
        <div className={styles.formContainer}>
          <div className={styles.header}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <Logo />
            </div>
            {isForgotPassword ? (
              <>
                <h2>{isForgotPasswordSubmitted ? 'Check your inbox' : 'Reset your password'}</h2>
                <p>
                  {isForgotPasswordSubmitted 
                    ? `We've sent a password reset link to ${email}.`
                    : 'Enter your email address to receive a reset link.'}
                </p>
              </>
            ) : (
              <>
                <h2>{isSignUp ? 'Create an account' : 'Welcome back!'}</h2>
                <p>
                  Simplify your workflow and boost your productivity<br/>
                  with ManageMe. {isSignUp ? 'Sign up to get started.' : 'Get started for free.'}
                </p>
              </>
            )}
          </div>

          {isForgotPassword ? (
            isForgotPasswordSubmitted ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: 1.5 }}>
                  Please check your spam folder if you don't see it within 5 minutes.
                </p>
                <button 
                  type="button"
                  className={styles.submitBtn} 
                  onClick={() => setIsForgotPassword(false)}
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleForgotPassword}>
                <div className={styles.inputGroup}>
                  <input
                    id="email-reset"
                    type="email"
                    className={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Username (Email)"
                    required
                  />
                </div>
                <button type="submit" className={styles.submitBtn} disabled={!email || loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>

                <div className={styles.toggleText} style={{ marginTop: '32px' }}>
                  Remember your password?{' '}
                  <button 
                    type="button" 
                    className={styles.toggleBtn}
                    onClick={() => setIsForgotPassword(false)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <ArrowLeft size={14} /> Back to login
                  </button>
                </div>
              </form>
            )
          ) : (
            <>

          {deletedNotice && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#10b981',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '1rem',
              fontSize: '0.88rem',
              lineHeight: '1.4',
              textAlign: 'center',
              fontWeight: 500
            }}>
              Your account and all associated data have been permanently deleted.
            </div>
          )}

          {error && (
            <div className={styles.error}>
              <span>{error}</span>
            </div>
          )}

          <form className={styles.form} onSubmit={handleAuth}>
            {isSignUp && (
              <div className={styles.inputGroup}>
                <input
                  id="fullName"
                  type="text"
                  className={styles.input}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  required={isSignUp}
                />
              </div>
            )}

            <div className={styles.inputGroup}>
              <input
                id="email"
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Username (Email)"
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                />
                <button 
                  type="button" 
                  className={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            {!isSignUp && (
              <div className={styles.forgotPassword}>
                <button 
                  type="button" 
                  onClick={() => setIsForgotPassword(true)}
                  style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', cursor: 'pointer', padding: 0 }}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Mandatory Legal Consent Checkboxes (Sign Up Mode) */}
            {isSignUp && (
              <div className={styles.consentContainer}>
                <div className={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    id="accept-terms"
                    checked={hasAcceptedTerms}
                    onChange={(e) => {
                      if (!hasAcceptedTerms) {
                        openLegalModal('terms');
                      } else {
                        setHasAcceptedTerms(e.target.checked);
                      }
                    }}
                    className={styles.checkboxInput}
                  />
                  <label htmlFor="accept-terms" className={styles.checkboxLabel}>
                    I agree to the{' '}
                    <button 
                      type="button" 
                      onClick={() => openLegalModal('terms')} 
                      className={styles.legalBtnLink}
                    >
                      Terms & Conditions
                    </button>
                  </label>
                </div>

                <div className={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    id="accept-privacy"
                    checked={hasAcceptedPrivacy}
                    onChange={(e) => {
                      if (!hasAcceptedPrivacy) {
                        openLegalModal('privacy');
                      } else {
                        setHasAcceptedPrivacy(e.target.checked);
                      }
                    }}
                    className={styles.checkboxInput}
                  />
                  <label htmlFor="accept-privacy" className={styles.checkboxLabel}>
                    I agree to the{' '}
                    <button 
                      type="button" 
                      onClick={() => openLegalModal('privacy')} 
                      className={styles.legalBtnLink}
                    >
                      Privacy Policy
                    </button>
                  </label>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className={`${styles.submitBtn} ${(isSignUp && (!hasAcceptedTerms || !hasAcceptedPrivacy)) ? styles.submitBtnDisabled : ''}`} 
              disabled={loading || (isSignUp && (!hasAcceptedTerms || !hasAcceptedPrivacy))}
            >
              {loading ? 'Processing...' : (isSignUp ? 'Register' : 'Login')}
            </button>
          </form>

          <div className={styles.divider}>
            <span>or continue with</span>
          </div>

          <div className={styles.socialAuth}>
            <button type="button" className={styles.socialBtn} onClick={handleGoogleLogin} title="Sign in with Google">
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                <path d="M1 1h22v22H1z" fill="none"/>
              </svg>
            </button>
            <button type="button" className={styles.socialBtn} onClick={handleGithubLogin} title="Sign in with GitHub">
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" fill="#ffffff">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </button>
          </div>

          <p className={styles.toggleText}>
            {isSignUp ? 'Already a member?' : 'Not a member?'}{' '}
            <button 
              type="button" 
              className={styles.toggleBtn}
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Login now' : 'Register now'}
            </button>
          </p>
          </>
          )}

          <p className={styles.legalNotice}>
            By continuing, you agree to our{' '}
            <Link href="/terms" className={styles.legalLink}>Terms of Service</Link> and{' '}
            <Link href="/privacy" className={styles.legalLink}>Privacy Policy</Link>.
          </p>
        </div>
      </div>

      {/* Right Column: Illustration (hidden on small screens) */}
      <div className={styles.rightCol}>
        <div className={styles.illustrationWrapper}>
          <Image 
            src="/login_illustration.jpeg" 
            alt="ManageMe Illustration" 
            layout="fill"
            objectFit="contain"
            priority
          />
        </div>
        <h3 className={styles.rightHeading}>
          Make your work easier and organized<br/>with ManageMe
        </h3>
        <div className={styles.carouselDots}>
          <span className={styles.dot}></span>
          <span className={`${styles.dot} ${styles.dotActive}`}></span>
          <span className={styles.dot}></span>
        </div>
      </div>

      {/* Mandatory Legal Review Modal (Scroll to Bottom to Accept) */}
      <LegalReviewModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        type={legalModalType}
        onAccept={handleLegalAccept}
      />
    </div>
  );
}
