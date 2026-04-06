'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SenderGroup } from './types';

interface ScanProgress {
  current: number;
  total: number;
  stage: string;
}

interface AppContextValue {
  token: string | null;
  setToken: (t: string | null) => void;
  senders: SenderGroup[];
  setSenders: (s: SenderGroup[]) => void;
  scanStatus: 'idle' | 'scanning' | 'done' | 'error';
  setScanStatus: (s: 'idle' | 'scanning' | 'done' | 'error') => void;
  scanProgress: ScanProgress;
  setScanProgress: (p: ScanProgress) => void;
  selectedSenderIds: Set<string>;
  setSelectedSenderIds: (ids: Set<string>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [senders, setSenders] = useState<SenderGroup[]>([]);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'done' | 'error'>('idle');
  const [scanProgress, setScanProgress] = useState<ScanProgress>({ current: 0, total: 0, stage: '' });
  const [selectedSenderIds, setSelectedSenderIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const saved = sessionStorage.getItem('gmail_token');
    if (saved) setTokenState(saved);
  }, []);

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) sessionStorage.setItem('gmail_token', t);
    else sessionStorage.removeItem('gmail_token');
  };

  return (
    <AppContext.Provider
      value={{ token, setToken, senders, setSenders, scanStatus, setScanStatus, scanProgress, setScanProgress, selectedSenderIds, setSelectedSenderIds }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
