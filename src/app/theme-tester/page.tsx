'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  FileText,
  Bookmark,
  CheckCircle2,
  TrendingUp,
  Award,
  Search,
  Plus,
  ArrowRight,
  Info,
  Layers,
  Sliders,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import styles from './ThemeTester.module.css';

interface ThemePreset {
  id: string;
  name: string;
  subtitle: string;
  isRecommended?: boolean;
  bgApp: string;
  bgSidebar: string;
  bgHeader: string;
  bgCard: string;
  bgCardHover: string;
  borderSubtle: string;
  borderCard: string;
  borderHover: string;
  brandColor: string;
  brandColorLight: string;
  brandColorHover: string;
  accentSecondary: string;
  accentMist: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  description: string;
}

const PRESETS: ThemePreset[] = [
  {
    id: 'luminous-alabaster',
    name: '1. Soft Luminous Canvas + Alabaster Sidebar',
    subtitle: 'Notion & Linear Editorial Depth',
    bgApp: '#FAF9F6',
    bgSidebar: '#F2EFE7',
    bgHeader: '#FAF9F6',
    bgCard: '#FFFFFF',
    bgCardHover: '#F5F2EA',
    borderSubtle: '#E8E3D8',
    borderCard: '#E8E3D8',
    borderHover: '#C8DFDB',
    brandColor: '#3368A0',
    brandColorLight: '#C8DFDB',
    brandColorHover: '#275382',
    accentSecondary: '#66A3BF',
    accentMist: '#C8DFDB',
    textPrimary: '#1A2B3C',
    textSecondary: '#4A5B6C',
    textMuted: '#7D8E9E',
    description:
      'The #F2EFE7 alabaster anchors the sidebar with cozy warmth, while the main workspace is bright luminous off-white (#FAF9F6). High readability, zero muddy feel.',
  },
  {
    id: 'crisp-white',
    name: '2. Pure White Canvas + Alabaster Sidebar (Active Default)',
    subtitle: 'Modern Clean Contrast (Stripe / Apple style)',
    isRecommended: true,
    bgApp: '#FFFFFF',
    bgSidebar: '#F2EFE7',
    bgHeader: '#FFFFFF',
    bgCard: '#FFFFFF',
    bgCardHover: '#F9F8F5',
    borderSubtle: '#EAE5DB',
    borderCard: '#EAE5DB',
    borderHover: '#C8DFDB',
    brandColor: '#3368A0',
    brandColorLight: '#C8DFDB',
    brandColorHover: '#275382',
    accentSecondary: '#66A3BF',
    accentMist: '#C8DFDB',
    textPrimary: '#1A2B3C',
    textSecondary: '#4A5B6C',
    textMuted: '#7D8E9E',
    description:
      'Ultra-clean pure white workspace (#FFFFFF) makes text and charts razor-sharp, with the #F2EFE7 sidebar adding a sophisticated warm structure.',
  },
  {
    id: 'cool-mist',
    name: '3. Cool Seafoam Mist Canvas',
    subtitle: 'Harmonizes with #C8DFDB & Blue Tones',
    bgApp: '#F2F7F6',
    bgSidebar: '#E6F0EE',
    bgHeader: '#F2F7F6',
    bgCard: '#FFFFFF',
    bgCardHover: '#FAFCFB',
    borderSubtle: '#D5E6E3',
    borderCard: '#D5E6E3',
    borderHover: '#66A3BF',
    brandColor: '#3368A0',
    brandColorLight: '#C8DFDB',
    brandColorHover: '#275382',
    accentSecondary: '#66A3BF',
    accentMist: '#C8DFDB',
    textPrimary: '#162836',
    textSecondary: '#485C69',
    textMuted: '#7C8F9B',
    description:
      'Derived from the #C8DFDB mist tint. Eliminates any yellow/beige warmth completely, replacing it with an ocean mist wash that naturally pairs with the steel blues.',
  },
  {
    id: 'airy-alabaster',
    name: '4. Lightened Airy Alabaster Canvas',
    subtitle: 'Warm Paper Balanced (35% Lighter)',
    bgApp: '#F8F6F1',
    bgSidebar: '#EFECE3',
    bgHeader: '#F8F6F1',
    bgCard: '#FFFFFF',
    bgCardHover: '#F4F1E9',
    borderSubtle: '#E5E0D5',
    borderCard: '#E5E0D5',
    borderHover: '#C8DFDB',
    brandColor: '#3368A0',
    brandColorLight: '#C8DFDB',
    brandColorHover: '#275382',
    accentSecondary: '#66A3BF',
    accentMist: '#C8DFDB',
    textPrimary: '#1F2E3E',
    textSecondary: '#506173',
    textMuted: '#8091A2',
    description:
      'Keeps the warm alabaster vibe across the whole page, but lifts the brightness to #F8F6F1 so it feels light and breezy rather than heavy or sepia.',
  },
  {
    id: 'solid-palette',
    name: '5. Flat #F2EFE7 Baseline (Current)',
    subtitle: 'Raw Palette (#F2EFE7 Everywhere)',
    bgApp: '#F2EFE7',
    bgSidebar: '#F2EFE7',
    bgHeader: '#F2EFE7',
    bgCard: '#FFFFFF',
    bgCardHover: '#FAF8F5',
    borderSubtle: '#DED8CC',
    borderCard: '#DED8CC',
    borderHover: '#C8DFDB',
    brandColor: '#3368A0',
    brandColorLight: '#C8DFDB',
    brandColorHover: '#275382',
    accentSecondary: '#66A3BF',
    accentMist: '#C8DFDB',
    textPrimary: '#1A2B3C',
    textSecondary: '#4A5B6C',
    textMuted: '#7D8E9E',
    description:
      'The current baseline: flat #F2EFE7 on sidebar, header, and canvas. Useful to compare against the others to see what feels different.',
  },
];

export default function ThemeTesterPage() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('crisp-white');
  const [viewMode, setViewMode] = useState<'sandbox' | 'compare'>('sandbox');
  const [copied, setCopied] = useState(false);

  const currentPreset = PRESETS.find((p) => p.id === selectedPresetId) || PRESETS[0];

  const generateCssCode = (p: ThemePreset) => {
    return `:root,
[data-theme="default"] {
  --bg-app: ${p.bgApp};
  --bg-sidebar: ${p.bgSidebar};
  --bg-header: ${p.bgHeader};
  --bg-card: ${p.bgCard};
  --bg-card-hover: ${p.bgCardHover};
  --bg-elevated: #ffffff;
  --bg-input: #e6e2d8;
  --bg-body: ${p.bgApp};

  --brand-color: ${p.brandColor};
  --brand-color-light: ${p.brandColorLight};
  --brand-color-hover: ${p.brandColorHover};
  --accent-secondary: ${p.accentSecondary};
  --accent-mist: ${p.accentMist};

  --text-primary: ${p.textPrimary};
  --text-secondary: ${p.textSecondary};
  --text-muted: ${p.textMuted};

  --border-subtle: ${p.borderSubtle};
  --border-card: ${p.borderCard};
  --border-hover: ${p.borderHover};
  --border-accent: ${p.brandColor};
}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateCssCode(currentPreset));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.pageWrapper}>
      {/* Top Header Bar */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <div className={styles.logoTitle}>
            <span className={styles.studioBadge}>Studio</span>
            <h1 className={styles.mainHeading}>ManageMe Palette & Background Tester</h1>
          </div>

          <div className={styles.topBarPalette}>
            <div className={styles.swatchDot} style={{ background: '#3368A0' }} title="Primary: #3368A0" />
            <div className={styles.swatchDot} style={{ background: '#66A3BF' }} title="Secondary: #66A3BF" />
            <div className={styles.swatchDot} style={{ background: '#C8DFDB' }} title="Mist: #C8DFDB" />
            <div className={styles.swatchDot} style={{ background: '#F2EFE7' }} title="Alabaster: #F2EFE7" />
            <span className={styles.swatchLabel}>4-Color Palette</span>
          </div>
        </div>

        <div className={styles.topBarRight}>
          <div className={styles.viewModeToggle}>
            <button
              className={`${styles.modeBtn} ${viewMode === 'sandbox' ? styles.modeBtnActive : ''}`}
              onClick={() => setViewMode('sandbox')}
            >
              <Sliders size={14} />
              <span>Interactive Sandbox</span>
            </button>
            <button
              className={`${styles.modeBtn} ${viewMode === 'compare' ? styles.modeBtnActive : ''}`}
              onClick={() => setViewMode('compare')}
            >
              <Layers size={14} />
              <span>Side-by-Side View</span>
            </button>
          </div>

          <Link href="/app/dashboard" className={styles.backLink}>
            <span>Back to Dashboard</span>
            <ExternalLink size={12} />
          </Link>
        </div>
      </header>

      {/* Presets Navigation Bar */}
      <section className={styles.presetsSection}>
        <div className={styles.presetsSectionHeader}>
          <div className={styles.presetsTitle}>
            <span>Select Background Balance Variation</span>
            <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
              (Click any to preview live in the sandbox below)
            </span>
          </div>
        </div>

        <div className={styles.presetsGrid}>
          {PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <div
                key={preset.id}
                className={`${styles.presetCard} ${isSelected ? styles.presetCardActive : ''}`}
                onClick={() => setSelectedPresetId(preset.id)}
              >
                <div className={styles.presetCardTop}>
                  <div className={styles.presetName}>{preset.name}</div>
                  {preset.isRecommended && <span className={styles.recommendedTag}>Recommended</span>}
                </div>

                {/* Mini Visual Color Bar */}
                <div className={styles.presetMiniPreview}>
                  <div
                    className={styles.previewSidebarPart}
                    style={{ background: preset.bgSidebar }}
                    title={`Sidebar: ${preset.bgSidebar}`}
                  />
                  <div
                    className={styles.previewCanvasPart}
                    style={{ background: preset.bgApp }}
                    title={`Canvas: ${preset.bgApp}`}
                  >
                    <div
                      className={styles.previewCardPill}
                      style={{
                        background: preset.bgCard,
                        border: `1px solid ${preset.borderSubtle}`,
                      }}
                    />
                  </div>
                </div>

                <div className={styles.presetDesc}>{preset.description}</div>

                <div className={styles.presetHexBadges}>
                  <span className={styles.hexBadgeItem}>Canvas: {preset.bgApp}</span>
                  <span className={styles.hexBadgeItem}>Sidebar: {preset.bgSidebar}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Workbench Body */}
      <main className={styles.workbench}>
        {viewMode === 'sandbox' ? (
          /* Live Interactive Sandbox */
          <div
            className={styles.sandboxContainer}
            style={
              {
                '--sb-app': currentPreset.bgApp,
                '--sb-sidebar': currentPreset.bgSidebar,
                '--sb-header': currentPreset.bgHeader,
                '--sb-card': currentPreset.bgCard,
                '--sb-card-hover': currentPreset.bgCardHover,
                '--sb-border': currentPreset.borderSubtle,
                '--sb-brand': currentPreset.brandColor,
                '--sb-brand-light': currentPreset.brandColorLight,
                '--sb-secondary': currentPreset.accentSecondary,
                '--sb-text': currentPreset.textPrimary,
                '--sb-text-sub': currentPreset.textSecondary,
                '--sb-text-muted': currentPreset.textMuted,
              } as React.CSSProperties
            }
          >
            {/* Mock Sidebar */}
            <aside
              className={styles.mockSidebar}
              style={{
                backgroundColor: 'var(--sb-sidebar)',
                borderColor: 'var(--sb-border)',
                color: 'var(--sb-text)',
              }}
            >
              <div className={styles.mockLogo}>
                <div
                  className={styles.mockLogoIcon}
                  style={{ background: 'var(--sb-brand)' }}
                >
                  M
                </div>
                <span className={styles.mockLogoText}>ManageMe</span>
              </div>

              <div className={styles.mockNavList}>
                <div
                  className={`${styles.mockNavItem} ${styles.mockNavItemActive}`}
                  style={{
                    backgroundColor: 'rgba(51, 104, 160, 0.12)',
                    color: 'var(--sb-brand)',
                  }}
                >
                  <Briefcase size={16} />
                  <span>Job Tracker</span>
                  <span
                    className={styles.mockNavBadge}
                    style={{
                      backgroundColor: 'var(--sb-brand)',
                      color: '#ffffff',
                    }}
                  >
                    14
                  </span>
                </div>

                <div
                  className={styles.mockNavItem}
                  style={{ color: 'var(--sb-text-sub)' }}
                >
                  <FileText size={16} />
                  <span>Resumes</span>
                </div>

                <div
                  className={styles.mockNavItem}
                  style={{ color: 'var(--sb-text-sub)' }}
                >
                  <Bookmark size={16} />
                  <span>Companies</span>
                </div>

                <div
                  className={styles.mockNavItem}
                  style={{ color: 'var(--sb-text-sub)' }}
                >
                  <TrendingUp size={16} />
                  <span>Analytics</span>
                </div>
              </div>

              <div className={styles.mockSidebarFooter}>
                <div
                  className={styles.mockUserAvatar}
                  style={{ background: 'var(--sb-brand)' }}
                >
                  C
                </div>
                <div>
                  <div className={styles.mockUserName}>Chandra</div>
                  <div className={styles.mockUserRole}>Pro Member</div>
                </div>
              </div>
            </aside>

            {/* Mock Main View */}
            <section
              className={styles.mockMainArea}
              style={{ backgroundColor: 'var(--sb-app)', color: 'var(--sb-text)' }}
            >
              {/* Header */}
              <header
                className={styles.mockHeader}
                style={{
                  backgroundColor: 'var(--sb-header)',
                  borderColor: 'var(--sb-border)',
                }}
              >
                <div
                  className={styles.mockHeaderSearch}
                  style={{
                    backgroundColor: 'var(--sb-card)',
                    borderColor: 'var(--sb-border)',
                    color: 'var(--sb-text-muted)',
                  }}
                >
                  <Search size={14} />
                  <span>Search applications, companies...</span>
                </div>

                <div className={styles.mockHeaderActions}>
                  <button
                    className={styles.mockButtonSecondary}
                    style={{
                      borderColor: 'var(--sb-border)',
                      color: 'var(--sb-text)',
                    }}
                  >
                    Export
                  </button>
                  <button
                    className={styles.mockButtonPrimary}
                    style={{ background: 'var(--sb-brand)' }}
                  >
                    <Plus size={14} />
                    <span>New Application</span>
                  </button>
                </div>
              </header>

              {/* Content Body */}
              <div className={styles.mockContentBody}>
                {/* Page Title */}
                <div className={styles.mockPageTitleRow}>
                  <div>
                    <h2 className={styles.mockPageHeading}>Job Applications</h2>
                    <p
                      className={styles.mockPageSubheading}
                      style={{ color: 'var(--sb-text-sub)' }}
                    >
                      Managing 14 active pipelines across 8 tech companies.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: 'var(--sb-brand-light)',
                        color: 'var(--sb-brand)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      Active Theme: {currentPreset.name.split('.')[1]}
                    </span>
                  </div>
                </div>

                {/* Callout Box Component Test */}
                <div
                  className={styles.mockCalloutBox}
                  style={{
                    backgroundColor: 'var(--sb-brand-light)',
                    borderColor: 'var(--sb-border)',
                    color: 'var(--sb-text)',
                  }}
                >
                  <Info
                    size={20}
                    className={styles.mockCalloutIcon}
                    style={{ color: 'var(--sb-brand)' }}
                  />
                  <div>
                    <div className={styles.mockCalloutTitle}>
                      New to ManageMe? Quick Onboarding
                    </div>
                    <div
                      className={styles.mockCalloutText}
                      style={{ color: 'var(--sb-text-sub)' }}
                    >
                      This callout box demonstrates how the `#C8DFDB` mist tint and `#3368A0` brand accent look against this canvas combination. Notice the clarity and contrast.
                    </div>
                  </div>
                </div>

                {/* 4 Stat Cards */}
                <div className={styles.mockStatGrid}>
                  <div
                    className={styles.mockStatCard}
                    style={{
                      backgroundColor: 'var(--sb-card)',
                      borderColor: 'var(--sb-border)',
                    }}
                  >
                    <div className={styles.mockStatHeader}>
                      <span style={{ color: 'var(--sb-text-sub)' }}>Total Applications</span>
                      <Briefcase size={14} style={{ color: 'var(--sb-brand)' }} />
                    </div>
                    <div className={styles.mockStatNumber}>42</div>
                    <span
                      className={styles.mockStatBadge}
                      style={{
                        background: 'var(--sb-brand-light)',
                        color: 'var(--sb-brand)',
                      }}
                    >
                      +6 this week
                    </span>
                  </div>

                  <div
                    className={styles.mockStatCard}
                    style={{
                      backgroundColor: 'var(--sb-card)',
                      borderColor: 'var(--sb-border)',
                    }}
                  >
                    <div className={styles.mockStatHeader}>
                      <span style={{ color: 'var(--sb-text-sub)' }}>Interview Rate</span>
                      <TrendingUp size={14} style={{ color: currentPreset.accentSecondary }} />
                    </div>
                    <div className={styles.mockStatNumber}>32.5%</div>
                    <span
                      className={styles.mockStatBadge}
                      style={{
                        background: 'rgba(102, 163, 191, 0.15)',
                        color: currentPreset.accentSecondary,
                      }}
                    >
                      Top 10% benchmark
                    </span>
                  </div>

                  <div
                    className={styles.mockStatCard}
                    style={{
                      backgroundColor: 'var(--sb-card)',
                      borderColor: 'var(--sb-border)',
                    }}
                  >
                    <div className={styles.mockStatHeader}>
                      <span style={{ color: 'var(--sb-text-sub)' }}>Active Offers</span>
                      <Award size={14} style={{ color: 'var(--sb-brand)' }} />
                    </div>
                    <div className={styles.mockStatNumber}>2</div>
                    <span
                      className={styles.mockStatBadge}
                      style={{
                        background: 'var(--sb-brand-light)',
                        color: 'var(--sb-brand)',
                      }}
                    >
                      Google & Stripe
                    </span>
                  </div>

                  <div
                    className={styles.mockStatCard}
                    style={{
                      backgroundColor: 'var(--sb-card)',
                      borderColor: 'var(--sb-border)',
                    }}
                  >
                    <div className={styles.mockStatHeader}>
                      <span style={{ color: 'var(--sb-text-sub)' }}>Average ATS Score</span>
                      <CheckCircle2 size={14} style={{ color: '#10b981' }} />
                    </div>
                    <div className={styles.mockStatNumber}>94/100</div>
                    <span
                      className={styles.mockStatBadge}
                      style={{
                        background: 'rgba(16, 185, 129, 0.12)',
                        color: '#059669',
                      }}
                    >
                      Tailored Match
                    </span>
                  </div>
                </div>

                {/* Table Mockup */}
                <div
                  className={styles.mockTableCard}
                  style={{
                    backgroundColor: 'var(--sb-card)',
                    borderColor: 'var(--sb-border)',
                  }}
                >
                  <div
                    className={styles.mockTableHeader}
                    style={{
                      borderColor: 'var(--sb-border)',
                      color: 'var(--sb-text)',
                    }}
                  >
                    <span>Recent Activity</span>
                    <button
                      style={{
                        color: 'var(--sb-brand)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>View All (14)</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>

                  <table className={styles.mockTable}>
                    <thead>
                      <tr style={{ color: 'var(--sb-text-sub)' }}>
                        <th style={{ borderColor: 'var(--sb-border)' }}>Role & Company</th>
                        <th style={{ borderColor: 'var(--sb-border)' }}>Date</th>
                        <th style={{ borderColor: 'var(--sb-border)' }}>Status</th>
                        <th style={{ borderColor: 'var(--sb-border)' }}>Resume</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <div style={{ fontWeight: 600 }}>Senior Frontend Engineer</div>
                          <div style={{ color: 'var(--sb-text-sub)', fontSize: '0.78rem' }}>
                            Linear · San Francisco, CA (Remote)
                          </div>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          Yesterday
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <span
                            className={styles.mockPill}
                            style={{
                              backgroundColor: 'rgba(51, 104, 160, 0.12)',
                              color: 'var(--sb-brand)',
                            }}
                          >
                            Interviewing
                          </span>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          Staff_Engineer_2026.pdf
                        </td>
                      </tr>

                      <tr>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <div style={{ fontWeight: 600 }}>Product Platform Lead</div>
                          <div style={{ color: 'var(--sb-text-sub)', fontSize: '0.78rem' }}>
                            Stripe · Seattle, WA
                          </div>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          3 days ago
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <span
                            className={styles.mockPill}
                            style={{
                              backgroundColor: 'var(--sb-brand-light)',
                              color: 'var(--sb-brand)',
                            }}
                          >
                            Offer Extended
                          </span>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          Product_Leader.pdf
                        </td>
                      </tr>

                      <tr>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <div style={{ fontWeight: 600 }}>Full Stack Architect</div>
                          <div style={{ color: 'var(--sb-text-sub)', fontSize: '0.78rem' }}>
                            Vercel · New York, NY (Remote)
                          </div>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          1 week ago
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)' }}>
                          <span
                            className={styles.mockPill}
                            style={{
                              backgroundColor: 'rgba(102, 163, 191, 0.14)',
                              color: currentPreset.accentSecondary,
                            }}
                          >
                            Applied
                          </span>
                        </td>
                        <td style={{ borderColor: 'var(--sb-border)', color: 'var(--sb-text-sub)' }}>
                          NextJS_Architect.pdf
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* Side-by-Side Comparison Grid */
          <div className={styles.comparisonGrid}>
            {PRESETS.map((p) => (
              <div key={p.id} className={styles.comparisonItem}>
                <div className={styles.comparisonItemHeader}>
                  <div className={styles.comparisonItemTitle}>{p.name}</div>
                  <button
                    onClick={() => {
                      setSelectedPresetId(p.id);
                      setViewMode('sandbox');
                    }}
                    style={{
                      background: '#3368A0',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    Open in Sandbox
                  </button>
                </div>

                <div className={styles.comparisonItemBody}>
                  {/* Miniature Sidebar */}
                  <div
                    style={{
                      width: '140px',
                      height: '100%',
                      background: p.bgSidebar,
                      borderRight: `1px solid ${p.borderSubtle}`,
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        height: '18px',
                        width: '80px',
                        borderRadius: '4px',
                        background: p.brandColor,
                      }}
                    />
                    <div
                      style={{
                        height: '12px',
                        width: '100%',
                        borderRadius: '3px',
                        background: 'rgba(51, 104, 160, 0.15)',
                      }}
                    />
                    <div
                      style={{
                        height: '12px',
                        width: '75%',
                        borderRadius: '3px',
                        background: p.borderSubtle,
                      }}
                    />
                    <div
                      style={{
                        height: '12px',
                        width: '60%',
                        borderRadius: '3px',
                        background: p.borderSubtle,
                      }}
                    />
                  </div>

                  {/* Miniature Canvas */}
                  <div
                    style={{
                      flex: 1,
                      height: '100%',
                      background: p.bgApp,
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {/* Header */}
                    <div
                      style={{
                        height: '24px',
                        background: p.bgHeader,
                        borderBottom: `1px solid ${p.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          height: '10px',
                          width: '90px',
                          background: p.textPrimary,
                          opacity: 0.8,
                          borderRadius: '2px',
                        }}
                      />
                      <div
                        style={{
                          height: '14px',
                          width: '40px',
                          background: p.brandColor,
                          borderRadius: '4px',
                        }}
                      />
                    </div>

                    {/* Mini Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div
                        style={{
                          background: p.bgCard,
                          border: `1px solid ${p.borderSubtle}`,
                          borderRadius: '8px',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div
                          style={{
                            height: '8px',
                            width: '45px',
                            background: p.textSecondary,
                            opacity: 0.5,
                            borderRadius: '2px',
                          }}
                        />
                        <div
                          style={{
                            height: '18px',
                            width: '35px',
                            background: p.textPrimary,
                            borderRadius: '3px',
                          }}
                        />
                      </div>
                      <div
                        style={{
                          background: p.bgCard,
                          border: `1px solid ${p.borderSubtle}`,
                          borderRadius: '8px',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div
                          style={{
                            height: '8px',
                            width: '45px',
                            background: p.textSecondary,
                            opacity: 0.5,
                            borderRadius: '2px',
                          }}
                        />
                        <div
                          style={{
                            height: '18px',
                            width: '35px',
                            background: p.accentSecondary,
                            borderRadius: '3px',
                          }}
                        />
                      </div>
                    </div>

                    {/* Mini Big Card */}
                    <div
                      style={{
                        flex: 1,
                        background: p.bgCard,
                        border: `1px solid ${p.borderSubtle}`,
                        borderRadius: '8px',
                        padding: '10px',
                      }}
                    >
                      <div
                        style={{
                          height: '10px',
                          width: '120px',
                          background: p.textPrimary,
                          marginBottom: '8px',
                          borderRadius: '2px',
                        }}
                      />
                      <div
                        style={{
                          height: '8px',
                          width: '80%',
                          background: p.brandColorLight,
                          borderRadius: '2px',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Action / CSS Snippet Bar */}
        <section className={styles.actionBottomBar}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
              Selected: {currentPreset.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Tell me which number/name you prefer (e.g. &quot;Use Option 1&quot;), or click below to copy the CSS variables.
            </div>
          </div>

          <div className={styles.codeSnippetBox}>
            {`/* Tokens for ${currentPreset.name} */\n--bg-app: ${currentPreset.bgApp};\n--bg-sidebar: ${currentPreset.bgSidebar};\n--bg-card: ${currentPreset.bgCard};\n--brand-color: ${currentPreset.brandColor};`}
          </div>

          <button className={styles.copyCodeBtn} onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'Copied Tokens!' : 'Copy Tokens'}</span>
          </button>
        </section>
      </main>
    </div>
  );
}
