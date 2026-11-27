import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type Status = 'loading' | 'unauthenticated' | 'authenticated_not_admin' | 'admin';

type Ctx = {
  status: Status;
  user: User | null;
  session: Session | null;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AdminAuthContext = createContext<Ctx | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  const checkAdmin = useCallback(async (u: User) => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id,user_id')
        .eq('user_id', u.id)
        .maybeSingle();
      if (error) {
        // Don't sign out on a transient error — just mark non-admin until refresh
        // eslint-disable-next-line no-console
        console.warn('[admin] admin_users check error', error);
        return false;
      }
      return !!data;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('[admin] admin check threw', err);
      return false;
    }
  }, []);

  const evaluateSession = useCallback(
    async (s: Session | null) => {
      try {
        if (!s) {
          setSession(null);
          setUser(null);
          setStatus('unauthenticated');
          return;
        }
        setSession(s);
        // Always re-fetch the current user to make sure user.id is fresh
        const { data: userResp } = await supabase.auth.getUser();
        const u = userResp.user ?? s.user ?? null;
        setUser(u);
        if (!u) {
          setStatus('unauthenticated');
          return;
        }
        const isAdmin = await checkAdmin(u);
        setStatus(isAdmin ? 'admin' : 'authenticated_not_admin');
      } finally {
        // status is set above; loading is implicit done
      }
    },
    [checkAdmin]
  );

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await evaluateSession(data.session);
  }, [evaluateSession]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!alive) return;
        await evaluateSession(data.session);
      } catch {
        if (alive) setStatus('unauthenticated');
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, s) => {
      if (!alive) return;
      // Don't flash loading on token refresh — just re-evaluate
      await evaluateSession(s);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [evaluateSession]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  return (
    <AdminAuthContext.Provider value={{ status, user, session, signOut, refresh }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
