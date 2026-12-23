import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { ClientRow, ProfileRow, UserRole } from '@/types/platform';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ProfileRow | null;
  clientRecord: ClientRow | null;
  role: UserRole | null;
  loading: boolean;
  isConfigured: boolean;
  isActiveAccount: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; role: UserRole | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [clientRecord, setClientRecord] = useState<ClientRow | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadAccountContext = useCallback(async (userId: string): Promise<UserRole | null> => {
    if (!supabase) return null;

    const [{ data: profileData }, { data: roleData }, { data: clientData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
      supabase.from('clients').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    setProfile((profileData as ProfileRow | null) ?? null);
    const resolvedRole = (roleData?.role as UserRole | undefined) ?? null;
    setRole(resolvedRole);
    setClientRecord((clientData as ClientRow | null) ?? null);
    return resolvedRole;
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        await loadAccountContext(data.session.user.id);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        setLoading(true);
        void loadAccountContext(nextSession.user.id).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setProfile(null);
        setRole(null);
        setClientRecord(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccountContext]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        return {
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.',
          role: null,
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        return { error: error?.message ?? 'Invalid email or password.', role: null };
      }

      const resolvedRole = await loadAccountContext(data.user.id);
      await supabase
        .from('profiles')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', data.user.id);

      return { error: null, role: resolvedRole };
    },
    [loadAccountContext]
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setRole(null);
    setClientRecord(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      return { error: 'Supabase authentication is not configured yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/set-password`,
    });
    return { error: error?.message ?? null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      return { error: 'Supabase authentication is not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error?.message ?? null };
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const activeUser = session?.user;
    if (!supabase || !activeUser?.email) {
      return { error: 'Your active account session could not be verified. Sign in again and retry.' };
    }

    // Verify ownership of the currently signed-in account before changing its credential.
    const { data: verified, error: verificationError } = await supabase.auth.signInWithPassword({
      email: activeUser.email,
      password: currentPassword,
    });

    if (verificationError || verified.user?.id !== activeUser.id) {
      return { error: 'Current password is incorrect. Your password has not been changed.' };
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    return { error: updateError?.message ?? null };
  }, [session?.user]);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadAccountContext(session.user.id);
    }
  }, [session?.user, loadAccountContext]);

  const isActiveAccount = Boolean(
    session?.user &&
      profile?.account_status === 'ACTIVE' &&
      (role !== 'CLIENT' || clientRecord?.access_enabled === true)
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      clientRecord,
      role,
      loading,
      isConfigured: isSupabaseConfigured,
      isActiveAccount,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
      changePassword,
      refreshProfile,
    }),
    [
      session,
      profile,
      clientRecord,
      role,
      loading,
      isActiveAccount,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
      changePassword,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
