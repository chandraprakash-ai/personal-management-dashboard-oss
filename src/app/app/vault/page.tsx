'use client';

import React from 'react';
import { SettingsDialog } from '@/components/settings/SettingsDialog';

export default function VaultPage() {
  return (
    <div style={{ padding: '20px 0', width: '100%', display: 'flex', justifyContent: 'center' }}>
      <SettingsDialog isModal={false} initialTab="vault" />
    </div>
  );
}
