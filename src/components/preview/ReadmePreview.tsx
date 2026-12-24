import { useEffect, useState } from 'react';
import {
  ExternalLink,
  GitBranch,
  Globe,
  Link2,
  Mail,
  MapPin,
} from 'lucide-react';
import { TECH_MAP } from '../../data/techStack';
import { getThemeById } from '../../data/themes';
import { MarkdownContent } from '../../lib/renderMarkdown';
import { cn } from '../../lib/utils';
import type {
  BadgeStyle,
  BuiltInSectionId,
  LayoutDensity,
  ProfileData,
  SectionConfig,
  SectionId,
  SocialPlatform,
  ThemePreset,
} from '../../types/profile';
import { TechIcon } from '../ui/TechIcon';
import { ContributionGrid } from './ContributionGrid';
import { ThemeBanner } from './ThemeBanner';

interface ReadmePreviewProps {
  profile: ProfileData;
  themeId: string;
  customThemes?: ThemePreset[];
  badgeStyle?: BadgeStyle;
  density?: LayoutDensity;
  accentOverride?: string | null;
  sections?: SectionConfig[];
  variant?: 'hero' | 'full' | 'mini';
  mobile?: boolean;
  showChrome?: boolean;
  showBanner?: boolean;
  showAttribution?: boolean;
  className?: string;
}

const DEFAULT_ORDER: SectionId[] = [
  'header',
  'intro',
  'badges',
  'stack',
  'projects',
  'stats',
  'activity',
];

function getSocialIcon(platform: SocialPlatform) {
  switch (platform) {
    case 'email':
      return Mail;
    case 'website':
      return Globe;
    default:
      return Link2;
  }
}

export function ReadmePreview({
  profile,
  themeId,
  customThemes = [],
  badgeStyle,
  density = 'comfortable',
  accentOverride = null,
  sections,
  variant = 'full',
  mobile = false,
  showChrome = true,
  showBanner = true,
  showAttribution = true,
  className,
}: ReadmePreviewProps) {
  const theme = getThemeById(themeId, customThemes);
  const tokens = theme.tokens;
  const accent = accentOverride ?? tokens.accent;
  const isCentered = theme.markdown.alignment === 'center';
  const shouldShowBanner =
    showBanner && (variant === 'mini' || theme.markdown.includeBannerSvg || theme.markdown.headerStyle === 'terminal');
  const effectiveBadgeStyle = badgeStyle ?? theme.recommendedBadgeStyle;
  const isMono = tokens.fontMode === 'mono';
  const isMini = variant === 'mini';
  const isHero = variant === 'hero';
  const isCompact = density === 'compact' || isHero || mobile;
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  const activeSections: SectionId[] = sections
    ? sections.filter((s) => s.enabled).map((s) => s.id)
    : DEFAULT_ORDER;

  const badgeStyles: React.CSSProperties =
    effectiveBadgeStyle === 'outline'
      ? {
          backgroundColor: 'transparent',
          borderColor: accent,
          color: tokens.isLight ? tokens.textPrimary : accent,
          borderRadius: '6px',
        }
      : effectiveBadgeStyle === 'flat'
        ? {
            backgroundColor: tokens.badgeBg,
            borderColor: tokens.badgeBorder,
            color: tokens.badgeText,
            borderRadius: '4px',
          }
        : {
            backgroundColor: tokens.surfaceAlt,
            borderColor: tokens.border,
            color: tokens.badgeText,
            borderRadius: '6px',
          };

  const sectionSpacing = isMini
    ? 'gap-3'
    : isHero
      ? 'gap-3'
      : mobile
        ? 'gap-3.5'
        : isCompact
          ? 'gap-4'
          : 'gap-5';

  const renderBuiltIn = (id: BuiltInSectionId) => {
    switch (id) {
      case 'header':
        return (
          <div
            key="header"
            className={cn(
              'flex gap-3',
              isCentered && !isMini
                ? 'flex-col items-center text-center'
                : 'items-start justify-between'
            )}
          >
            <div
              className={cn(
                'flex items-center gap-3 min-w-0',
                isCentered && !isMini && 'flex-col gap-2'
              )}
            >
              {profile.avatarUrl && !avatarFailed && !isMini ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  onError={() => setAvatarFailed(true)}
                  className={cn(
                    'shrink-0 rounded-[9px] object-cover border',
                    isCompact ? 'h-10 w-10' : 'h-11 w-11',
                    shouldShowBanner && isCentered && '-mt-7 shadow-layer'
                  )}
                  style={{ borderColor: tokens.border }}
                />
              ) : (
                <div
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-[9px] border font-semibold tracking-[-0.02em]',
                    isMini
                      ? 'h-6 w-6 text-[9px] -mt-5 relative z-10'
                      : isCompact
                        ? 'h-10 w-10 text-[13px]'
                        : 'h-11 w-11 text-[14px]',
                    shouldShowBanner && isCentered && !isMini && '-mt-7 relative z-10 shadow-layer'
                  )}
                  style={{
                    backgroundColor: tokens.bg,
                    borderColor: accent,
                    color: accent,
                  }}
                >
                  {profile.avatarInitials}
                </div>
              )}
              <div className="min-w-0">
                <div
                  className={cn(
                    'flex items-center gap-2 flex-wrap',
                    isCentered && !isMini && 'justify-center'
                  )}
                >
                  <h4
                    className={cn(
                      'truncate font-semibold tracking-[-0.025em]',
                      isMini ? 'text-[11px]' : mobile ? 'text-[16px]' : isCompact ? 'text-[17px]' : 'text-[19px]'
                    )}
                    style={{ color: tokens.textPrimary }}
                  >
                    {profile.name || profile.username}
                  </h4>
                  {!isMini && (
                    <span className="font-mono text-[11px]" style={{ color: tokens.textMuted }}>
                      @{profile.username}
                    </span>
                  )}
                </div>
                <p
                  className={cn('truncate', isMini ? 'text-[8.5px]' : 'text-[12.5px] mt-0.5')}
                  style={{ color: tokens.textSecondary }}
                >
                  {profile.role}
                </p>
              </div>
            </div>

            {!isMini && !mobile && !isCentered && profile.location && (
              <span
                className="hidden sm:inline-flex shrink-0 items-center gap-1 text-[11.5px]"
                style={{ color: tokens.textMuted }}
              >
                <MapPin className="h-3 w-3" />
                {profile.location}
              </span>
            )}
          </div>
        );

      case 'intro':
        if (!profile.bio && !profile.currentlyWorkingOn && !profile.currentlyLearning) return null;
        return (
          <div
            key="intro"
            className={cn('border-t', isMini ? 'pt-2.5' : 'pt-3.5')}
            style={{ borderColor: tokens.border }}
          >
            {profile.bio && (
              <MarkdownContent
                source={profile.bio}
                textColor={tokens.textSecondary}
                headingColor={tokens.textPrimary}
                mutedColor={tokens.textMuted}
                accentColor={accent}
                borderColor={tokens.border}
                surfaceColor={tokens.surface}
                compact={isMini || isCompact}
              />
            )}
            {!isMini && (profile.currentlyWorkingOn || profile.currentlyLearning) && (
              <div className="mt-2.5 space-y-1.5">
                {profile.currentlyWorkingOn && (
                  <p className="flex items-start gap-2 text-[12px]" style={{ color: tokens.textMuted }}>
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span>
                      <span style={{ color: tokens.textPrimary }} className="font-medium">
                        Building:
                      </span>{' '}
                      {profile.currentlyWorkingOn}
                    </span>
                  </p>
                )}
                {!isHero && profile.currentlyLearning && (
                  <p className="flex items-start gap-2 text-[12px]" style={{ color: tokens.textMuted }}>
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: tokens.accentSecondary }}
                    />
                    <span>
                      <span style={{ color: tokens.textPrimary }} className="font-medium">
                        Exploring:
                      </span>{' '}
                      {profile.currentlyLearning}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        );

      case 'about':
        if (isMini || !profile.about.trim()) return null;
        return (
          <div key="about">
            <div
              className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
              style={{ color: tokens.textMuted }}
            >
              About
            </div>
            <MarkdownContent
              source={profile.about}
              textColor={tokens.textSecondary}
              headingColor={tokens.textPrimary}
              mutedColor={tokens.textMuted}
              accentColor={accent}
              borderColor={tokens.border}
              surfaceColor={tokens.surface}
              compact={mobile || isCompact}
            />
          </div>
        );

      case 'badges':
        if (profile.badges.length === 0) return null;
        return (
          <div key="badges" className="flex flex-wrap gap-1.5">
            {profile.badges.slice(0, isMini ? 3 : 6).map((label) => (
              <span
                key={label}
                className={cn(
                  'inline-flex items-center gap-1.5 border font-medium leading-none transition-colors duration-200',
                  isMini ? 'px-1.5 py-1 text-[8.5px]' : 'px-2.5 py-1.5 text-[11px]'
                )}
                style={badgeStyles}
              >
                <span className="h-1 w-1 rounded-full" style={{ backgroundColor: accent }} />
                {label}
              </span>
            ))}
          </div>
        );

      case 'socials':
        if (isMini || !profile.socialLinks || profile.socialLinks.length === 0) return null;
        return (
          <div key="socials" className="flex flex-wrap gap-1.5">
            {profile.socialLinks
              .filter((l) => l.url.trim().length > 0)
              .map((link) => {
                const Icon = getSocialIcon(link.platform);
                const safeUrl = /^(https?:|mailto:)/i.test(link.url.trim())
                  ? link.url.trim()
                  : `https://${link.url.trim()}`;
                return (
                  <a
                    key={link.id}
                    href={safeUrl}
                    target={safeUrl.startsWith('http') ? '_blank' : undefined}
                    rel={safeUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1 text-[11.5px] font-medium transition-opacity hover:opacity-80"
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      color: tokens.textPrimary,
                    }}
                  >
                    <Icon className="h-3 w-3" style={{ color: accent }} />
                    <span>{link.label || link.platform}</span>
                  </a>
                );
              })}
          </div>
        );

      case 'stack': {
        const items = profile.techStack
          .map((id) => TECH_MAP.get(id))
          .filter((item): item is NonNullable<typeof item> => Boolean(item));
        if (items.length === 0) return null;

        return (
          <div key="stack">
            {!isMini && (
              <div
                className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
                style={{ color: tokens.textMuted }}
              >
                Stack
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {items.slice(0, isMini ? 5 : isHero ? 6 : 16).map((tech) => (
                <span
                  key={tech.id}
                  className={cn(
                    'inline-flex items-center border transition-colors duration-200',
                    isMini
                      ? 'gap-1 rounded-[5px] px-1.5 py-0.5 text-[8.5px]'
                      : isHero
                        ? 'gap-1.5 rounded-[6px] px-2 py-1 text-[11px] font-medium'
                        : 'gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium'
                  )}
                  style={{
                    backgroundColor: tokens.surface,
                    borderColor: tokens.border,
                    color: tokens.textPrimary,
                  }}
                >
                  <TechIcon
                    id={tech.id}
                    className={isMini ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'}
                    color={
                      tech.id === 'typescript' && !tokens.isLight
                        ? '#5BA4F5'
                        : tokens.isLight && tech.id === 'nextjs'
                          ? '#16181D'
                          : tech.color
                    }
                  />
                  {!isMini && <span>{tech.label}</span>}
                </span>
              ))}
            </div>
          </div>
        );
      }

      case 'projects':
        if (isMini || profile.projects.length === 0) return null;
        return (
          <div key="projects">
            <div
              className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
              style={{ color: tokens.textMuted }}
            >
              Selected Work
            </div>
            <div className={cn('grid gap-2', mobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
              {profile.projects.slice(0, 2).map((project) => (
                <div
                  key={project.name}
                  className="rounded-[8px] border p-3 transition-colors duration-150"
                  style={{
                    backgroundColor: tokens.surface,
                    borderColor: tokens.border,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium"
                      style={{ color: accent }}
                    >
                      <GitBranch className="h-3 w-3 opacity-80" />
                      {project.name}
                    </span>
                    <ExternalLink className="h-3 w-3 opacity-40" style={{ color: tokens.textMuted }} />
                  </div>
                  <p
                    className="mt-1.5 text-[11.5px] leading-relaxed line-clamp-2"
                    style={{ color: tokens.textSecondary }}
                  >
                    {project.description}
                  </p>
                  <div
                    className="mt-2.5 flex items-center gap-2 text-[10.5px]"
                    style={{ color: tokens.textMuted }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: project.languageColor }}
                      />
                      {project.language}
                    </span>
                    <span>·</span>
                    <span>{project.tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'stats': {
        const cfg = profile.statsConfig;
        const candidateMetrics = profile.stats.isIllustrative
          ? [
              cfg.showCommits && { label: 'Commits', value: profile.stats.commitsLabel },
              cfg.showPullRequests && { label: 'PRs merged', value: profile.stats.pullRequestsLabel },
              cfg.showIssues && { label: 'Issues', value: profile.stats.issuesLabel },
              cfg.showRepos && { label: 'Public repos', value: profile.stats.repositoriesLabel },
              cfg.showStreak && { label: 'Streak', value: profile.stats.streakLabel },
            ]
          : [
              cfg.showRepos && { label: 'Public repos', value: profile.stats.repositoriesLabel },
              { label: 'Followers', value: profile.stats.followersLabel ?? '—' },
              { label: 'Primary lang', value: profile.stats.languages[0]?.name ?? '—' },
              { label: 'Source', value: 'GitHub API' },
            ];

        const metrics = candidateMetrics.filter(
          (item): item is { label: string; value: string } => Boolean(item)
        );

        const isMinimalLayout = cfg.layout === 'minimal';
        const isCompactLayout = cfg.layout === 'compact';

        return (
          <div key="stats">
            {!isMini && (
              <div className="mb-2 flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[10.5px] uppercase tracking-[0.08em]"
                  style={{ color: tokens.textMuted }}
                >
                  GitHub Statistics
                </span>
                {showAttribution && profile.stats.isIllustrative && (
                  <span className="font-mono text-[10px]" style={{ color: tokens.textMuted }}>
                    Sample preview
                  </span>
                )}
              </div>
            )}
            <div
              className={cn(
                'overflow-hidden rounded-[8px]',
                !isMinimalLayout && 'border',
                isMini ? 'p-2' : isCompactLayout ? 'px-3 py-2.5' : isMinimalLayout ? 'py-1' : 'p-3'
              )}
              style={{
                backgroundColor: isMinimalLayout ? 'transparent' : tokens.surface,
                borderColor: tokens.border,
              }}
            >
              {metrics.length > 0 && (
                <div
                  className={cn(
                    'grid gap-2',
                    isMini
                      ? 'grid-cols-3'
                      : mobile
                        ? 'grid-cols-2'
                        : metrics.length <= 2
                          ? 'grid-cols-2'
                          : metrics.length === 3
                            ? 'grid-cols-3'
                            : 'grid-cols-2 sm:grid-cols-4'
                  )}
                >
                  {metrics.slice(0, isMini ? 3 : 5).map((metric) => (
                    <div key={metric.label} className="min-w-0">
                      <div
                        className={cn(
                          'font-semibold tabular-nums tracking-[-0.02em] truncate',
                          isMini ? 'text-[10.5px]' : isCompactLayout ? 'text-[13.5px]' : 'text-[15px]'
                        )}
                        style={{ color: tokens.textPrimary }}
                      >
                        {metric.value}
                      </div>
                      <div
                        className={cn('truncate', isMini ? 'text-[7.5px]' : 'text-[10.5px] mt-0.5')}
                        style={{ color: tokens.textMuted }}
                      >
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cfg.showLanguages && profile.stats.languages.length > 0 && (
                <>
                  <div
                    className={cn('flex w-full overflow-hidden rounded-[4px]', isMini ? 'mt-2 h-1.5' : 'mt-3 h-1.5')}
                    style={{ backgroundColor: tokens.surfaceAlt }}
                  >
                    {profile.stats.languages.map((lang, idx) => (
                      <div
                        key={lang.name}
                        style={{
                          width: `${lang.percent}%`,
                          backgroundColor: idx === 0 ? accent : lang.color,
                        }}
                        title={`${lang.name} ${lang.percent}%`}
                      />
                    ))}
                  </div>
                  {!isMini && (
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                      {profile.stats.languages.map((lang, idx) => (
                        <span
                          key={lang.name}
                          className="inline-flex items-center gap-1.5 text-[10.5px]"
                          style={{ color: tokens.textSecondary }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: idx === 0 ? accent : lang.color }}
                          />
                          {lang.name}
                          <span style={{ color: tokens.textMuted }} className="tabular-nums">
                            {lang.percent}%
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
              {cfg.showLanguages && profile.stats.languages.length === 0 && !isMini && (
                <p className="mt-2.5 text-[11px]" style={{ color: tokens.textMuted }}>
                  No public language metadata found in recent repositories.
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'activity': {
        const gcfg = profile.graphConfig;
        const weeks = isMini ? 20 : isHero ? 36 : mobile ? Math.min(gcfg.weeks, 20) : gcfg.weeks;
        return (
          <div key="activity">
            {!isMini && (
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="font-mono text-[10.5px] uppercase tracking-[0.08em]"
                    style={{ color: tokens.textMuted }}
                  >
                    Contribution Graph
                  </span>
                  {!profile.stats.isIllustrative && (
                    <span className="font-mono text-[9.5px]" style={{ color: tokens.textMuted }}>
                      (layout preview)
                    </span>
                  )}
                </span>
                {gcfg.showLegend && (
                  <span className="inline-flex items-center gap-1 text-[10px]" style={{ color: tokens.textMuted }}>
                    <span>Less</span>
                    {tokens.heatmap.map((shade, idx) => (
                      <span
                        key={idx}
                        className={cn('h-2 w-2', gcfg.style === 'rounded' ? 'rounded-[2px]' : 'rounded-[0.5px]')}
                        style={{ backgroundColor: shade }}
                      />
                    ))}
                    <span>More</span>
                  </span>
                )}
              </div>
            )}
            <div
              className={cn('rounded-[8px] border', isMini ? 'p-1.5' : 'p-2.5')}
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              }}
            >
              <ContributionGrid
                palette={tokens.heatmap}
                seed={`${profile.username}-${theme.id}`}
                weeks={weeks}
                cellSize={isMini ? 6 : isHero ? 7 : 8}
                gap={isMini ? 2 : 2.5}
                rounded={gcfg.style === 'rounded'}
              />
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const renderSection = (id: SectionId) => {
    if (id.startsWith('custom:')) {
      if (isMini) return null;
      const customId = id.slice('custom:'.length);
      const custom = profile.customSections.find((item) => item.id === customId);
      if (!custom || (!custom.title.trim() && !custom.content.trim())) return null;
      return (
        <div
          key={id}
          className="border-t pt-3.5"
          style={{ borderColor: tokens.border }}
        >
          {custom.title.trim() && (
            <div
              className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
              style={{ color: tokens.textMuted }}
            >
              {custom.title}
            </div>
          )}
          {custom.content.trim() && (
            <MarkdownContent
              source={custom.content}
              textColor={tokens.textSecondary}
              headingColor={tokens.textPrimary}
              mutedColor={tokens.textMuted}
              accentColor={accent}
              borderColor={tokens.border}
              surfaceColor={tokens.surface}
              compact={mobile || isCompact}
            />
          )}
        </div>
      );
    }

    return renderBuiltIn(id as BuiltInSectionId);
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[12px] border transition-colors duration-200',
        isMono ? 'font-mono' : 'font-sans',
        className
      )}
      style={{
        backgroundColor: tokens.bg,
        borderColor: tokens.border,
      }}
    >
      {showChrome && (
        <div
          className={cn(
            'flex items-center justify-between border-b transition-colors duration-200',
            isMini ? 'px-2.5 py-1.5' : 'px-4 py-2.5'
          )}
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span
                className={cn('rounded-full', isMini ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5')}
                style={{ backgroundColor: tokens.border }}
              />
              <span
                className={cn('rounded-full', isMini ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5')}
                style={{ backgroundColor: tokens.border }}
              />
              <span
                className={cn('rounded-full', isMini ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5')}
                style={{ backgroundColor: tokens.border }}
              />
            </span>
            <span
              className={cn('truncate font-mono', isMini ? 'text-[8.5px] ml-1' : 'text-[11.5px] ml-2')}
              style={{ color: tokens.textMuted }}
            >
              <span style={{ color: tokens.textSecondary }}>{profile.username}</span>
              <span className="opacity-50"> / </span>
              README.md
            </span>
          </div>
          {!isMini && (
            <span
              className="rounded-[5px] border px-1.5 py-0.5 font-mono text-[10px]"
              style={{
                borderColor: tokens.border,
                color: tokens.textMuted,
              }}
            >
              {theme.name}
            </span>
          )}
        </div>
      )}

      {shouldShowBanner && (
        <div
          className={cn(
            'relative overflow-hidden border-b transition-colors duration-200',
            isMini ? 'h-[48px]' : isHero ? 'h-[66px]' : 'h-[86px]'
          )}
          style={{ borderColor: tokens.border }}
        >
          <ThemeBanner
            artwork={theme.markdown.bannerArtwork}
            accent={accent}
            secondary={tokens.accentSecondary}
            bg={tokens.bg}
            isLight={tokens.isLight}
            label={isMini ? profile.username : profile.name}
          />
        </div>
      )}

      <div
        className={cn(
          'flex flex-col',
          sectionSpacing,
          isMini
            ? 'p-2.5'
            : isHero
              ? 'p-4'
              : mobile
                ? 'p-4'
                : isCompact
                  ? 'p-4 sm:p-5'
                  : 'p-5 sm:p-6'
        )}
      >
        {activeSections.length > 0 ? (
          activeSections.map((id) => renderSection(id))
        ) : (
          <div
            className="rounded-[8px] border border-dashed p-8 text-center"
            style={{ borderColor: tokens.border, color: tokens.textMuted }}
          >
            <p className="text-[13px] font-medium" style={{ color: tokens.textSecondary }}>
              All README blocks are hidden
            </p>
            <p className="mt-1 text-[12px]">
              Enable at least one section to preview your GitHub profile.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
