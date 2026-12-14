'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

interface OnboardingContextType {
  isTourOpen: boolean;
  startTour: () => void;
  closeTour: () => void;
  completeTour: () => void;
  hasSeenTour: boolean;
}

const OnboardingContext = createContext<OnboardingContextType>({
  isTourOpen: false,
  startTour: () => {},
  closeTour: () => {},
  completeTour: () => {},
  hasSeenTour: true,
});

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [hasSeenTour, setHasSeenTour] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('manageme_tour_completed');
    if (seen === 'true') {
      setHasSeenTour(true);
    } else {
      setHasSeenTour(false);
      // Auto-trigger tour on first visit to /dashboard or if ?tour=1 is in URL
      const params = new URLSearchParams(window.location.search);
      const isTourParam = params.get('tour') === '1';

      if (pathname === '/app/dashboard' || isTourParam) {
        const timer = setTimeout(() => {
          setIsTourOpen(true);
        }, 600);
        return () => clearTimeout(timer);
      }
    }
  }, [pathname]);

  const startTour = () => {
    setIsTourOpen(true);
  };

  const closeTour = () => {
    setIsTourOpen(false);
    setHasSeenTour(true);
    localStorage.setItem('manageme_tour_completed', 'true');
  };

  const completeTour = () => {
    setIsTourOpen(false);
    setHasSeenTour(true);
    localStorage.setItem('manageme_tour_completed', 'true');
  };

  return (
    <OnboardingContext.Provider value={{ isTourOpen, startTour, closeTour, completeTour, hasSeenTour }}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => useContext(OnboardingContext);
