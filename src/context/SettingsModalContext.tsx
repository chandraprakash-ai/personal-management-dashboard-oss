'use client';

import React, { createContext, useContext, useState } from 'react';

export type SettingsTabId = 'account' | 'general' | 'subscription' | 'theme' | 'productivity' | 'backups' | 'legal';

interface SettingsModalContextType {
  isOpen: boolean;
  activeTab: SettingsTabId;
  openSettings: (tab?: SettingsTabId) => void;
  closeSettings: () => void;
  setActiveTab: (tab: SettingsTabId) => void;
}

const SettingsModalContext = createContext<SettingsModalContextType>({
  isOpen: false,
  activeTab: 'account',
  openSettings: () => {},
  closeSettings: () => {},
  setActiveTab: () => {},
});

export const SettingsModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTabId>('account');

  const openSettings = (tab: SettingsTabId = 'account') => {
    setActiveTab(tab);
    setIsOpen(true);
  };

  const closeSettings = () => {
    setIsOpen(false);
  };

  return (
    <SettingsModalContext.Provider
      value={{
        isOpen,
        activeTab,
        openSettings,
        closeSettings,
        setActiveTab,
      }}
    >
      {children}
    </SettingsModalContext.Provider>
  );
};

export const useSettingsModal = () => useContext(SettingsModalContext);
