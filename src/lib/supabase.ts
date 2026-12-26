import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type SupabaseConfigStatus =
  | { configured: true; url: string }
  | { configured: false; reason: string };

let cachedClient: SupabaseClient | null = null;
let cachedStatus: SupabaseConfigStatus | null = null;

function isSafeSupabaseUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function isServiceRoleKey(key: string): boolean {
  // Supabase modern secret keys use the `sb_secret_` prefix.
  if (key.startsWith('sb_secret_')) return true;

  // Legacy JWT keys encode their role in the base64url payload segment.
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
      const decoded = JSON.parse(atob(padded)) as { role?: unknown };
      if (decoded.role === 'service_role') return true;
    } catch {
      // Not a decodable JWT; treat as non-JWT publishable key.
    }
  }
  return false;
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  if (cachedStatus) return cachedStatus;

  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

  if (!url || !anonKey) {
    cachedStatus = {
      configured: false,
      reason: 'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured.',
    };
    return cachedStatus;
  }

  if (!isSafeSupabaseUrl(url)) {
    cachedStatus = {
      configured: false,
      reason: 'VITE_SUPABASE_URL must be a valid HTTPS URL.',
    };
    return cachedStatus;
  }

  if (isServiceRoleKey(anonKey)) {
    cachedStatus = {
      configured: false,
      reason: 'Refusing to initialize Supabase in the browser with a secret/service_role key.',
    };
    return cachedStatus;
  }

  cachedStatus = { configured: true, url };
  return cachedStatus;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigStatus().configured;
}

/**
 * Returns the singleton browser Supabase client using only public env vars.
 * Returns `null` safely when configuration is missing or invalid.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const status = getSupabaseConfigStatus();
  if (!status.configured) return null;

  if (!cachedClient) {
    const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
    cachedClient = createClient(status.url, anonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}
