import type { User } from '@supabase/supabase-js';
import { isValidPortfolioSlug, sanitizeImageUrl } from './portfolioSchema';

export interface VerifiedGitHubIdentity {
  login: string;
  normalizedSlug: string;
  providerId: string | null;
  avatarUrl: string | null;
  displayName: string | null;
  sourceField: 'identity_data.user_name' | 'identity_data.preferred_username';
  rawIdentityKeys: string[];
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Extracts the verified GitHub account identity strictly from `user.identities`
 * (server-managed OAuth identity row created during Supabase's GitHub handshake).
 *
 * Intentionally does NOT trust `user.user_metadata` as authoritative, because
 * authenticated users can modify `user_metadata` client-side via `updateUser()`.
 */
export function extractVerifiedGitHubIdentity(
  user: User | null | undefined
): VerifiedGitHubIdentity | null {
  if (!user || !Array.isArray(user.identities)) return null;

  const ghIdentity = user.identities.find((id) => id.provider === 'github');
  if (!ghIdentity) return null;

  const data =
    ghIdentity.identity_data && typeof ghIdentity.identity_data === 'object'
      ? (ghIdentity.identity_data as Record<string, unknown>)
      : {};

  const rawIdentityKeys = Object.keys(data);
  const fromUserName = asNonEmptyString(data.user_name);
  const fromPreferred = asNonEmptyString(data.preferred_username);

  const login = fromUserName ?? fromPreferred;
  if (!login) return null;

  const sourceField: VerifiedGitHubIdentity['sourceField'] = fromUserName
    ? 'identity_data.user_name'
    : 'identity_data.preferred_username';

  const normalizedSlug = login.toLowerCase();
  if (!isValidPortfolioSlug(normalizedSlug)) {
    return null;
  }

  return {
    login,
    normalizedSlug,
    providerId: asNonEmptyString(ghIdentity.id) ?? asNonEmptyString(data.provider_id),
    avatarUrl: sanitizeImageUrl(data.avatar_url) ?? null,
    displayName: asNonEmptyString(data.full_name) ?? asNonEmptyString(data.name),
    sourceField,
    rawIdentityKeys,
  };
}

export function verifyIdentityOwnership(
  identity: VerifiedGitHubIdentity,
  requestedSlug: string,
  requestedUsername: string
): { ok: true } | { ok: false; reason: string } {
  const slugLower = requestedSlug.trim().toLowerCase();
  const userLower = requestedUsername.trim().toLowerCase();

  if (slugLower !== identity.normalizedSlug) {
    return {
      ok: false,
      reason: `Your public URL slug must match your verified GitHub username (@${identity.login}).`,
    };
  }

  if (userLower && userLower !== identity.normalizedSlug) {
    return {
      ok: false,
      reason: `Profile username (@${requestedUsername}) does not match your verified GitHub account (@${identity.login}).`,
    };
  }

  return { ok: true };
}
