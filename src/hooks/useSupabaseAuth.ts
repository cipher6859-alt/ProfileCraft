import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  extractVerifiedGitHubIdentity,
  type VerifiedGitHubIdentity,
} from '../lib/githubIdentity';
import { getSupabaseClient, getSupabaseConfigStatus } from '../lib/supabase';

export interface SupabaseAuthState {
  configured: boolean;
  configReason: string | null;
  session: Session | null;
  user: User | null;
  githubIdentity: VerifiedGitHubIdentity | null;
  loading: boolean;
  error: string | null;
  signInWithGitHub: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export function useSupabaseAuth(): SupabaseAuthState {
  const configStatus = useMemo(() => getSupabaseConfigStatus(), []);
  const client = useMemo(() => getSupabaseClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(configStatus.configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    client.auth
      .getSession()
      .then(({ data, error: sessionErr }) => {
        if (!active) return;
        if (sessionErr) {
          setError(sessionErr.message);
        } else {
          setSession(data.session ?? null);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to restore session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setLoading(false);
      setError(null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [client]);

  const signInWithGitHub = useCallback(async () => {
    if (!client) {
      setError(
        configStatus.configured
          ? 'Supabase client unavailable.'
          : configStatus.reason
      );
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error: oauthErr } = await client.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setLoading(false);
      }
      // On success, the browser redirects to GitHub OAuth.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GitHub sign-in failed.');
      setLoading(false);
    }
  }, [client, configStatus]);

  const signOut = useCallback(async () => {
    if (!client) return;
    setError(null);
    setLoading(true);
    try {
      const { error: signOutErr } = await client.auth.signOut();
      if (signOutErr) {
        setError(signOutErr.message);
      } else {
        setSession(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setLoading(false);
    }
  }, [client]);

  const user = session?.user ?? null;
  const githubIdentity = useMemo(() => extractVerifiedGitHubIdentity(user), [user]);

  return {
    configured: configStatus.configured,
    configReason: configStatus.configured ? null : configStatus.reason,
    session,
    user,
    githubIdentity,
    loading,
    error,
    signInWithGitHub,
    signOut,
    clearError: () => setError(null),
  };
}
