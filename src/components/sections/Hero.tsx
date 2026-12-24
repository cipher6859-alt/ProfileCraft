import { useMemo, useState } from 'react';
import { ArrowRight, Code2, Eye } from 'lucide-react';
import { SAMPLE_PROFILE } from '../../data/sampleProfiles';
import { generateReadmeMarkdown } from '../../lib/markdown';
import { cn } from '../../lib/utils';
import type { SectionConfig, ThemePreset } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { Button, ButtonLink } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';

interface HeroProps {
  themes: ThemePreset[];
  customThemes: ThemePreset[];
  activeThemeId: string;
  sections: SectionConfig[];
  onSelectTheme: (id: string) => void;
  onStartBuilding: () => void;
  onCopySuccess: (message: string) => void;
}

const HERO_THEME_IDS = ['midnight', 'aurora', 'minimal', 'terminal'] as const;

export function Hero({
  themes,
  customThemes,
  activeThemeId,
  sections,
  onSelectTheme,
  onStartBuilding,
  onCopySuccess,
}: HeroProps) {
  const [viewMode, setViewMode] = useState<'preview' | 'markdown'>('preview');

  const heroSections = useMemo(
    () =>
      sections.filter(
        (s) =>
          !s.custom &&
          s.id !== 'about' &&
          s.id !== 'socials'
      ),
    [sections]
  );

  const markdown = useMemo(
    () =>
      generateReadmeMarkdown(
        {
          profile: SAMPLE_PROFILE,
          themeId: activeThemeId,
          badgeStyle: 'minimal',
          density: 'compact',
          accentOverride: null,
          sections: heroSections,
        },
        customThemes
      ),
    [activeThemeId, heroSections, customThemes]
  );

  const heroThemes = themes.filter((t) =>
    HERO_THEME_IDS.includes(t.id as (typeof HERO_THEME_IDS)[number])
  );

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line-subtle pt-10 pb-16 sm:pt-12 sm:pb-20 lg:pt-12 lg:pb-16"
    >
      {/* Subtle architectural bloom solely behind the asymmetrical preview */}
      <div
        className="pc-hero-bloom pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial column */}
          <div className="lg:col-span-5 pc-animate-in">
            <a
              href="#open-source"
              className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.09em] text-ink-muted transition-colors duration-150 hover:text-ink-primary"
            >
              <span>MIT License · Open source</span>
              <span aria-hidden="true" className="text-accent-violet">↗</span>
            </a>

            <h1 className="mt-4 text-[36px] font-semibold leading-[1.06] tracking-[-0.04em] text-ink-primary sm:text-[46px] lg:text-[44px] xl:text-[50px]">
              <span className="lg:whitespace-nowrap">Your GitHub profile.</span>
              <br />
              <span className="text-[#9FA5BA]">Your identity.</span>
            </h1>

            <p className="mt-5 max-w-[410px] text-[15.5px] leading-[1.6] text-ink-secondary">
              Design a developer profile that actually represents your work. Build beautiful README
              files without writing Markdown.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg" onClick={onStartBuilding}>
                <span>Start Building</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <ButtonLink variant="outline" size="lg" href="#themes">
                Explore Themes
              </ButtonLink>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-subtle pt-5 text-[12px] text-ink-muted">
              <span>Pure Markdown</span>
              <span className="text-line-strong" aria-hidden="true">/</span>
              <span>No account required</span>
              <span className="text-line-strong" aria-hidden="true">/</span>
              <span>Dark &amp; light ready</span>
            </div>
          </div>

          {/* Right asymmetrical layered live preview */}
          <div className="relative lg:col-span-7 pc-animate-in pc-delay-2">
            {/* Subtle recessed architectural backing plane — no noisy cropped text */}
            <div
              className="pointer-events-none hidden sm:block absolute -bottom-3 -left-3 right-8 top-4 rounded-[10px] border border-line bg-[#0D0F14]/90"
              aria-hidden="true"
            />

            {/* Foreground primary interface panel — single clean frame */}
            <div className="relative rounded-[10px] border border-line-strong bg-surface shadow-panel overflow-hidden">
              {/* Integrated studio frame bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#13151C] px-3.5 py-2">
                <div className="inline-flex items-center gap-1 rounded-[7px] border border-line bg-canvas/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('preview')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150',
                      viewMode === 'preview'
                        ? 'bg-surface-elevated text-ink-primary shadow-control'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('markdown')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150',
                      viewMode === 'markdown'
                        ? 'bg-surface-elevated text-ink-primary shadow-control'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    <Code2 className="h-3 w-3" />
                    Markdown
                  </button>
                </div>

                {/* Inline theme selector dots for immediate hands-on preview */}
                <div className="flex items-center gap-1.5" role="group" aria-label="Preview theme">
                  <span className="mr-1 hidden sm:inline font-mono text-[10.5px] text-ink-muted">
                    Theme
                  </span>
                  {heroThemes.map((theme) => {
                    const active = theme.id === activeThemeId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onSelectTheme(theme.id)}
                        title={`Switch preview to ${theme.name}`}
                        aria-label={`Switch preview to ${theme.name}`}
                        aria-pressed={active}
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-[5px] border transition-all duration-150',
                          active
                            ? 'border-accent-violet bg-accent-violet-soft'
                            : 'border-line bg-canvas hover:border-line-strong'
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-[2.5px] border border-white/10"
                          style={{ backgroundColor: theme.tokens.accent }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active panel content — flush inside outer studio frame */}
              <div>
                {viewMode === 'preview' ? (
                  <ReadmePreview
                    profile={SAMPLE_PROFILE}
                    themeId={activeThemeId}
                    customThemes={customThemes}
                    badgeStyle="minimal"
                    density="compact"
                    sections={heroSections}
                    variant="hero"
                    className="rounded-none border-0"
                  />
                ) : (
                  <CodeBlock
                    code={markdown}
                    label="mayalin-dev/README.md"
                    language="markdown"
                    maxHeightClass="max-h-[452px]"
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
