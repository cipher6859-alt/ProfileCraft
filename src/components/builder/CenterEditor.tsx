import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { TECH_STACK } from '../../data/techStack';
import { fetchGitHubProfile } from '../../lib/github';
import { cn, getInitials } from '../../lib/utils';
import type {
  CustomSection,
  GitHubFetchError,
  GitHubFetchStatus,
  GraphConfig,
  ProfileData,
  SectionConfig,
  SectionId,
  SocialLink,
  SocialPlatform,
  StatsConfig,
} from '../../types/profile';
import { TechIcon } from '../ui/TechIcon';

interface CenterEditorProps {
  profile: ProfileData;
  sections: SectionConfig[];
  onUpdateProfile: (patch: Partial<ProfileData>) => void;
  onReplaceProfile: (profile: ProfileData) => void;
  onUpdateStatsConfig: (patch: Partial<StatsConfig>) => void;
  onUpdateGraphConfig: (patch: Partial<GraphConfig>) => void;
  onToggleTech: (techId: string) => void;
  onAddSocialLink: () => void;
  onUpdateSocialLink: (id: string, patch: Partial<SocialLink>) => void;
  onRemoveSocialLink: (id: string) => void;
  onAddCustomSection: (template?: { title: string; content: string }) => SectionId;
  onUpdateCustomSection: (id: string, patch: Partial<Omit<CustomSection, 'id'>>) => void;
  onRemoveCustomSection: (id: string) => void;
  onToggleSection: (id: SectionId) => void;
  onMoveSection: (id: SectionId, direction: 'up' | 'down') => void;
  onReorderSections: (sourceId: SectionId, targetId: SectionId, position: 'before' | 'after') => void;
  onNotify: (msg: string) => void;
}

const SOCIAL_PLATFORMS: Array<{ value: SocialPlatform; label: string }> = [
  { value: 'github', label: 'GitHub' },
  { value: 'website', label: 'Website' },
  { value: 'x', label: 'X / Twitter' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'email', label: 'Email' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'bluesky', label: 'Bluesky' },
  { value: 'mastodon', label: 'Mastodon' },
  { value: 'devto', label: 'Dev.to' },
];

const INPUT_CLS =
  'h-8 w-full rounded-[7px] border border-line bg-[#0B0C10] px-2.5 text-[12.5px] text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-violet focus:outline-none';

const TEXTAREA_CLS =
  'w-full rounded-[7px] border border-line bg-[#0B0C10] p-2.5 text-[12.5px] leading-relaxed text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-violet focus:outline-none resize-y';

export function CenterEditor({
  profile,
  sections,
  onUpdateProfile,
  onReplaceProfile,
  onUpdateStatsConfig,
  onUpdateGraphConfig,
  onToggleTech,
  onAddSocialLink,
  onUpdateSocialLink,
  onRemoveSocialLink,
  onAddCustomSection,
  onUpdateCustomSection,
  onRemoveCustomSection,
  onToggleSection,
  onMoveSection,
  onReorderSections,
  onNotify,
}: CenterEditorProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    header: true,
    intro: true,
    about: true,
    socials: true,
    stack: true,
    stats: false,
    activity: false,
    badges: false,
    projects: false,
  });

  const [draggedId, setDraggedId] = useState<SectionId | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: SectionId; position: 'before' | 'after' } | null>(null);
  const [stackQuery, setStackQuery] = useState('');
  const [ghHandle, setGhHandle] = useState('');
  const [ghStatus, setGhStatus] = useState<GitHubFetchStatus>('idle');
  const [ghError, setGhError] = useState<GitHubFetchError | null>(null);
  const [badgesDraft, setBadgesDraft] = useState(() => profile.badges.join(', '));

  useEffect(() => {
    const joined = profile.badges.join(', ');
    setBadgesDraft((current) => {
      const normalizedCurrent = current
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ');
      return normalizedCurrent === joined ? current : joined;
    });
  }, [profile.badges]);

  const toggleExpand = (id: SectionId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGitHubImport = async (event: React.FormEvent) => {
    event.preventDefault();
    setGhStatus('loading');
    setGhError(null);
    const result = await fetchGitHubProfile(ghHandle, profile);
    if (result.ok) {
      setGhStatus('success');
      onReplaceProfile(result.profile);
      onNotify(`Imported @${result.profile.username} from GitHub`);
    } else {
      setGhStatus('error');
      setGhError(result.error);
    }
  };

  const handleAddCustom = () => {
    const newKey = onAddCustomSection();
    setExpanded((prev) => ({ ...prev, [newKey]: true }));
    onNotify('Added custom Markdown section');
  };

  const filteredTech = stackQuery.trim()
    ? TECH_STACK.filter(
        (t) =>
          t.label.toLowerCase().includes(stackQuery.trim().toLowerCase()) ||
          t.category.toLowerCase().includes(stackQuery.trim().toLowerCase())
      )
    : TECH_STACK;

  const renderSectionFields = (section: SectionConfig) => {
    if (section.id.startsWith('custom:')) {
      const cid = section.id.slice('custom:'.length);
      const custom = profile.customSections.find((item) => item.id === cid);
      if (!custom) return null;
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-ink-muted">Section title</label>
            <input
              type="text"
              value={custom.title}
              onChange={(e) => onUpdateCustomSection(cid, { title: e.target.value })}
              placeholder="e.g. Recent Writing"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[11px] font-medium text-ink-muted">Content (Markdown)</label>
              <span className="font-mono text-[10px] text-ink-muted">
                **bold** · `code` · [link](url) · - list
              </span>
            </div>
            <textarea
              rows={4}
              value={custom.content}
              onChange={(e) => onUpdateCustomSection(cid, { content: e.target.value })}
              placeholder="- [Post title](https://example.com) — short summary"
              className={cn(TEXTAREA_CLS, 'font-mono text-[12px]')}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                onRemoveCustomSection(cid);
                onNotify('Removed custom section');
              }}
              className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11.5px] text-ink-muted transition-colors hover:bg-[#1D1418] hover:text-[#F3B2BE]"
            >
              <Trash2 className="h-3 w-3" />
              Remove section
            </button>
          </div>
        </div>
      );
    }

    switch (section.id) {
      case 'header':
        return (
          <div className="space-y-3">
            {/* Inline GitHub API importer */}
            <form onSubmit={handleGitHubImport} className="flex items-center gap-2 rounded-[8px] border border-line-subtle bg-[#0B0C10]/80 p-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={ghHandle}
                  onChange={(e) => {
                    setGhHandle(e.target.value);
                    if (ghStatus === 'error') setGhStatus('idle');
                  }}
                  placeholder="Import GitHub handle (optional)"
                  aria-label="Import GitHub username"
                  className="h-7 w-full rounded-[6px] border border-transparent bg-transparent pl-7 pr-2 font-mono text-[11.5px] text-ink-primary placeholder:text-ink-muted focus:border-line focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={ghStatus === 'loading'}
                className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-line bg-surface px-2.5 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary disabled:opacity-50"
              >
                {ghStatus === 'loading' ? (
                  <Loader2 className="h-3 w-3 animate-spin text-accent-violet" />
                ) : (
                  'Fetch'
                )}
              </button>
            </form>
            {ghStatus === 'loading' && (
              <div className="space-y-2 rounded-[7px] border border-line-subtle bg-[#0B0C10]/70 p-2.5">
                <div className="h-2.5 w-1/2 animate-pulse rounded bg-line" />
                <div className="h-2 w-1/3 animate-pulse rounded bg-line-subtle" />
              </div>
            )}
            {ghStatus === 'error' && ghError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[7px] border border-[#4A2E35] bg-[#1D1418] px-2.5 py-2 text-[11.5px] text-[#F3B2BE]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div>
                  <p className="font-medium">{ghError.message}</p>
                  <p className="mt-0.5 text-ink-muted">{ghError.hint}</p>
                </div>
              </div>
            )}
            {ghStatus === 'success' && (
              <div className="flex items-center gap-2 rounded-[7px] border border-accent-violet/30 bg-accent-violet/[0.08] px-2.5 py-1.5 text-[11.5px] text-ink-primary">
                <Check className="h-3.5 w-3.5 shrink-0 text-accent-violet" />
                <span className="truncate">
                  Loaded public profile <span className="font-mono">@{profile.username}</span> from GitHub API
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">Profile name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    onUpdateProfile({
                      name: e.target.value,
                      avatarInitials: getInitials(e.target.value),
                    })
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">GitHub username</label>
                <input
                  type="text"
                  value={profile.username}
                  onChange={(e) => onUpdateProfile({ username: e.target.value })}
                  className={cn(INPUT_CLS, 'font-mono')}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">Role / headline</label>
                <input
                  type="text"
                  value={profile.role}
                  onChange={(e) => onUpdateProfile({ role: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => onUpdateProfile({ location: e.target.value })}
                  placeholder="Seattle, WA"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </div>
        );

      case 'intro':
        return (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-ink-muted">Introduction</label>
              <textarea
                rows={2}
                value={profile.bio}
                onChange={(e) => onUpdateProfile({ bio: e.target.value })}
                placeholder="One or two crisp lines about what you build."
                className={TEXTAREA_CLS}
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">Currently building</label>
                <input
                  type="text"
                  value={profile.currentlyWorkingOn}
                  onChange={(e) => onUpdateProfile({ currentlyWorkingOn: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">Currently exploring</label>
                <input
                  type="text"
                  value={profile.currentlyLearning}
                  onChange={(e) => onUpdateProfile({ currentlyLearning: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[11px] font-medium text-ink-muted">About (Markdown)</label>
              <span className="font-mono text-[10px] text-ink-muted">Renders live on right</span>
            </div>
            <textarea
              rows={5}
              value={profile.about}
              onChange={(e) => onUpdateProfile({ about: e.target.value })}
              placeholder="Write about your focus, experience, or engineering values..."
              className={cn(TEXTAREA_CLS, 'font-mono text-[12px]')}
            />
          </div>
        );

      case 'badges':
        return (
          <div>
            <label className="mb-1 block text-[11px] font-medium text-ink-muted">
              Status badges (comma separated)
            </label>
            <input
              type="text"
              value={badgesDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setBadgesDraft(raw);
                onUpdateProfile({
                  badges: raw
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                });
              }}
              placeholder="Staff Engineer, Open Source, TypeScript"
              className={INPUT_CLS}
            />
          </div>
        );

      case 'socials':
        return (
          <div className="space-y-2.5">
            {profile.socialLinks.map((link) => (
              <div key={link.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
                <select
                  value={link.platform}
                  onChange={(e) =>
                    onUpdateSocialLink(link.id, { platform: e.target.value as SocialPlatform })
                  }
                  aria-label="Social platform"
                  className="sm:col-span-3 h-8 rounded-[7px] border border-line bg-[#0B0C10] px-2 text-[12px] text-ink-primary focus:border-accent-violet focus:outline-none"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => onUpdateSocialLink(link.id, { label: e.target.value })}
                  placeholder="Label"
                  className={cn(INPUT_CLS, 'sm:col-span-3')}
                />
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => onUpdateSocialLink(link.id, { url: e.target.value })}
                  placeholder="https://..."
                  className={cn(INPUT_CLS, 'sm:col-span-5 font-mono text-[11.5px]')}
                />
                <button
                  type="button"
                  onClick={() => onRemoveSocialLink(link.id)}
                  aria-label={`Remove ${link.label}`}
                  className="sm:col-span-1 flex h-8 w-full sm:w-8 items-center justify-center rounded-[7px] text-ink-muted transition-colors hover:bg-[#1D1418] hover:text-[#F3B2BE]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={onAddSocialLink}
              className="inline-flex h-7 items-center gap-1.5 rounded-[7px] border border-dashed border-line-strong px-2.5 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-accent-violet/60 hover:text-ink-primary"
            >
              <Plus className="h-3 w-3 text-accent-violet" />
              Add social link
            </button>
          </div>
        );

      case 'stack':
        return (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={stackQuery}
                onChange={(e) => setStackQuery(e.target.value)}
                placeholder="Filter languages & tools..."
                className={cn(INPUT_CLS, 'pl-7')}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filteredTech.map((tech) => {
                const selected = profile.techStack.includes(tech.id);
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => onToggleTech(tech.id)}
                    aria-pressed={selected}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-1 text-[11.5px] font-medium transition-colors',
                      selected
                        ? 'border-accent-violet/55 bg-accent-violet/[0.12] text-ink-primary'
                        : 'border-line bg-[#0B0C10] text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                    )}
                  >
                    <TechIcon id={tech.id} className="h-3 w-3 shrink-0" />
                    <span>{tech.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'projects':
        return (
          <div className="space-y-3">
            {profile.projects.map((project, idx) => (
              <div
                key={`${project.name}-${idx}`}
                className="space-y-2 rounded-[8px] border border-line-subtle bg-[#0B0C10]/70 p-2.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={project.name}
                    onChange={(e) => {
                      const next = [...profile.projects];
                      next[idx] = { ...next[idx], name: e.target.value };
                      onUpdateProfile({ projects: next });
                    }}
                    placeholder="Repository name"
                    className={cn(INPUT_CLS, 'font-mono')}
                  />
                  <input
                    type="text"
                    value={project.language}
                    onChange={(e) => {
                      const next = [...profile.projects];
                      next[idx] = { ...next[idx], language: e.target.value };
                      onUpdateProfile({ projects: next });
                    }}
                    placeholder="Language"
                    className={INPUT_CLS}
                  />
                </div>
                <input
                  type="text"
                  value={project.description}
                  onChange={(e) => {
                    const next = [...profile.projects];
                    next[idx] = { ...next[idx], description: e.target.value };
                    onUpdateProfile({ projects: next });
                  }}
                  placeholder="Short description"
                  className={INPUT_CLS}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={project.url}
                    onChange={(e) => {
                      const next = [...profile.projects];
                      next[idx] = { ...next[idx], url: e.target.value };
                      onUpdateProfile({ projects: next });
                    }}
                    placeholder="https://github.com/user/repo"
                    className={cn(INPUT_CLS, 'font-mono text-[11px]')}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = profile.projects.filter((_, pIdx) => pIdx !== idx);
                      onUpdateProfile({ projects: next });
                    }}
                    aria-label="Remove project"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-ink-muted hover:bg-[#1D1418] hover:text-[#F3B2BE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({
                  projects: [
                    ...profile.projects,
                    {
                      name: 'new-project',
                      description: 'Short description of what this repository solves.',
                      language: 'TypeScript',
                      languageColor: '#719AFF',
                      tag: 'Open Source',
                      url: `https://github.com/${profile.username || 'user'}/new-project`,
                    },
                  ],
                })
              }
              className="inline-flex h-7 items-center gap-1.5 rounded-[7px] border border-dashed border-line-strong px-2.5 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-accent-violet/60 hover:text-ink-primary"
            >
              <Plus className="h-3 w-3 text-accent-violet" />
              Add repository
            </button>
          </div>
        );

      case 'stats': {
        const cfg = profile.statsConfig;
        const isLiveUser = !profile.stats.isIllustrative;
        const toggles: Array<{ key: keyof StatsConfig; label: string }> = isLiveUser
          ? [
              { key: 'showRepos', label: 'Public repos' },
              { key: 'showLanguages', label: 'Languages bar' },
            ]
          : [
              { key: 'showCommits', label: 'Commits' },
              { key: 'showPullRequests', label: 'PRs merged' },
              { key: 'showIssues', label: 'Issues' },
              { key: 'showRepos', label: 'Public repos' },
              { key: 'showStreak', label: 'Streak' },
              { key: 'showLanguages', label: 'Languages bar' },
            ];
        return (
          <div className="space-y-3">
            {isLiveUser && (
              <p className="text-[11.5px] leading-relaxed text-ink-muted">
                Unauthenticated GitHub API returns public repositories, followers, and repo
                languages. Exported Markdown embeds live SVG stat cards for full commit history.
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {toggles.map((item) => {
                const active = Boolean(cfg[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onUpdateStatsConfig({ [item.key]: !active })}
                    aria-pressed={active}
                    className={cn(
                      'rounded-[6px] border px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                      active
                        ? 'border-accent-violet/55 bg-accent-violet/[0.12] text-ink-primary'
                        : 'border-line bg-[#0B0C10] text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[11.5px] text-ink-muted">Presentation</span>
              <div className="inline-flex rounded-[6px] border border-line bg-[#0B0C10] p-0.5">
                {(['cards', 'compact', 'minimal'] as const).map((layout) => (
                  <button
                    key={layout}
                    type="button"
                    onClick={() => onUpdateStatsConfig({ layout })}
                    className={cn(
                      'rounded-[4px] px-2.5 py-1 text-[11px] font-medium capitalize transition-colors',
                      cfg.layout === layout
                        ? 'bg-surface-elevated text-ink-primary'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    {layout}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'activity': {
        const gcfg = profile.graphConfig;
        return (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] text-ink-muted">Range</span>
              <div className="inline-flex rounded-[6px] border border-line bg-[#0B0C10] p-0.5">
                {([20, 28, 36] as const).map((weeks) => (
                  <button
                    key={weeks}
                    type="button"
                    onClick={() => onUpdateGraphConfig({ weeks })}
                    className={cn(
                      'rounded-[4px] px-2 py-0.5 font-mono text-[11px] transition-colors',
                      gcfg.weeks === weeks
                        ? 'bg-surface-elevated text-ink-primary'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    {weeks}w
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11.5px] text-ink-muted">Style</span>
              <div className="inline-flex rounded-[6px] border border-line bg-[#0B0C10] p-0.5">
                {(['rounded', 'grid'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onUpdateGraphConfig({ style })}
                    className={cn(
                      'rounded-[4px] px-2 py-0.5 text-[11px] capitalize transition-colors',
                      gcfg.style === style
                        ? 'bg-surface-elevated text-ink-primary'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUpdateGraphConfig({ showLegend: !gcfg.showLegend })}
              className={cn(
                'rounded-[6px] border px-2.5 py-1 text-[11px] font-medium transition-colors',
                gcfg.showLegend
                  ? 'border-accent-violet/55 bg-accent-violet/[0.12] text-ink-primary'
                  : 'border-line bg-[#0B0C10] text-ink-muted'
              )}
            >
              Legend: {gcfg.showLegend ? 'On' : 'Off'}
            </button>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pc-scrollbar bg-canvas">
      <div className="mx-auto max-w-[740px] px-4 py-6 sm:px-7 sm:py-8">
        {/* Document header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
              Profile Builder
            </div>
            <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
              {profile.name || 'Untitled Profile'}
            </h1>
            <p className="mt-1 text-[12.5px] text-ink-secondary">
              Drag sections by their handle to reorder. Changes sync live to your README preview.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddCustom}
            className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-surface px-3 text-[12px] font-medium text-ink-primary transition-colors hover:border-accent-violet/60 hover:text-accent-violet"
          >
            <Plus className="h-3.5 w-3.5 text-accent-violet" />
            Add custom section
          </button>
        </div>

        {/* Draggable sections stack */}
        <div className="mt-5 space-y-2.5">
          {sections.map((section, idx) => {
            const isOpen = Boolean(expanded[section.id]);
            const isDragging = draggedId === section.id;
            const showDropBefore =
              dropTarget?.id === section.id && dropTarget.position === 'before' && draggedId !== section.id;
            const showDropAfter =
              dropTarget?.id === section.id && dropTarget.position === 'after' && draggedId !== section.id;

            return (
              <div
                key={section.id}
                draggable
                onDragStart={(e) => {
                  setDraggedId(section.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', section.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  const rect = e.currentTarget.getBoundingClientRect();
                  const mid = rect.top + rect.height / 2;
                  const position: 'before' | 'after' = e.clientY < mid ? 'before' : 'after';
                  if (
                    dropTarget?.id !== section.id ||
                    dropTarget?.position !== position
                  ) {
                    setDropTarget({ id: section.id, position });
                  }
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDropTarget((prev) => (prev?.id === section.id ? null : prev));
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const sourceId = (e.dataTransfer.getData('text/plain') || draggedId) as SectionId;
                  if (sourceId && sourceId !== section.id) {
                    onReorderSections(sourceId, section.id, dropTarget?.position ?? 'before');
                  }
                  setDraggedId(null);
                  setDropTarget(null);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDropTarget(null);
                }}
                className={cn(
                  'relative rounded-[10px] border transition-all duration-150',
                  isDragging ? 'opacity-45 border-accent-violet/60' : '',
                  section.enabled
                    ? 'border-line bg-surface hover:border-line-strong'
                    : 'border-line-subtle bg-surface/40 opacity-75'
                )}
              >
                {showDropBefore && (
                  <div className="pointer-events-none absolute -top-[6px] left-2 right-2 h-[2px] rounded-full bg-accent-violet" />
                )}
                {showDropAfter && (
                  <div className="pointer-events-none absolute -bottom-[6px] left-2 right-2 h-[2px] rounded-full bg-accent-violet" />
                )}

                {/* Block header row */}
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span
                      title="Drag to reorder"
                      className="flex h-6 w-5 shrink-0 cursor-grab items-center justify-center text-ink-muted hover:text-ink-primary active:cursor-grabbing"
                    >
                      <GripVertical className="h-3.5 w-3.5" />
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleExpand(section.id)}
                      className="flex flex-1 items-center gap-2 min-w-0 text-left"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      )}
                      <span className="truncate text-[13px] font-medium text-ink-primary">
                        {section.label}
                      </span>
                      {section.custom && (
                        <span className="rounded-[4px] border border-accent-violet/30 bg-accent-violet/[0.08] px-1.5 py-0.5 font-mono text-[9.5px] text-accent-violet">
                          custom
                        </span>
                      )}
                      {!isOpen && (
                        <span className="hidden sm:inline truncate text-[11.5px] text-ink-muted">
                          {section.description}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveSection(section.id, 'up')}
                      aria-label={`Move ${section.label} up`}
                      className="flex h-6 w-6 items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-25 disabled:pointer-events-none"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => onMoveSection(section.id, 'down')}
                      aria-label={`Move ${section.label} down`}
                      className="flex h-6 w-6 items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-25 disabled:pointer-events-none"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSection(section.id)}
                      aria-label={section.enabled ? `Hide ${section.label}` : `Show ${section.label}`}
                      aria-pressed={section.enabled}
                      className="ml-1 flex h-6 w-6 items-center justify-center rounded-[5px] border border-line bg-[#0B0C10] text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary"
                    >
                      {section.enabled ? (
                        <Eye className="h-3.5 w-3.5 text-accent-violet" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded controls */}
                {isOpen && (
                  <div className="border-t border-line-subtle px-4 py-3.5 bg-surface/60 rounded-b-[10px]">
                    {renderSectionFields(section)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom quick add action */}
        <div className="mt-4">
          <button
            type="button"
            onClick={handleAddCustom}
            className="flex w-full items-center justify-center gap-1.5 rounded-[9px] border border-dashed border-line py-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-accent-violet/55 hover:bg-surface/40 hover:text-ink-primary"
          >
            <Plus className="h-3.5 w-3.5 text-accent-violet" />
            Add custom Markdown section
          </button>
        </div>
      </div>
    </div>
  );
}
