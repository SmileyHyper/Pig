import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onValue, ref, set, type Unsubscribe } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';
import { farmDatabase, firebaseAuth, isFirebaseConfigured, signInFarmUser } from '@/lib/firebase';

export type FarmSystem = {
  feedLevel?: number;
  feedLevelPercent?: number;
  status?: string;
  online?: boolean;
  wifiConnected?: boolean;
  updatedAt?: number;
  [key: string]: unknown;
};

export type FarmSchedule = {
  id: string;
  kind: 'Feeding' | 'Rinse';
  time: string;
  duration: string;
  enabled: boolean;
  [key: string]: unknown;
};

export type FarmLog = {
  id: string;
  title?: string;
  detail?: string;
  action?: string;
  timestamp?: number;
  createdAt?: number;
  [key: string]: unknown;
};

type FarmData = {
  system: FarmSystem | null;
  schedules: FarmSchedule[];
  logs: FarmLog[];
  notifications: FarmLog[];
  loading: boolean;
  connected: boolean;
  error: string | null;
  refresh: () => void;
  triggerManual: (action: 'feed' | 'rinse') => Promise<void>;
  updateSchedule: (schedule: FarmSchedule) => Promise<void>;
};

const FarmDataContext = createContext<FarmData | null>(null);

function normalizeSchedules(data: unknown, kind: FarmSchedule['kind']): FarmSchedule[] {
  if (!data || typeof data !== 'object') return [];
  return Object.entries(data as Record<string, Record<string, unknown>>).map(([id, value]) => ({
    id,
    kind,
    time: String(value.time ?? value.startTime ?? '--:--'),
    duration: String(value.duration ?? (kind === 'Feeding' ? '45 sec' : '3 min')),
    enabled: value.enabled !== false,
    ...value,
  }));
}

function normalizeLogs(data: unknown): FarmLog[] {
  if (!data || typeof data !== 'object') return [];
  return Object.entries(data as Record<string, FarmLog>).map(([id, value]) => ({ ...value, id }))
    .sort((a, b) => Number(b.timestamp ?? b.createdAt ?? 0) - Number(a.timestamp ?? a.createdAt ?? 0));
}

export function FarmDataProvider({ children }: { children: React.ReactNode }) {
  const [system, setSystem] = useState<FarmSystem | null>(null);
  const [schedules, setSchedules] = useState<FarmSchedule[]>([]);
  const [logs, setLogs] = useState<FarmLog[]>([]);
  const [notifications, setNotifications] = useState<FarmLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth || !farmDatabase) {
      setLoading(false);
      setError('Firebase settings are missing.');
      return;
    }
    const database = farmDatabase;

    let cancelled = false;
    let unsubscribers: Unsubscribe[] = [];
    const attachListeners = () => {
      if (cancelled || unsubscribers.length > 0) return;
      const listeners: Array<[string, (value: unknown) => void]> = [
        ['system', (value) => setSystem((value as FarmSystem | null) ?? null)],
        ['feedingSchedules', (value) => setSchedules((current) => [...normalizeSchedules(value, 'Feeding'), ...current.filter((s) => s.kind === 'Rinse')])],
        ['rinseSchedules', (value) => setSchedules((current) => [...current.filter((s) => s.kind === 'Feeding'), ...normalizeSchedules(value, 'Rinse')])],
        ['logs', (value) => setLogs(normalizeLogs(value))],
        ['notifications', (value) => setNotifications(normalizeLogs(value))],
      ];
      unsubscribers = listeners.map(([path, handler]) => onValue(
        ref(database, path),
        (snapshot) => handler(snapshot.val()),
        (databaseError) => {
          setConnected(false);
          setLoading(false);
          setError(`${path} access denied: ${databaseError.message}`);
        },
      ));
      setConnected(true);
      setLoading(false);
      setError(null);
    };

    const unsubscribeAuth = onAuthStateChanged(firebaseAuth, (user) => {
      if (user) attachListeners();
      else signInFarmUser().catch((reason: unknown) => {
        if (!cancelled) {
          setLoading(false);
          setError(reason instanceof Error ? reason.message : 'Farmer sign-in failed.');
        }
      });
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      unsubscribers = [];
    };
  }, []);

  const value = useMemo<FarmData>(() => ({
    system,
    schedules,
    logs,
    notifications,
    loading,
    connected,
    error,
    refresh: () => setRefreshKey((value) => value + 1),
    triggerManual: async (action) => {
      if (!farmDatabase) throw new Error('Firebase is not connected.');
      await set(ref(farmDatabase, `manualControl/${action}`), {
        requested: true,
        requestedAt: Date.now(),
        requestedBy: firebaseAuth?.currentUser?.email ?? 'farmer-app',
      });
    },
    updateSchedule: async (schedule) => {
      if (!farmDatabase) throw new Error('Firebase is not connected.');
      const path = schedule.kind === 'Feeding' ? 'feedingSchedules' : 'rinseSchedules';
      const { id: _id, kind: _kind, ...data } = schedule;
      await set(ref(farmDatabase, `${path}/${schedule.id}`), data);
    },
  }), [system, schedules, logs, notifications, loading, connected, error]);

  return <FarmDataContext.Provider value={value}>{children}</FarmDataContext.Provider>;
}

export function useFarmData() {
  const context = useContext(FarmDataContext);
  if (!context) throw new Error('useFarmData must be used inside FarmDataProvider');
  return context;
}