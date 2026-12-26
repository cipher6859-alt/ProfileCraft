import type { LanguageStat, PinnedProject, SocialLink, SocialPlatform } from '../types/profile';
import {
  DEFAULT_REALITY_CONFIG,
  type SharedPortfolio,
} from '../types/reality';
import { resolveRealityConfig } from './portfolioAdapter';

export const MAX_PORTFOLIO_PAYLOAD_BYTES = 65_536; // 64 KB cap

const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const RESERVED_SLUGS = new Set([
  'api',
  'app',
  'admin',
  'auth',
  'login',
  'logout',
  'signin',
  'signout',
  'signup',
  'studio',
  'reality',
  'settings',
  'themes',
  'community',
  'dashboard',
  'profiles',
  'builder',
  'components',
  'p',
  'models',
  'assets',
  'static',
  'public',
  'docs',
  'privacy',
  'terms',
  'help',
  'support',
  'about',
  'contact',
  'health',
  'status',
  'new',
  'edit',
  'publish',
  'index',
  '404',
]);

const VALID_SOCIAL_PLATFORMS = new Set<SocialPlatform>([
  'github',
  'x',
  'linkedin',
  'website',
  'email',
  'youtube',
  'bluesky',
  'mastodon',
  'devto',
]);

const VALID_WEEKS = new Set<20 | 28 | 36>([20, 28, 36]);

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 39);
}

export function isValidPortfolioSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug) && !RESERVED_SLUGS.has(slug);
}

export interface ParsedPublicRoute {
  matched: boolean;
  rawSlug: string;
  slug: string;
  isValid: boolean;
}

/**
 * Matches `/p/:slug` (with optional trailing slash) without requiring a router dependency.
 */
export function parsePublicPortfolioSlug(pathname: string): ParsedPublicRoute {
  const match = pathname.match(/^\/p\/([^/]+)\/?$/);
  if (!match) {
    return { matched: false, rawSlug: '', slug: '', isValid: false };
  }
  let decoded = '';
  try {
    decoded = decodeURIComponent(match[1]);
  } catch {
    return { matched: true, rawSlug: match[1], slug: '', isValid: false };
  }
  const normalized = decoded.trim().toLowerCase();
  return {
    matched: true,
    rawSlug: decoded,
    slug: normalized,
    isValid: isValidPortfolioSlug(normalized),
  };
}

/**
 * Strictly allows only http:, https:, and mailto: URLs.
 * Rejects javascript:, data:, vbscript:, blob:, file:, etc.
 */
export function sanitizeExternalUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return '';
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Strictly allows only http: or https: image URLs (rejects data:, svg+xml blobs, mailto:).
 */
export function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function asString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function asOptionalString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

function asHexColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim())
    ? value.trim()
    : fallback;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function utf8ByteLength(str: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return str.length;
}

export type ValidationResult<T> =
  | { ok: true; data: T; byteSize: number }
  | { ok: false; error: string };

/**
 * Validates and sanitizes an untrusted SharedPortfolio JSON payload.
 * Enforces schema version, field length limits, safe URL protocols, and payload size cap.
 */
export function validateSharedPortfolio(input: unknown): ValidationResult<SharedPortfolio> {
  const root = asRecord(input);
  if (!root) {
    return { ok: false, error: 'Portfolio payload must be a JSON object.' };
  }

  let rawBytes = 0;
  try {
    rawBytes = utf8ByteLength(JSON.stringify(root));
  } catch {
    return { ok: false, error: 'Portfolio payload could not be serialized.' };
  }

  if (rawBytes > MAX_PORTFOLIO_PAYLOAD_BYTES) {
    return {
      ok: false,
      error: `Portfolio payload exceeds ${MAX_PORTFOLIO_PAYLOAD_BYTES / 1024} KB limit.`,
    };
  }

  if (root.schemaVersion !== 1) {
    return { ok: false, error: 'Unsupported portfolio schema version.' };
  }

  const idObj = asRecord(root.identity);
  if (!idObj) {
    return { ok: false, error: 'Missing required identity block.' };
  }

  const name = asString(idObj.name, 80);
  const username = asString(idObj.username, 60);
  if (!name && !username) {
    return { ok: false, error: 'Portfolio identity must include a name or username.' };
  }

  const safeWebsite = sanitizeExternalUrl(idObj.website);
  const rawInitials = asString(idObj.avatarInitials, 4);
  const fallbackInitials = (name || username).slice(0, 2).toUpperCase() || 'PC';

  // Social links — drop any link with an unsafe protocol or empty URL
  const socialLinks: SocialLink[] = [];
  if (Array.isArray(root.socialLinks)) {
    for (let i = 0; i < Math.min(root.socialLinks.length, 16); i++) {
      const s = asRecord(root.socialLinks[i]);
      if (!s) continue;
      const url = sanitizeExternalUrl(s.url);
      if (!url) continue;
      const platformRaw = asString(s.platform, 20) as SocialPlatform;
      const platform: SocialPlatform = VALID_SOCIAL_PLATFORMS.has(platformRaw)
        ? platformRaw
        : 'website';
      socialLinks.push({
        id: asString(s.id, 48, `soc-${i}`),
        platform,
        label: asString(s.label, 64, platform),
        url,
      });
    }
  }

  // Tech stack — safe alphanumeric IDs only
  const techStack: string[] = [];
  if (Array.isArray(root.techStack)) {
    const seen = new Set<string>();
    for (const rawTech of root.techStack) {
      if (typeof rawTech !== 'string') continue;
      const id = rawTech.trim().toLowerCase();
      if (!/^[a-z0-9-]{1,32}$/.test(id) || seen.has(id)) continue;
      seen.add(id);
      techStack.push(id);
      if (techStack.length >= 32) break;
    }
  }

  // Projects — drop unsafe URLs, preserve numeric stars/forks only when valid
  const projects: PinnedProject[] = [];
  if (Array.isArray(root.projects)) {
    for (let i = 0; i < Math.min(root.projects.length, 12); i++) {
      const p = asRecord(root.projects[i]);
      if (!p) continue;
      const projName = asString(p.name, 80);
      if (!projName) continue;
      const url = sanitizeExternalUrl(p.url);
      const stars =
        typeof p.stars === 'number' && Number.isFinite(p.stars) && p.stars >= 0
          ? Math.floor(p.stars)
          : undefined;
      const forks =
        typeof p.forks === 'number' && Number.isFinite(p.forks) && p.forks >= 0
          ? Math.floor(p.forks)
          : undefined;
      projects.push({
        name: projName,
        description: asString(p.description, 360),
        language: asString(p.language, 40, 'Code'),
        languageColor: asHexColor(p.languageColor, '#719AFF'),
        tag: asString(p.tag, 32, 'Featured'),
        url,
        ...(stars !== undefined ? { stars } : {}),
        ...(forks !== undefined ? { forks } : {}),
      });
    }
  }

  // Stats
  const statsObj = asRecord(root.stats) ?? {};
  const languages: LanguageStat[] = [];
  if (Array.isArray(statsObj.languages)) {
    for (let i = 0; i < Math.min(statsObj.languages.length, 8); i++) {
      const l = asRecord(statsObj.languages[i]);
      if (!l) continue;
      const lName = asString(l.name, 40);
      const pct = typeof l.percent === 'number' && Number.isFinite(l.percent)
        ? Math.max(0, Math.min(100, Math.round(l.percent)))
        : null;
      if (!lName || pct === null) continue;
      languages.push({
        name: lName,
        percent: pct,
        color: asHexColor(l.color, '#719AFF'),
      });
    }
  }

  // Activity
  const actObj = asRecord(root.activity);
  const weeksRaw = actObj?.weeks;
  const weeks: 20 | 28 | 36 =
    typeof weeksRaw === 'number' && VALID_WEEKS.has(weeksRaw as 20 | 28 | 36)
      ? (weeksRaw as 20 | 28 | 36)
      : 28;

  // Badges
  const badges: string[] = [];
  if (Array.isArray(idObj.badges)) {
    for (const rawBadge of idObj.badges) {
      if (typeof rawBadge !== 'string') continue;
      const b = rawBadge.trim().slice(0, 40);
      if (b) badges.push(b);
      if (badges.length >= 12) break;
    }
  }

  // Appearance
  const appObj = asRecord(root.appearance) ?? {};
  const realityRaw = asRecord(root.reality) ?? DEFAULT_REALITY_CONFIG;

  const validated: SharedPortfolio = {
    schemaVersion: 1,
    identity: {
      name: name || username,
      username: username || 'developer',
      role: asString(idObj.role, 120),
      location: asString(idObj.location, 80),
      company: asString(idObj.company, 80),
      website: safeWebsite,
      bio: asString(idObj.bio, 420),
      about: asOptionalString(idObj.about, 2400),
      badges: badges.length > 0 ? badges : undefined,
      avatarInitials: rawInitials || fallbackInitials,
      avatarUrl: sanitizeImageUrl(idObj.avatarUrl),
    },
    socialLinks,
    techStack,
    projects,
    stats: {
      isIllustrative: Boolean(statsObj.isIllustrative),
      repositoriesLabel: asString(statsObj.repositoriesLabel, 24, '—'),
      followersLabel: asOptionalString(statsObj.followersLabel, 24),
      followingLabel: asOptionalString(statsObj.followingLabel, 24),
      starsLabel: asOptionalString(statsObj.starsLabel, 24),
      commitsLabel: asOptionalString(statsObj.commitsLabel, 24),
      pullRequestsLabel: asOptionalString(statsObj.pullRequestsLabel, 24),
      issuesLabel: asOptionalString(statsObj.issuesLabel, 24),
      streakLabel: asOptionalString(statsObj.streakLabel, 24),
      languages,
    },
    activity: actObj
      ? {
          weeks,
          currentlyWorkingOn: asString(actObj.currentlyWorkingOn, 160),
          currentlyLearning: asString(actObj.currentlyLearning, 160),
        }
      : undefined,
    appearance: {
      themeId: asString(appObj.themeId, 64, 'aurora'),
      themeName: asString(appObj.themeName, 64, 'Aurora'),
      accentColor: asHexColor(appObj.accentColor, '#9B8AFF'),
      secondaryColor: asHexColor(appObj.secondaryColor, '#719AFF'),
      bgColor: asHexColor(appObj.bgColor, '#0B0C10'),
      surfaceColor: asHexColor(appObj.surfaceColor, '#111319'),
      isLight: Boolean(appObj.isLight),
    },
    reality: resolveRealityConfig(realityRaw as Partial<SharedPortfolio['reality']>),
  };

  return { ok: true, data: validated, byteSize: rawBytes };
}

/**
 * Clean public-viewer backend contract.
 * Phase 3A ships without Supabase; Phase 3B will provide a concrete
 * PublicPortfolioSource without modifying PublicPortfolioPage.
 */
export type PublicPortfolioFetchResult =
  | { status: 'found'; slug: string; portfolio: SharedPortfolio; updatedAt?: string }
  | { status: 'not_found'; slug: string }
  | { status: 'unpublished'; slug: string }
  | { status: 'unconfigured'; slug: string }
  | { status: 'error'; slug: string; message: string };

export interface PublicPortfolioSource {
  fetchBySlug: (slug: string, signal?: AbortSignal) => Promise<PublicPortfolioFetchResult>;
}

/**
 * Default Phase 3A loader: validates slug and returns honest `unconfigured` status
 * rather than fabricating fake portfolio data before Phase 3B connects Supabase.
 */
export const defaultPublicPortfolioSource: PublicPortfolioSource = {
  async fetchBySlug(slug: string): Promise<PublicPortfolioFetchResult> {
    if (!isValidPortfolioSlug(slug)) {
      return { status: 'not_found', slug };
    }
    return { status: 'unconfigured', slug };
  },
};
