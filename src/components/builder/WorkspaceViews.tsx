import {
  ArrowRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CUSTOM_SECTION_TEMPLATES } from '../../data/sampleProfiles';
import { ACCENT_SWATCHES, getThemeById } from '../../data/themes';
import { downloadTextFile } from '../../lib/clipboard';
import { cn } from '../../lib/utils';
import type {
  BadgeStyle,
  EditorRoute,
  LayoutDensity,
  SavedProfile,
  SectionId,
  ThemePreset,
  WorkspacePreferences,
} from '../../types/profile';
import { ThemeGalleryGrid } from '../gallery/ThemeGalleryGrid';

function formatRelativeDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

interface WorkspaceViewsProps {
  route: Exclude<EditorRoute, 'builder'>;
  themes: ThemePreset[];
  customThemes: ThemePreset[];
  favoriteIds: string[];
  activeProfile: SavedProfile;
  profiles: SavedProfile[];
  preferences: WorkspacePreferences;
  onNavigate: (route: EditorRoute) => void;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (preset?: 'blank' | 'maya' | 'daniel') => void;
  onDuplicateProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onSelectTheme: (themeId: string) => void;
  onToggleFavorite: (themeId: string) => void;
  onPreviewTheme: (theme: ThemePreset) => void;
  onCreateTheme: () => void;
  onDeleteCustomTheme: (themeId: string) => void;
  onChangeBadgeStyle: (style: BadgeStyle) => void;
  onChangeDensity: (density: LayoutDensity) => void;
  onChangeAccent: (accent: string | null) => void;
  onToggleSection: (id: SectionId) => void;
  onAddCustomSection: (template?: { title: string; content: string }) => SectionId;
  onUpdatePreferences: (patch: Partial<WorkspacePreferences>) => void;
  onResetActiveProfile: () => void;
  onResetWorkspaceAll: () => void;
  onOpenSubmitTheme: () => void;
  onNotify: (msg: string) => void;
}

export function WorkspaceViews({
  route,
  themes,
  customThemes,
  favoriteIds,
  activeProfile,
  profiles,
  preferences,
  onNavigate,
  onSelectProfile,
  onCreateProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onSelectTheme,
  onToggleFavorite,
  onPreviewTheme,
  onCreateTheme,
  onDeleteCustomTheme,
  onChangeBadgeStyle,
  onChangeDensity,
  onChangeAccent,
  onToggleSection,
  onAddCustomSection,
  onUpdatePreferences,
  onResetActiveProfile,
  onResetWorkspaceAll,
  onOpenSubmitTheme,
  onNotify,
}: WorkspaceViewsProps) {
  const activeData = activeProfile.data;
  const activeTheme = getThemeById(activeData.themeId, customThemes);

  return (
    <div className="flex-1 overflow-y-auto pc-scrollbar bg-canvas">
      <div className="mx-auto max-w-[780px] px-5 py-7 sm:px-8 sm:py-9">
        {route === 'dashboard' && (
          <div className="space-y-8">
            <div className="border-b border-line pb-5">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                Dashboard
              </div>
              <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                Welcome back to ProfileCraft
              </h1>
              <p className="mt-1 text-[13px] text-ink-secondary">
                All drafts save locally in your browser. Zero accounts, pure Markdown output.
              </p>
            </div>

            {/* Active draft summary strip */}
            <div className="rounded-[10px] border border-line bg-surface p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-[2.5px]"
                    style={{ backgroundColor: activeTheme.tokens.accent }}
                  />
                  <span className="truncate text-[14px] font-semibold text-ink-primary">
                    {activeProfile.label}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11.5px] text-ink-muted">
                  @{activeData.profile.username} · {activeTheme.name} ·{' '}
                  {activeData.sections.filter((s) => s.enabled).length} visible blocks
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('builder')}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] bg-accent-violet px-3 text-[12px] font-medium text-[#0B0C10] hover:bg-accent-violet-hover transition-colors"
              >
                Continue editing
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  onCreateProfile('blank');
                  onNavigate('builder');
                  onNotify('Created blank profile');
                }}
                className="rounded-[9px] border border-line bg-surface p-3.5 text-left transition-colors hover:border-line-strong hover:bg-surface-elevated"
              >
                <Plus className="h-4 w-4 text-accent-violet" />
                <div className="mt-2.5 text-[13px] font-medium text-ink-primary">New blank README</div>
                <p className="mt-0.5 text-[11.5px] text-ink-muted">Start fresh from minimal sections.</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('themes')}
                className="rounded-[9px] border border-line bg-surface p-3.5 text-left transition-colors hover:border-line-strong hover:bg-surface-elevated"
              >
                <Eye className="h-4 w-4 text-accent-blue" />
                <div className="mt-2.5 text-[13px] font-medium text-ink-primary">Switch theme</div>
                <p className="mt-0.5 text-[11.5px] text-ink-muted">Browse {themes.length} presets.</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('components')}
                className="rounded-[9px] border border-line bg-surface p-3.5 text-left transition-colors hover:border-line-strong hover:bg-surface-elevated"
              >
                <Copy className="h-4 w-4 text-ink-secondary" />
                <div className="mt-2.5 text-[13px] font-medium text-ink-primary">Add section block</div>
                <p className="mt-0.5 text-[11.5px] text-ink-muted">Writing, OSS focus, or links.</p>
              </button>
            </div>

            {/* Recent local profiles */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                  Saved locally ({profiles.length})
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('profiles')}
                  className="text-[12px] text-ink-secondary hover:text-ink-primary"
                >
                  Manage all →
                </button>
              </div>
              <div className="divide-y divide-line border-y border-line">
                {profiles.slice(0, 5).map((p) => {
                  const theme = getThemeById(p.data.themeId, customThemes);
                  const isCurrent = p.id === activeProfile.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectProfile(p.id);
                        onNavigate('builder');
                      }}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-surface/40 px-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-2 w-2 rounded-[2.5px] shrink-0"
                          style={{ backgroundColor: theme.tokens.accent }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-ink-primary">
                            {p.label}
                          </div>
                          <div className="font-mono text-[11px] text-ink-muted">
                            @{p.data.profile.username} · {theme.name}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                        {isCurrent ? 'Active' : formatRelativeDate(p.updatedAt)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {route === 'profiles' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                  My Profiles
                </div>
                <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                  Saved README drafts
                </h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCreateProfile('blank');
                  onNavigate('builder');
                  onNotify('Created new profile draft');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-accent-violet px-3 text-[12px] font-medium text-[#0B0C10] hover:bg-accent-violet-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                New profile
              </button>
            </div>

            <div className="space-y-2.5">
              {profiles.map((p) => {
                const isActive = p.id === activeProfile.id;
                const theme = getThemeById(p.data.themeId, customThemes);
                return (
                  <div
                    key={p.id}
                    className={cn(
                      'flex flex-col gap-3 rounded-[10px] border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors',
                      isActive ? 'border-accent-violet/50 bg-surface' : 'border-line bg-surface/60 hover:border-line-strong'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-[2.5px]"
                          style={{ backgroundColor: theme.tokens.accent }}
                        />
                        <span className="truncate text-[13.5px] font-medium text-ink-primary">
                          {p.label}
                        </span>
                        {isActive && (
                          <span className="rounded-[4px] bg-accent-violet/[0.12] px-1.5 py-0.5 font-mono text-[9.5px] text-accent-violet">
                            active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-ink-muted">
                        @{p.data.profile.username} · {theme.name} · Updated {formatRelativeDate(p.updatedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProfile(p.id);
                          onNavigate('builder');
                        }}
                        className="h-7 rounded-[6px] border border-line bg-canvas px-2.5 text-[11.5px] font-medium text-ink-primary hover:border-line-strong"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDuplicateProfile(p.id);
                          onNotify(`Duplicated “${p.label}”`);
                        }}
                        title="Duplicate profile"
                        className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-line bg-canvas text-ink-secondary hover:text-ink-primary"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={profiles.length <= 1}
                        onClick={() => {
                          onDeleteProfile(p.id);
                          onNotify(`Deleted “${p.label}”`);
                        }}
                        title={profiles.length <= 1 ? 'At least one profile is required' : 'Delete profile'}
                        className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-line bg-canvas text-ink-muted hover:border-[#4A2E35] hover:text-[#F3B2BE] disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {route === 'themes' && (
          <div className="space-y-5">
            <div className="border-b border-line pb-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                Theme Gallery
              </div>
              <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                Apply a preset live
              </h1>
              <p className="mt-1 text-[12.5px] text-ink-secondary">
                Preview, favorite, create custom themes, and watch the README update live on the right.
              </p>
            </div>

            <ThemeGalleryGrid
              themes={themes}
              activeThemeId={activeData.themeId}
              favoriteIds={favoriteIds}
              previewProfile={activeData.profile}
              columns="compact"
              showHeader={false}
              onToggleFavorite={onToggleFavorite}
              onPreviewTheme={onPreviewTheme}
              onApplyTheme={(id) => {
                onSelectTheme(id);
                onNotify('Applied theme preset');
              }}
              onCreateTheme={onCreateTheme}
              onDeleteCustomTheme={onDeleteCustomTheme}
            />
          </div>
        )}

        {route === 'components' && (
          <div className="space-y-8">
            <div className="border-b border-line pb-5">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                Components Library
              </div>
              <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                Blocks &amp; starter sections
              </h1>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Toggle built-in blocks or insert ready-made Markdown sections directly into your profile.
              </p>
            </div>

            <div>
              <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                Built-in blocks
              </div>
              <div className="divide-y divide-line border-y border-line">
                {activeData.sections
                  .filter((s) => !s.custom)
                  .map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-ink-primary">{s.label}</div>
                        <div className="text-[12px] text-ink-muted">{s.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleSection(s.id)}
                        className={cn(
                          'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 text-[11.5px] font-medium transition-colors',
                          s.enabled
                            ? 'border-accent-violet/50 bg-accent-violet/[0.1] text-accent-violet'
                            : 'border-line bg-surface text-ink-secondary hover:text-ink-primary'
                        )}
                      >
                        {s.enabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {s.enabled ? 'Visible' : 'Enable'}
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <div className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                Custom section templates
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CUSTOM_SECTION_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.title}
                    className="flex flex-col justify-between rounded-[9px] border border-line bg-surface p-3.5"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent-violet">
                        {tpl.category}
                      </span>
                      <h3 className="mt-1 text-[13.5px] font-medium text-ink-primary">{tpl.title}</h3>
                      <p className="mt-1 text-[12px] text-ink-muted leading-relaxed">{tpl.hint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onAddCustomSection({ title: tpl.title, content: tpl.content });
                        onNavigate('builder');
                        onNotify(`Inserted “${tpl.title}”`);
                      }}
                      className="mt-3.5 inline-flex h-7 w-fit items-center gap-1 rounded-[6px] border border-line-strong bg-surface-elevated px-2.5 text-[11.5px] font-medium text-ink-primary hover:border-accent-violet/60 hover:text-accent-violet transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                      Insert into builder
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {route === 'community' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                  Community Themes
                </div>
                <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                  Open-source preset catalog
                </h1>
              </div>
              <button
                type="button"
                onClick={onOpenSubmitTheme}
                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-surface px-3 text-[12px] font-medium text-ink-primary hover:border-line-strong"
              >
                <Plus className="h-3.5 w-3.5 text-accent-violet" />
                Submit via PR
              </button>
            </div>

            <ThemeGalleryGrid
              themes={themes}
              activeThemeId={activeData.themeId}
              favoriteIds={favoriteIds}
              previewProfile={activeData.profile}
              columns="compact"
              showHeader={false}
              onToggleFavorite={onToggleFavorite}
              onPreviewTheme={onPreviewTheme}
              onApplyTheme={(id) => {
                onSelectTheme(id);
                onNavigate('builder');
                onNotify('Loaded theme into builder');
              }}
              onCreateTheme={onCreateTheme}
              onDeleteCustomTheme={onDeleteCustomTheme}
            />
          </div>
        )}

        {route === 'settings' && (
          <div className="space-y-8">
            <div className="border-b border-line pb-5">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                Settings
              </div>
              <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-ink-primary">
                Appearance &amp; workspace data
              </h1>
            </div>

            {/* Styling preferences */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-4">
                <div>
                  <div className="text-[13px] font-medium text-ink-primary">Accent override</div>
                  <div className="text-[12px] text-ink-muted">Override the active theme accent color.</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {ACCENT_SWATCHES.map((s) => {
                    const current = activeData.accentOverride ?? activeTheme.tokens.accent;
                    const active = current.toLowerCase() === s.value.toLowerCase();
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => onChangeAccent(s.value)}
                        title={s.label}
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-[6px] border',
                          active ? 'border-ink-primary bg-surface-elevated' : 'border-line bg-surface'
                        )}
                      >
                        <span className="h-3.5 w-3.5 rounded-[3px]" style={{ backgroundColor: s.value }} />
                      </button>
                    );
                  })}
                  {activeData.accentOverride && (
                    <button
                      type="button"
                      onClick={() => onChangeAccent(null)}
                      className="ml-1 text-[11.5px] text-ink-muted hover:text-ink-primary"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-4">
                <div>
                  <div className="text-[13px] font-medium text-ink-primary">Badge style</div>
                  <div className="text-[12px] text-ink-muted">Applies to preview badges and exported shields.</div>
                </div>
                <div className="inline-flex rounded-[7px] border border-line bg-surface p-0.5">
                  {(['minimal', 'flat', 'outline'] as const).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onChangeBadgeStyle(style)}
                      className={cn(
                        'rounded-[5px] px-2.5 py-1 text-[12px] font-medium capitalize',
                        activeData.badgeStyle === style
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-4">
                <div>
                  <div className="text-[13px] font-medium text-ink-primary">Spacing density</div>
                  <div className="text-[12px] text-ink-muted">Adjust vertical rhythm inside the README preview.</div>
                </div>
                <div className="inline-flex rounded-[7px] border border-line bg-surface p-0.5">
                  {(['comfortable', 'compact'] as const).map((density) => (
                    <button
                      key={density}
                      type="button"
                      onClick={() => onChangeDensity(density)}
                      className={cn(
                        'rounded-[5px] px-2.5 py-1 text-[12px] font-medium capitalize',
                        activeData.density === density
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      {density}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-4">
                <div>
                  <div className="text-[13px] font-medium text-ink-primary">Default preview viewport</div>
                  <div className="text-[12px] text-ink-muted">Initial width mode when opening the preview pane.</div>
                </div>
                <div className="inline-flex rounded-[7px] border border-line bg-surface p-0.5">
                  {(['desktop', 'mobile'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdatePreferences({ defaultPreviewMode: mode })}
                      className={cn(
                        'rounded-[5px] px-2.5 py-1 text-[12px] font-medium capitalize',
                        preferences.defaultPreviewMode === mode
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-4">
                <div>
                  <div className="text-[13px] font-medium text-ink-primary">Sample preview label</div>
                  <div className="text-[12px] text-ink-muted">
                    Display subtle label on illustrative GitHub statistics.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ showStatsAttribution: !preferences.showStatsAttribution })
                  }
                  className={cn(
                    'rounded-[6px] border px-3 py-1 text-[12px] font-medium',
                    preferences.showStatsAttribution
                      ? 'border-accent-violet/55 bg-accent-violet/[0.12] text-ink-primary'
                      : 'border-line bg-surface text-ink-muted'
                  )}
                >
                  {preferences.showStatsAttribution ? 'Shown' : 'Hidden'}
                </button>
              </div>
            </div>

            {/* Data actions */}
            <div className="space-y-3 rounded-[10px] border border-line bg-surface/60 p-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                Local data
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      `${activeData.profile.username || 'profile'}-backup.json`,
                      JSON.stringify(activeProfile, null, 2)
                    );
                    onNotify('Exported profile JSON backup');
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-canvas px-3 text-[12px] font-medium text-ink-primary hover:border-line-strong"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON backup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetActiveProfile();
                    onNotify('Reset active profile to sample defaults');
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-canvas px-3 text-[12px] font-medium text-ink-secondary hover:text-ink-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset active draft
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetWorkspaceAll();
                    onNotify('Cleared and restored default workspace');
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-[#4A2E35] bg-[#1D1418] px-3 text-[12px] font-medium text-[#F3B2BE] hover:bg-[#27181F]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Reset workspace
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
