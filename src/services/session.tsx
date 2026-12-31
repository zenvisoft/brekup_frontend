/** The signed-in member, shared with every screen. Loaded from GET /me. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ApplicationStatus } from '../features/onboarding/types';
import type { MemberProfile } from '../types';
import { http, messageOf } from './api';
import { session as saved } from './backend';
import { listen, socket } from './realtime';

export interface Me {
  id: string;
  status: 'draft' | 'applicant' | 'approved' | 'blocked';
  application: ApplicationStatus | null;
  onboarded: boolean;
  method: 'phone' | 'google';
  /** Google account's email. Only its owner ever receives it. */
  email: string | null;
  displayName: string;
  /** Google profile photo. Only its owner and admins ever receive it. */
  picture: string | null;
  vibe: number;
  /** Anonymous ID for the watermark on protected screens. */
  viewerId: string;
  profile: MemberProfile;
}

interface Session {
  /** undefined while loading, null when signed out. */
  me: Me | null | undefined;
  error: string | null;
  refresh: () => Promise<Me | null>;
  update: (change: (me: Me) => Me) => void;
  signOut: () => Promise<void>;
  /** Members online right now; null until known. */
  online: number | null;
}

const Context = createContext<Session | null>(null);
export const useSession = () => useContext(Context)!;

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const { user } = await http.get<{ user: Me | null }>('/me');
      setMe(user);
      setError(null);
      return user;
    } catch (e) {
      setError(messageOf(e));
      throw e;
    }
  }, []);
  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const update = useCallback((change: (m: Me) => Me) => setMe((m) => (m ? change(m) : m)), []);
  const signOut = useCallback(async () => {
    await http.post('/auth/logout');
    saved.set(null);
    setMe(null);
  }, []);

  // Approved members stay connected on every page: that is what "in the lounge" counts.
  const live = me?.status === 'approved';
  useEffect(() => {
    if (!live) return;
    const off = [listen('lounge:stats', (s) => setOnline(s.online)), listen('session:ended', () => refresh().catch(() => {}))];
    socket.connect();
    return () => {
      off.forEach((f) => f());
      socket.disconnect();
    };
  }, [live, refresh]);

  const value = useMemo(() => ({ me, error, refresh, update, signOut, online }), [me, error, refresh, update, signOut, online]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
};
