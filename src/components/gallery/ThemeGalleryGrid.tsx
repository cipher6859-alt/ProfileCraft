import { useMemo, useState } from 'react';
import { ArrowRight, Eye, Heart, Plus, Search, Trash2, X } from 'lucide-react';
import { SAMPLE_PROFILE, SECONDARY_SAMPLE_PROFILE } from '../../data/sampleProfiles';
import { cn } from '../../lib/utils';
import type { ProfileData, ThemeCategory, ThemePreset } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';

type FilterTab = 'All' | ThemeCategory | 'Favorites' | 'Custom';

const FILTER_TABS: FilterTab[] = [
  'All',
  'Dark',
  'Light',
  'Minimal',
  'Neon',
  'Editorial',
  'Retro',
  'Favorites',
  'Custom',
];

interface ThemeGalleryGridProps {
  themes: ThemePreset[];
  activeThemeId: string;
  favoriteIds: string[];
  previewProfile?: ProfileData;
  columns?: 'marketplace' | 'compact';
  showHeader?: boolean;
  onToggleFavorite: (id: string) => void;
  onPreviewTheme: (theme: ThemePreset) => void;
  onApplyTheme: (themeId: string) => void;
  onCreateTheme: () => void;
  onDeleteCustomTheme?: (id: string) => void;
}

export function ThemeGalleryGrid({
  themes,
  activeThemeId,
  favoriteIds,
  previewProfile,
  columns = 'marketplace',
  showHeader = true,
  onToggleFavorite,
  onPreviewTheme,
  onApplyTheme,
  onCreateTheme,
  onDeleteCustomTheme,
}: ThemeGalleryGridProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [query, setQuery] = useState('');

  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return themes.filter((theme) => {
      const matchesFilter =
        activeFilter === 'All'
          ? true
          : activeFilter === 'Favorites'
            ? favSet.has(theme.id)
            : activeFilter === 'Custom'
              ? Boolean(theme.isCustom)
              : theme.category === activeFilter ||
                theme.tags.includes(activeFilter.toLowerCase());

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        theme.name.toLowerCase().includes(q) ||
        theme.shortDesc.toLowerCase().includes(q) ||
        theme.summary.toLowerCase().includes(q) ||
        theme.category.toLowerCase().includes(q) ||
        theme.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [themes, activeFilter, favSet, query]);

  const resetFilters = () => {
    setActiveFilter('All');
    setQuery('');
  };

  const customCount = themes.filter((t) => t.isCustom).length;

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[520px]">
            <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              Marketplace
            </div>
            <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.14] tracking-[-0.03em] text-ink-primary sm:text-[34px]">
              Theme <span className="text-accent-violet">Gallery</span>
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-ink-secondary">
              Curated presets engineered for real GitHub Markdown rendering—SVG banners, shields,
              alignment, and palettes tuned together.
            </p>
          </div>

          <div className="flex w-full items-center gap-2 lg:w-auto">
            <div className="relative flex-1 lg:w-[224px] lg:flex-none">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search themes..."
                aria-label="Search themes"
                className="h-9 w-full rounded-[8px] border border-line bg-surface pl-8 pr-7 text-[13px] text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-violet focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear theme search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onCreateTheme}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] border border-line-strong bg-surface-elevated px-3 text-[13px] font-medium text-ink-primary transition-colors hover:border-accent-violet/60 hover:text-accent-violet"
            >
              <Plus className="h-3.5 w-3.5 text-accent-violet" />
              <span className="hidden sm:inline">Create Theme</span>
              <span className="sm:hidden">Create</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact inline toolbar when header is hidden inside the editor */}
      {!showHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[160px] max-w-[240px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search themes..."
              aria-label="Search themes"
              className="h-8 w-full rounded-[7px] border border-line bg-surface pl-7 pr-6 text-[12px] text-ink-primary placeholder:text-ink-muted focus:border-accent-violet focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onCreateTheme}
            className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line-strong bg-surface-elevated px-3 text-[12px] font-medium text-ink-primary hover:border-accent-violet/60 hover:text-accent-violet transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-accent-violet" />
            Create Theme
          </button>
        </div>
      )}

      {/* Category Filter Strip — clean scrollbar-free horizontal scroll with right fade cue on mobile */}
      <div
        className="flex items-center gap-1 overflow-x-auto border-b border-line pb-2.5 pc-no-scrollbar [mask-image:linear-gradient(to_right,black_86%,transparent)] sm:[mask-image:none]"
        role="tablist"
        aria-label="Filter themes by category"
      >
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab;
          const badgeCount =
            tab === 'Favorites'
              ? favoriteIds.length
              : tab === 'Custom'
                ? customCount
                : null;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveFilter(tab)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[7px] border px-3 py-1.5 text-[12.5px] font-medium transition-all duration-150',
                active
                  ? 'border-accent-violet/45 bg-accent-violet/[0.12] text-ink-primary'
                  : 'border-transparent text-ink-muted hover:bg-surface hover:text-ink-secondary'
              )}
            >
              <span>{tab}</span>
              {badgeCount !== null && badgeCount > 0 && (
                <span className="font-mono text-[10px] text-accent-violet tabular-nums">
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Responsive Marketplace Grid */}
      {filteredThemes.length > 0 ? (
        <div
          className={cn(
            'grid grid-cols-1 gap-5',
            columns === 'marketplace'
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-2'
          )}
        >
          {filteredThemes.map((theme, idx) => {
            const isSelected = theme.id === activeThemeId;
            const liked = favSet.has(theme.id);
            const sample =
              previewProfile ?? (idx % 3 === 1 ? SECONDARY_SAMPLE_PROFILE : SAMPLE_PROFILE);

            return (
              <article
                key={theme.id}
                className={cn(
                  'group relative flex flex-col overflow-hidden rounded-[10px] border bg-surface transition-all duration-200 ease-craft hover:-translate-y-[1px]',
                  isSelected
                    ? 'border-accent-violet/60'
                    : 'border-line hover:border-line-strong'
                )}
              >
                {/* Favorite heart button pinned cleanly top-right over chrome frame */}
                <button
                  type="button"
                  onClick={() => onToggleFavorite(theme.id)}
                  aria-label={liked ? `Remove ${theme.name} from favorites` : `Favorite ${theme.name}`}
                  aria-pressed={liked}
                  className={cn(
                    'absolute right-2.5 top-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-[7px] border backdrop-blur-sm transition-all duration-150',
                    liked
                      ? 'border-accent-violet/50 bg-[#0B0C10]/85 text-accent-violet'
                      : 'border-white/10 bg-[#0B0C10]/70 text-ink-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-ink-primary'
                  )}
                >
                  <Heart className={cn('h-3.5 w-3.5', liked && 'fill-current')} />
                </button>

                {/* Miniature realistic browser + GitHub README window */}
                <button
                  type="button"
                  onClick={() => onPreviewTheme(theme)}
                  aria-label={`Preview ${theme.name} theme`}
                  className="block w-full overflow-hidden border-b border-line bg-[#08090C] p-2.5 text-left"
                >
                  <div className="transition-transform duration-200 ease-craft group-hover:scale-[1.018] pointer-events-none">
                    <ReadmePreview
                      profile={sample}
                      themeId={theme.id}
                      customThemes={themes.filter((t) => t.isCustom)}
                      badgeStyle={theme.recommendedBadgeStyle}
                      variant="mini"
                      showBanner
                      sections={[
                        { id: 'header', label: 'Header', description: '', enabled: true },
                        { id: 'badges', label: 'Badges', description: '', enabled: true },
                        { id: 'stats', label: 'Stats', description: '', enabled: true },
                        { id: 'activity', label: 'Activity', description: '', enabled: true },
                      ]}
                    />
                  </div>
                </button>

                {/* Clean marketplace card footer */}
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.015em] text-ink-primary truncate">
                        <span
                          className="h-2 w-2 shrink-0 rounded-[2.5px]"
                          style={{ backgroundColor: theme.tokens.accent }}
                        />
                        <span className="truncate">{theme.name}</span>
                      </h3>
                      <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                        {theme.isCustom ? 'Custom' : theme.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-ink-secondary truncate">
                      {theme.shortDesc}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-line-subtle pt-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPreviewTheme(theme)}
                        className="inline-flex h-7 items-center gap-1 rounded-[6px] px-2 text-[11.5px] font-medium text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </button>
                      {theme.isCustom && onDeleteCustomTheme && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTheme(theme.id)}
                          aria-label={`Delete custom theme ${theme.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-[#1D1418] hover:text-[#F3B2BE]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyTheme(theme.id)}
                      className={cn(
                        'inline-flex h-7 items-center gap-1 rounded-[6px] border px-2.5 text-[11.5px] font-medium transition-colors',
                        isSelected
                          ? 'border-accent-violet/50 bg-accent-violet/[0.12] text-accent-violet'
                          : 'border-line bg-surface-elevated text-ink-primary hover:border-accent-violet/60 hover:text-accent-violet'
                      )}
                    >
                      <span>{isSelected ? 'Applied' : 'Apply'}</span>
                      {!isSelected && <ArrowRight className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-[10px] border border-dashed border-line bg-surface/35 px-6 py-14 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-surface text-ink-muted">
            {activeFilter === 'Favorites' ? (
              <Heart className="h-4 w-4" />
            ) : activeFilter === 'Custom' ? (
              <Plus className="h-4 w-4" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </div>
          <p className="mt-4 text-[14px] font-medium text-ink-primary">
            {activeFilter === 'Favorites'
              ? 'No favorite themes yet'
              : activeFilter === 'Custom'
                ? 'No custom themes created yet'
                : `No themes match “${query || activeFilter}”`}
          </p>
          <p className="mt-1.5 max-w-[340px] text-[13px] leading-relaxed text-ink-secondary">
            {activeFilter === 'Favorites'
              ? 'Select the heart icon on any card to pin preferred themes here.'
              : activeFilter === 'Custom'
                ? 'Build a GitHub-compatible preset with custom colors, banner artwork, and alignment.'
                : 'Try another keyword or clear your active filter.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {activeFilter === 'Custom' ? (
              <button
                type="button"
                onClick={onCreateTheme}
                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-accent-violet px-3 text-[12px] font-medium text-[#0B0C10] hover:bg-accent-violet-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Theme
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-8 items-center rounded-[7px] border border-line bg-surface px-3 text-[12px] font-medium text-ink-primary hover:border-line-strong"
              >
                Show all themes
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
