import type { User } from '@supabase/supabase-js';
import type { SharedPortfolio } from '../types/reality';
import {
  extractVerifiedGitHubIdentity,
  verifyIdentityOwnership,
  type VerifiedGitHubIdentity,
} from './githubIdentity';
import {
  isValidPortfolioSlug,
  validateSharedPortfolio,
  type PublicPortfolioFetchResult,
  type PublicPortfolioSource,
} from './portfolioSchema';
import { getSupabaseClient, getSupabaseConfigStatus } from './supabase';

export const PORTFOLIOS_TABLE = 'published_portfolios';

export interface PublishedPortfolioRecord {
  owner_id: string;
  slug: string;
  github_login: string;
  payload: SharedPortfolio;
  is_published: boolean;
  updated_at: string;
}

const OWNER_PORTFOLIO_SELECT = 'owner_id, slug, github_login, payload, is_published, updated_at';

export interface ServiceError {
  ok: false;
  code:
    | 'unconfigured'
    | 'unauthenticated'
    | 'identity_mismatch'
    | 'invalid_slug'
    | 'validation_error'
    | 'conflict'
    | 'forbidden'
    | 'not_found'
    | 'network_error';
  message: string;
}

export type ServiceResult<T> = { ok: true; data: T } | ServiceError;

function mapPostgrestError(err: { code?: string; message?: string } | null): ServiceError {
  const code = err?.code ?? '';
  const msg = err?.message ?? 'Database request failed.';

  if (code === '23505') {
    return {
      ok: false,
      code: 'conflict',
      message: 'This public portfolio slug is already claimed.',
    };
  }
  if (code === '23514') {
    return {
      ok: false,
      code: 'validation_error',
      message: 'Portfolio data failed database validation (slug format or 64 KB limit).',
    };
  }
  if (code === '42501') {
    return {
      ok: false,
      code: 'forbidden',
      message:
        'Permission denied by database security policy. Ensure your verified GitHub account matches this portfolio.',
    };
  }
  if (code === 'PGRST116') {
    return { ok: false, code: 'not_found', message: 'Portfolio record was not found.' };
  }
  return { ok: false, code: 'network_error', message: msg };
}

/**
 * Normalizes and validates a portfolio snapshot bound to the user's verified
 * GitHub OAuth identity so callers can never spoof another account's username/slug.
 */
function prepareVerifiedSnapshot(
  user: User | null,
  portfolio: SharedPortfolio
):
  | { ok: true; identity: VerifiedGitHubIdentity; payload: SharedPortfolio }
  | ServiceError {
  if (!user) {
    return {
      ok: false,
      code: 'unauthenticated',
      message: 'Sign in with GitHub before publishing your portfolio.',
    };
  }

  const identity = extractVerifiedGitHubIdentity(user);
  if (!identity) {
    return {
      ok: false,
      code: 'identity_mismatch',
      message:
        'Could not verify a GitHub username from your OAuth identity. Please sign out and sign in again with GitHub.',
    };
  }

  // Bind the snapshot's username strictly to the verified GitHub OAuth login.
  const bound: SharedPortfolio = {
    ...portfolio,
    identity: {
      ...portfolio.identity,
      username: identity.login,
    },
  };

  const ownership = verifyIdentityOwnership(
    identity,
    identity.normalizedSlug,
    bound.identity.username
  );
  if (!ownership.ok) {
    return { ok: false, code: 'identity_mismatch', message: ownership.reason };
  }

  const validation = validateSharedPortfolio(bound);
  if (!validation.ok) {
    return { ok: false, code: 'validation_error', message: validation.error };
  }

  return { ok: true, identity, payload: validation.data };
}

/**
 * Public read by slug — never requires login and never returns unpublished rows.
 */
export async function fetchPortfolioBySlug(
  slug: string,
  signal?: AbortSignal
): Promise<PublicPortfolioFetchResult> {
  const normalized = slug.trim().toLowerCase();
  if (!isValidPortfolioSlug(normalized)) {
    return { status: 'not_found', slug: normalized };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { status: 'unconfigured', slug: normalized };
  }

  try {
    let query = client
      .from(PORTFOLIOS_TABLE)
      .select('slug, payload, is_published, updated_at')
      .eq('slug', normalized)
      .eq('is_published', true);

    if (signal) {
      query = query.abortSignal(signal);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      return {
        status: 'error',
        slug: normalized,
        message: error.message || 'Unable to load published portfolio.',
      };
    }

    if (!data) {
      return { status: 'not_found', slug: normalized };
    }

    if (data.is_published === false) {
      return { status: 'unpublished', slug: normalized };
    }

    const check = validateSharedPortfolio(data.payload);
    if (!check.ok) {
      return { status: 'error', slug: normalized, message: check.error };
    }

    return {
      status: 'found',
      slug: normalized,
      portfolio: check.data,
      updatedAt: typeof data.updated_at === 'string' ? data.updated_at : undefined,
    };
  } catch (err) {
    if (signal?.aborted) {
      return { status: 'error', slug: normalized, message: 'Request cancelled.' };
    }
    return {
      status: 'error',
      slug: normalized,
      message:
        err instanceof Error
          ? err.message
          : 'Unable to reach Supabase. Check your connection and try again.',
    };
  }
}

export const supabasePublicPortfolioSource: PublicPortfolioSource = {
  fetchBySlug: fetchPortfolioBySlug,
};

/**
 * Fetches the authenticated owner's portfolio record (published or unpublished).
 */
export async function fetchMyPortfolio(
  user: User | null,
  signal?: AbortSignal
): Promise<ServiceResult<PublishedPortfolioRecord | null>> {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return { ok: false, code: 'unconfigured', message: status.reason };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'unconfigured', message: 'Supabase client unavailable.' };
  }
  if (!user) {
    return { ok: false, code: 'unauthenticated', message: 'Sign in with GitHub first.' };
  }

  let query = client
    .from(PORTFOLIOS_TABLE)
    .select(OWNER_PORTFOLIO_SELECT)
    .eq('owner_id', user.id);

  if (signal) {
    query = query.abortSignal(signal);
  }

  const { data, error } = await query.maybeSingle();
  if (error) return mapPostgrestError(error);
  if (!data) return { ok: true, data: null };

  const validation = validateSharedPortfolio(data.payload);
  if (!validation.ok) {
    return { ok: false, code: 'validation_error', message: validation.error };
  }

  return {
    ok: true,
    data: {
      ...(data as Omit<PublishedPortfolioRecord, 'payload'>),
      payload: validation.data,
    },
  };
}

/**
 * Creates a newly published portfolio snapshot for the authenticated GitHub owner.
 */
export async function createPortfolio(
  user: User | null,
  portfolio: SharedPortfolio,
  isPublished = true
): Promise<ServiceResult<PublishedPortfolioRecord>> {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return { ok: false, code: 'unconfigured', message: status.reason };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'unconfigured', message: 'Supabase client unavailable.' };
  }

  const prepared = prepareVerifiedSnapshot(user, portfolio);
  if (!prepared.ok) return prepared;

  const { data, error } = await client
    .from(PORTFOLIOS_TABLE)
    .insert({
      owner_id: user!.id,
      slug: prepared.identity.normalizedSlug,
      github_login: prepared.identity.login,
      payload: prepared.payload,
      is_published: isPublished,
    })
    .select(OWNER_PORTFOLIO_SELECT)
    .single();

  if (error) return mapPostgrestError(error);
  return {
    ok: true,
    data: {
      ...(data as Omit<PublishedPortfolioRecord, 'payload'>),
      payload: prepared.payload,
    },
  };
}

/**
 * Updates the authenticated owner's published portfolio with a validated snapshot.
 */
export async function updatePortfolio(
  user: User | null,
  portfolio: SharedPortfolio,
  isPublished = true
): Promise<ServiceResult<PublishedPortfolioRecord>> {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return { ok: false, code: 'unconfigured', message: status.reason };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'unconfigured', message: 'Supabase client unavailable.' };
  }

  const prepared = prepareVerifiedSnapshot(user, portfolio);
  if (!prepared.ok) return prepared;

  const { data, error } = await client
    .from(PORTFOLIOS_TABLE)
    .update({
      slug: prepared.identity.normalizedSlug,
      github_login: prepared.identity.login,
      payload: prepared.payload,
      is_published: isPublished,
    })
    .eq('owner_id', user!.id)
    .eq('slug', prepared.identity.normalizedSlug)
    .select(OWNER_PORTFOLIO_SELECT)
    .single();

  if (error) return mapPostgrestError(error);
  return {
    ok: true,
    data: {
      ...(data as Omit<PublishedPortfolioRecord, 'payload'>),
      payload: prepared.payload,
    },
  };
}

/**
 * Sets `is_published = false` on the authenticated owner's portfolio.
 */
export async function unpublishPortfolio(
  user: User | null
): Promise<ServiceResult<PublishedPortfolioRecord>> {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return { ok: false, code: 'unconfigured', message: status.reason };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'unconfigured', message: 'Supabase client unavailable.' };
  }
  if (!user) {
    return { ok: false, code: 'unauthenticated', message: 'Sign in with GitHub first.' };
  }

  const { data, error } = await client
    .from(PORTFOLIOS_TABLE)
    .update({ is_published: false })
    .eq('owner_id', user.id)
    .select(OWNER_PORTFOLIO_SELECT)
    .single();

  if (error) return mapPostgrestError(error);
  return {
    ok: true,
    data: data as PublishedPortfolioRecord,
  };
}

/**
 * Permanently deletes the authenticated owner's published portfolio row.
 * Never modifies or deletes localStorage drafts.
 */
export async function deletePortfolio(user: User | null): Promise<ServiceResult<{ deleted: true }>> {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return { ok: false, code: 'unconfigured', message: status.reason };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, code: 'unconfigured', message: 'Supabase client unavailable.' };
  }
  if (!user) {
    return { ok: false, code: 'unauthenticated', message: 'Sign in with GitHub first.' };
  }

  const { error } = await client.from(PORTFOLIOS_TABLE).delete().eq('owner_id', user.id);
  if (error) return mapPostgrestError(error);
  return { ok: true, data: { deleted: true } };
}
