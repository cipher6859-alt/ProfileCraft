import { useMemo, useState } from 'react';
import { ArrowRight, Check, Code2, Copy, Eye, RotateCcw } from 'lucide-react';
import { SAMPLE_PROFILE, SECONDARY_SAMPLE_PROFILE } from '../../data/sampleProfiles';
import { ACCENT_SWATCHES, getThemeById } from '../../data/themes';
import { copyToClipboard } from '../../lib/clipboard';
import { generateReadmeMarkdown } from '../../lib/markdown';
import { cn } from '../../lib/utils';
import type { BadgeStyle, LayoutDensity, ReadmeState, ThemePreset } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { Button } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';

interface ThemeShowcaseProps {
  themes: ThemePreset[];
  customThemes: ThemePreset[];
  state: ReadmeState;
  onSelectTheme: (id: string) => void;
  onChangeBadgeStyle: (style: BadgeStyle) => void;
  onChangeDensity: (density: LayoutDensity) => void;
  onChangeAccent: (accent: string | null) => void;
  onUseInBuilder: (themeId: string) => void;
  onCopySuccess: (message: string) => void;
}

const BADGE_STYLES: Array<{ id: BadgeStyle; label: string }> = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'flat', label: 'Flat' },
  { id: 'outline', label: 'Outline' },
];

export function ThemeShowcase({
  themes,
  customThemes,
  state,
  onSelectTheme,
  onChangeBadgeStyle,
  onChangeDensity,
  onChangeAccent,
  onUseInBuilder,
  onCopySuccess,
}: ThemeShowcaseProps) {
  const [stageTab, setStageTab] = useState<'preview' | 'markdown'>('preview');
  const [sampleKey, setSampleKey] = useState<'maya' | 'daniel'>('maya');
  const [copied, setCopied] = useState(false);

  const activeTheme = getThemeById(state.themeId, customThemes);
  const displayProfile =
    state.profile.stats.isIllustrative
      ? sampleKey === 'maya'
        ? SAMPLE_PROFILE
        : SECONDARY_SAMPLE_PROFILE
      : state.profile;

  const showcaseSections = useMemo(
    () => state.sections.filter((s) => !s.custom && s.id !== 'about' && s.id !== 'socials'),
    [state.sections]
  );

  const markdown = useMemo(
    () =>
      generateReadmeMarkdown(
        {
          ...state,
          profile: displayProfile,
          sections: showcaseSections,
        },
        customThemes
      ),
    [state, displayProfile, showcaseSections, customThemes]
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(markdown);
    if (ok) {
      setCopied(true);
      onCopySuccess(`${activeTheme.name} README copied`);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section id="themes" className="border-b border-line-subtle py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[540px]">
            <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              Interactive Showcase
            </div>
            <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.14] tracking-[-0.03em] text-ink-primary sm:text-[34px]">
              Switch themes. Watch the whole profile adapt.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
              Every preset tunes typography, badge geometry, contrast ratios, and contribution
              palettes together for dark and light GitHub views.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-accent-violet" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => onUseInBuilder(activeTheme.id)}>
              <span>Use {activeTheme.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left selector rail — shows all presets cleanly with zero inner scroll clipping */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="border-t border-line">
              {themes.map((theme) => {
                const isSelected = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onSelectTheme(theme.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'group flex w-full items-center justify-between gap-3 border-b border-line px-3 py-2.5 text-left transition-colors duration-150',
                      isSelected ? 'bg-surface' : 'hover:bg-surface/45'
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          'h-2 w-2 shrink-0 rounded-[2px] border border-white/15 transition-transform duration-150',
                          isSelected && 'scale-125'
                        )}
                        style={{ backgroundColor: theme.tokens.accent }}
                      />
                      <div className="min-w-0">
                        <div
                          className={cn(
                            'text-[13.5px] font-medium tracking-[-0.01em] transition-colors',
                            isSelected
                              ? 'text-ink-primary'
                              : 'text-ink-secondary group-hover:text-ink-primary'
                          )}
                        >
                          {theme.name}
                        </div>
                        <div className="truncate text-[11.5px] text-ink-muted">
                          {theme.shortDesc}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10.5px] text-ink-muted">
                      {theme.tokens.isLight ? 'Light' : 'Dark'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quiet inline customization controls */}
            <div className="space-y-5 rounded-[10px] border border-line bg-surface/60 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  Tune live
                </span>
                {state.accentOverride && (
                  <button
                    type="button"
                    onClick={() => onChangeAccent(null)}
                    className="inline-flex items-center gap-1 text-[11.5px] text-ink-muted transition-colors hover:text-ink-primary"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset accent
                  </button>
                )}
              </div>

              {/* Accent swatches */}
              <div>
                <div className="mb-2 text-[12px] text-ink-secondary">Accent</div>
                <div className="flex items-center gap-2">
                  {ACCENT_SWATCHES.map((swatch) => {
                    const current = state.accentOverride ?? activeTheme.tokens.accent;
                    const active = current.toLowerCase() === swatch.value.toLowerCase();
                    return (
                      <button
                        key={swatch.value}
                        type="button"
                        onClick={() => onChangeAccent(swatch.value)}
                        title={swatch.label}
                        aria-label={`Set accent color to ${swatch.label}`}
                        aria-pressed={active}
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-[7px] border transition-all duration-150',
                          active
                            ? 'border-ink-primary bg-surface-elevated'
                            : 'border-line bg-canvas hover:border-line-strong'
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-[3px]"
                          style={{ backgroundColor: swatch.value }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Badge style segmented control */}
              <div>
                <div className="mb-2 text-[12px] text-ink-secondary">Badge style</div>
                <div className="grid grid-cols-3 gap-1 rounded-[8px] border border-line bg-canvas p-0.5">
                  {BADGE_STYLES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onChangeBadgeStyle(option.id)}
                      className={cn(
                        'rounded-[6px] py-1.5 text-[12px] font-medium transition-colors duration-150',
                        state.badgeStyle === option.id
                          ? 'bg-surface-elevated text-ink-primary shadow-control'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Density toggle */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-[12px] text-ink-secondary">Spacing density</span>
                <div className="inline-flex rounded-[7px] border border-line bg-canvas p-0.5">
                  {(['comfortable', 'compact'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeDensity(mode)}
                      className={cn(
                        'rounded-[5px] px-2.5 py-1 text-[11.5px] font-medium capitalize transition-colors',
                        state.density === mode
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right live stage */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-[10px] border border-line bg-surface shadow-panel">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#13151C] px-4 py-2">
                <div className="flex items-center gap-3">
                  <div className="inline-flex rounded-[7px] border border-line bg-canvas p-0.5">
                    <button
                      type="button"
                      onClick={() => setStageTab('preview')}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium transition-colors',
                        stageTab === 'preview'
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Live preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageTab('markdown')}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium transition-colors',
                        stageTab === 'markdown'
                          ? 'bg-surface-elevated text-ink-primary'
                          : 'text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      README.md
                    </button>
                  </div>
                </div>

                {state.profile.stats.isIllustrative && (
                  <div className="flex items-center gap-1.5 text-[11.5px]">
                    <span className="text-ink-muted hidden sm:inline">Sample:</span>
                    <button
                      type="button"
                      onClick={() => setSampleKey('maya')}
                      className={cn(
                        'rounded-[6px] border px-2 py-0.5 font-mono text-[11px] transition-colors',
                        sampleKey === 'maya'
                          ? 'border-line-strong bg-surface text-ink-primary'
                          : 'border-transparent text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      mayalin-dev
                    </button>
                    <button
                      type="button"
                      onClick={() => setSampleKey('daniel')}
                      className={cn(
                        'rounded-[6px] border px-2 py-0.5 font-mono text-[11px] transition-colors',
                        sampleKey === 'daniel'
                          ? 'border-line-strong bg-surface text-ink-primary'
                          : 'border-transparent text-ink-muted hover:text-ink-secondary'
                      )}
                    >
                      dokafor-sys
                    </button>
                  </div>
                )}
              </div>

              <div>
                {stageTab === 'preview' ? (
                  <ReadmePreview
                    profile={displayProfile}
                    themeId={activeTheme.id}
                    customThemes={customThemes}
                    badgeStyle={state.badgeStyle}
                    density={state.density}
                    accentOverride={state.accentOverride}
                    sections={showcaseSections}
                    variant="full"
                    className="rounded-none border-0"
                  />
                ) : (
                  <CodeBlock
                    code={markdown}
                    label={`${displayProfile.username}/README.md`}
                    language="markdown"
                    maxHeightClass="max-h-[540px]"
                    className="rounded-none border-0"
                    onCopy={() => onCopySuccess('README Markdown copied')}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
