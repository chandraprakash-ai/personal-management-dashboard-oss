'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId =
  | 'default'
  | 'classic-steel'
  | 'warm-terracotta'
  | 'warm-amber'
  | 'prentus-green'
  | 'ocean-sapphire'
  | 'midnight-dark'
  | 'obsidian-dark'
  | 'forest-dark'
  | 'amber-dark';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  colors: {
    accent: string;
    sidebar: string;
    bg: string;
    text: string;
    border: string;
  };
}

export const AVAILABLE_THEMES: ThemeMeta[] = [
  {
    id: 'default',
    name: 'Modern Blue & Slate (Default)',
    description: 'Clean whites and crisp slates with vibrant tech blue and sky accents.',
    colors: {
      accent: '#2563eb',
      sidebar: '#f8fafc',
      bg: '#ffffff',
      text: '#0f172a',
      border: '#e2e8f0',
    },
  },
  {
    id: 'classic-steel',
    name: 'Classic Steel & Alabaster',
    description: 'Crisp white canvas with warm alabaster sidebar, classic steel blue, and seafoam mist.',
    colors: {
      accent: '#3368A0',
      sidebar: '#F2EFE7',
      bg: '#FFFFFF',
      text: '#1A2B3C',
      border: '#EAE5DB',
    },
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Paper & Terracotta',
    description: 'Editorial warm paper texture with rustic terracotta coral and charcoal text.',
    colors: {
      accent: '#e25c43',
      sidebar: '#f5f2eb',
      bg: '#faf8f5',
      text: '#25221e',
      border: '#eee9e0',
    },
  },
  {
    id: 'warm-amber',
    name: 'Warm Amber & Espresso',
    description: 'Cozy ivory and cream canvas with rich golden amber and espresso tones.',
    colors: {
      accent: '#d97706',
      sidebar: '#f8f5ee',
      bg: '#fdfbf7',
      text: '#1e1b18',
      border: '#ece7de',
    },
  },
  {
    id: 'prentus-green',
    name: 'Forest Green & Cream',
    description: 'Elegant cream background with deep forest green accents, inspired by modern career platforms.',
    colors: {
      accent: '#0f5d47',
      sidebar: '#f3eee6',
      bg: '#f9f8f4',
      text: '#162a22',
      border: '#e5e1d8',
    },
  },
  {
    id: 'ocean-sapphire',
    name: 'Ocean Sapphire & Slate',
    description: 'A clean, professional blue theme with crisp slate backgrounds and sophisticated sapphire accents.',
    colors: {
      accent: '#0369a1',
      sidebar: '#f1f5f9',
      bg: '#f8fafc',
      text: '#0f172a',
      border: '#e2e8f0',
    },
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Slate (Dark)',
    description: 'Deep navy-slate canvas with crisp high-contrast text and vibrant blue accents.',
    colors: {
      accent: '#3b82f6',
      sidebar: '#0f172a',
      bg: '#0b1120',
      text: '#f1f5f9',
      border: '#1e293b',
    },
  },
  {
    id: 'obsidian-dark',
    name: 'Obsidian Carbon (Dark)',
    description: 'Neutral carbon dark mode with subtle zinc surfaces and electric indigo accents.',
    colors: {
      accent: '#6366f1',
      sidebar: '#111114',
      bg: '#09090b',
      text: '#f4f4f5',
      border: '#27272a',
    },
  },
  {
    id: 'forest-dark',
    name: 'Deep Forest (Dark)',
    description: 'Rich dark pine-slate surfaces paired with calm emerald green accents.',
    colors: {
      accent: '#10b981',
      sidebar: '#0d1b16',
      bg: '#08120e',
      text: '#ecfdf5',
      border: '#1a332a',
    },
  },
  {
    id: 'amber-dark',
    name: 'Espresso Noir (Dark)',
    description: 'Warm dark charcoal-espresso palette with golden amber highlights.',
    colors: {
      accent: '#f59e0b',
      sidebar: '#1a1512',
      bg: '#120f0d',
      text: '#faf5f0',
      border: '#2d241e',
    },
  },
];

interface ThemeContextType {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  availableThemes: ThemeMeta[];
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'default',
  setTheme: () => {},
  availableThemes: AVAILABLE_THEMES,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeId>('default');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const savedTheme = localStorage.getItem('manageme_theme') as ThemeId | null;
    if (savedTheme && AVAILABLE_THEMES.some(t => t.id === savedTheme)) {
      setThemeState(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'default');
    }
  }, []);

  const setTheme = (newTheme: ThemeId) => {
    setThemeState(newTheme);
    localStorage.setItem('manageme_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: newTheme } }));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, availableThemes: AVAILABLE_THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
