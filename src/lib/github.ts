import type { GitHubFetchError, ProfileData } from '../types/profile';
import { getInitials, slugifyUsername } from './utils';

interface GitHubUserResponse {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface GitHubRepoResponse {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#5BA4F5',
  JavaScript: '#E5C07B',
  Rust: '#DEA584',
  Go: '#719AFF',
  Python: '#4B8BBE',
  CSS: '#6E7488',
  HTML: '#E06C75',
  Shell: '#5FD19B',
  SQL: '#56B6C2',
  Java: '#D19A66',
  C: '#A1A6B7',
  'C++': '#719AFF',
};

function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export type FetchProfileResult =
  | { ok: true; profile: ProfileData }
  | { ok: false; error: GitHubFetchError };

/**
 * Fetches real public GitHub profile and repository metadata using the free
 * unauthenticated GitHub REST API. Never mixes sample/fake data into real results.
 */
export async function fetchGitHubProfile(
  rawInput: string,
  baseProfile: ProfileData
): Promise<FetchProfileResult> {
  const username = slugifyUsername(rawInput);

  if (!username) {
    return {
      ok: false,
      error: {
        kind: 'empty',
        message: 'Enter a GitHub username to fetch profile data.',
        hint: 'Try a public handle (e.g. octocat) or edit the fields manually.',
      },
    };
  }

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (userRes.status === 404) {
      return {
        ok: false,
        error: {
          kind: 'not_found',
          message: `No public GitHub account found for “${username}”.`,
          hint: 'Check the spelling or edit your details manually.',
        },
      };
    }

    if (userRes.status === 403 || userRes.status === 429) {
      const resetHeader = userRes.headers.get('X-RateLimit-Reset');
      const resetText = resetHeader
        ? ` Resets around ${new Date(Number(resetHeader) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
        : '';
      return {
        ok: false,
        error: {
          kind: 'rate_limited',
          message: `GitHub API rate limit reached for this network.${resetText}`,
          hint: 'Edit fields manually or try again shortly — ProfileCraft keeps working offline.',
        },
      };
    }

    if (!userRes.ok) {
      return {
        ok: false,
        error: {
          kind: 'network',
          message: `Unable to load profile (HTTP ${userRes.status}).`,
          hint: 'Try again shortly or enter your details manually.',
        },
      };
    }

    const user = (await userRes.json()) as GitHubUserResponse;
    let repos: GitHubRepoResponse[] = [];

    try {
      const reposRes = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=20`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      if (reposRes.ok) {
        repos = (await reposRes.json()) as GitHubRepoResponse[];
      }
    } catch {
      // Non-fatal: continue with verified user profile fields only.
    }

    const nonForkRepos = repos
      .filter((repo) => !repo.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count);

    const langCounts = new Map<string, number>();
    for (const repo of nonForkRepos) {
      if (!repo.language) continue;
      langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
    }

    const totalLangs = Array.from(langCounts.values()).reduce((sum, n) => sum + n, 0);
    const languages =
      totalLangs > 0
        ? Array.from(langCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([name, count]) => ({
              name,
              percent: Math.max(1, Math.round((count / totalLangs) * 100)),
              color: LANGUAGE_COLORS[name] ?? '#719AFF',
            }))
        : [];

    const topProjects = nonForkRepos.slice(0, 2).map((repo) => ({
      name: repo.name,
      description: repo.description?.trim() || 'Public GitHub repository.',
      language: repo.language || 'Code',
      languageColor: (repo.language && LANGUAGE_COLORS[repo.language]) || '#719AFF',
      tag: 'Featured',
      url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
    }));

    const totalStars = nonForkRepos.reduce((sum, r) => sum + r.stargazers_count, 0);

    const displayName = user.name?.trim() || user.login;
    const company = user.company?.replace(/^@/, '').trim() || '';
    const location = user.location?.trim() || '';
    const website = user.blog?.trim() || '';
    const badgeList = [company, location, languages[0]?.name].filter(
      (item): item is string => Boolean(item)
    );

    const socialLinks = [
      {
        id: `soc-gh-${user.login}`,
        platform: 'github' as const,
        label: `@${user.login}`,
        url: user.html_url,
      },
      ...(website
        ? [
            {
              id: `soc-web-${user.login}`,
              platform: 'website' as const,
              label: website.replace(/^https?:\/\//, ''),
              url: normalizeExternalUrl(website),
            },
          ]
        : []),
    ];

    // Map detected GitHub repo languages to matching built-in techStack IDs where available.
    const detectedTechMap: Record<string, string> = {
      TypeScript: 'typescript',
      Rust: 'rust',
      Go: 'go',
      Python: 'python',
    };
    const mappedTech = languages
      .map((l) => detectedTechMap[l.name])
      .filter((id): id is string => Boolean(id));

    return {
      ok: true,
      profile: {
        name: displayName,
        username: user.login,
        role: company ? `${company}` : '',
        location,
        company,
        website,
        bio: user.bio?.trim() || '',
        about: '',
        currentlyWorkingOn: '',
        currentlyLearning: '',
        avatarInitials: getInitials(displayName),
        avatarUrl: user.avatar_url,
        badges: badgeList,
        socialLinks,
        techStack: mappedTech,
        projects: topProjects,
        customSections: [],
        stats: {
          isIllustrative: false,
          commitsLabel: '—',
          pullRequestsLabel: '—',
          issuesLabel: '—',
          repositoriesLabel: String(user.public_repos),
          streakLabel: '—',
          followersLabel: String(user.followers),
          followingLabel: String(user.following),
          starsLabel: repos.length > 0 ? String(totalStars) : undefined,
          languages,
        },
        statsConfig: {
          ...baseProfile.statsConfig,
          showCommits: false,
          showPullRequests: false,
          showIssues: false,
          showStreak: false,
          showRepos: true,
          showLanguages: languages.length > 0,
        },
        graphConfig: { ...baseProfile.graphConfig },
      },
    };
  } catch {
    return {
      ok: false,
      error: {
        kind: 'network',
        message: 'Could not reach api.github.com.',
        hint: 'Check your connection or edit your README manually below.',
      },
    };
  }
}
