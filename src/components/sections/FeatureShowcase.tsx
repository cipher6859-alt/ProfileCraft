import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FileCode2,
  Keyboard,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { ProfileData, SectionConfig, SectionId } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { CodeBlock } from '../ui/CodeBlock';

interface FeatureShowcaseProps {
  profile: ProfileData;
  sections: SectionConfig[];
  markdown: string;
  onToggleSection: (id: SectionId) => void;
  onMoveSection: (id: SectionId, direction: 'up' | 'down') => void;
  onCopySuccess: (message: string) => void;
}

export function FeatureShowcase({
  profile,
  sections,
  markdown,
  onToggleSection,
  onMoveSection,
  onCopySuccess,
}: FeatureShowcaseProps) {
  const [appearanceMode, setAppearanceMode] = useState<'dark' | 'light'>('dark');

  const compactSections = sections.filter((s) =>
    ['header', 'badges', 'stats', 'activity'].includes(s.id)
  );

  return (
    <section id="features" className="border-b border-line-subtle py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-[540px]">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            Capabilities
          </div>
          <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.14] tracking-[-0.03em] text-ink-primary sm:text-[34px]">
            Built like a design tool. Outputs plain text.
          </h2>
        </div>

        <div className="mt-14 space-y-20 lg:space-y-24">
          {/* Editorial Band 1: Structured block composer */}
          <div className="grid grid-cols-1 items-start lg:items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-[11.5px] text-ink-muted">01 / Composition</span>
              <h3 className="mt-3 text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink-primary sm:text-[28px]">
                Reorder sections visually. No broken HTML tables.
              </h3>
              <p className="mt-4 text-[15px] leading-[1.65] text-ink-secondary">
                Writing raw Markdown tables and aligned image tags gets messy fast. Arrange your
                identity header, tech stack, featured repositories, and activity blocks directly—and
                hide anything that does not add signal.
              </p>
              <dl className="mt-7 divide-y divide-line border-t border-line text-[13px]">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-muted">Block reordering</dt>
                  <dd className="font-mono text-ink-primary">Instant live sync</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-muted">Persistence</dt>
                  <dd className="font-mono text-ink-primary">Local browser storage</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-layer">
                <div className="flex items-center justify-between border-b border-line bg-surface-elevated px-4 py-2.5">
                  <span className="font-mono text-[11.5px] text-ink-secondary">
                    Block Order — try reordering live
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {sections.filter((s) => s.enabled).length} of {sections.length} visible
                  </span>
                </div>
                <div className="divide-y divide-line-subtle">
                  {sections.slice(0, 7).map((section, idx) => (
                    <div
                      key={section.id}
                      className={cn(
                        'flex items-center justify-between gap-3 px-4 py-2.5 transition-colors duration-150',
                        section.enabled ? 'bg-surface' : 'bg-canvas/40 opacity-60'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 font-mono text-[11px] text-ink-muted tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-ink-primary">
                            {section.label}
                          </div>
                          <div className="truncate text-[12px] text-ink-muted">
                            {section.description}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onMoveSection(section.id, 'up')}
                          disabled={idx === 0}
                          aria-label={`Move ${section.label} up`}
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-transparent text-ink-muted transition-colors hover:border-line hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-25 disabled:pointer-events-none"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveSection(section.id, 'down')}
                          disabled={idx === Math.min(sections.length, 7) - 1}
                          aria-label={`Move ${section.label} down`}
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-transparent text-ink-muted transition-colors hover:border-line hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-25 disabled:pointer-events-none"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSection(section.id)}
                          aria-label={
                            section.enabled ? `Hide ${section.label}` : `Show ${section.label}`
                          }
                          aria-pressed={section.enabled}
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-[6px] border border-line bg-canvas text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary"
                        >
                          {section.enabled ? (
                            <Eye className="h-3.5 w-3.5 text-accent-violet" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Band 2: Clean Markdown parity */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <CodeBlock
                code={markdown}
                label={`${profile.username}/README.md (live output)`}
                language="markdown"
                maxHeightClass="max-h-[380px]"
                onCopy={() => onCopySuccess('README Markdown copied')}
              />
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <span className="font-mono text-[11.5px] text-ink-muted">02 / Output</span>
              <h3 className="mt-3 text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink-primary sm:text-[28px]">
                Readable, diffable Markdown you actually own.
              </h3>
              <p className="mt-4 text-[15px] leading-[1.65] text-ink-secondary">
                No proprietary hosting layer or locked templates. Every tweak compiles straight to
                clean GitHub-flavored Markdown that you can edit by hand in any terminal or commit
                directly via pull request.
              </p>
              <dl className="mt-7 divide-y divide-line border-t border-line text-[13px]">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-muted">Format</dt>
                  <dd className="font-mono text-ink-primary">GFM + standard SVG URLs</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-muted">Runtime dependency</dt>
                  <dd className="font-mono text-ink-primary">None</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Editorial Band 3: Dark & Light theme discipline */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <span className="font-mono text-[11.5px] text-ink-muted">03 / Appearance</span>
              <h3 className="mt-3 text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink-primary sm:text-[28px]">
                Tuned for dark and light GitHub readers.
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
                A profile that looks sharp in dark mode often washes out on light backgrounds.
                Preview contrast ratios, badge outlines, and stats palettes against both modes
                before shipping.
              </p>

              <div className="mt-6 inline-flex rounded-[8px] border border-line bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setAppearanceMode('dark')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                    appearanceMode === 'dark'
                      ? 'bg-surface-elevated text-ink-primary shadow-control'
                      : 'text-ink-muted hover:text-ink-secondary'
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark GitHub
                </button>
                <button
                  type="button"
                  onClick={() => setAppearanceMode('light')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                    appearanceMode === 'light'
                      ? 'bg-surface-elevated text-ink-primary shadow-control'
                      : 'text-ink-muted hover:text-ink-secondary'
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light GitHub
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className={cn(
                  'rounded-[10px] border p-3.5 sm:p-4 transition-colors duration-200',
                  appearanceMode === 'dark'
                    ? 'border-line bg-[#090B10]'
                    : 'border-[#D8D6CE] bg-[#EFEEE8]'
                )}
              >
                <ReadmePreview
                  profile={profile}
                  themeId={appearanceMode === 'dark' ? 'midnight' : 'minimal'}
                  density="compact"
                  sections={compactSections}
                  variant="full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Unboxed architectural principle row */}
        <div className="mt-24 grid grid-cols-1 gap-8 border-t border-line pt-12 md:grid-cols-3 md:gap-10">
          <div>
            <Keyboard className="h-4 w-4 text-accent-violet" />
            <h4 className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-ink-primary">
              Keyboard-first controls
            </h4>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
              Clear focus states, Escape-dismissible dialogs, and fast inline actions without nested
              popups getting in your way.
            </p>
          </div>
          <div>
            <FileCode2 className="h-4 w-4 text-accent-blue" />
            <h4 className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-ink-primary">
              Zero vendor lock-in
            </h4>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
              Your README lives strictly inside your own repository. Delete ProfileCraft tomorrow
              and your profile keeps rendering.
            </p>
          </div>
          <div>
            <ShieldCheck className="h-4 w-4 text-accent-violet" />
            <h4 className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-ink-primary">
              No accounts or telemetry
            </h4>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
              Drafts save locally in your browser. GitHub lookups hit the public REST API only when
              you explicitly click Fetch.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
