import { ArrowUpRight, GitPullRequest, MessageSquareWarning, Palette } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { CodeBlock } from '../ui/CodeBlock';

interface OpenSourceSectionProps {
  onOpenSubmitTheme: () => void;
  onCopySuccess: (message: string) => void;
}

export function OpenSourceSection({ onOpenSubmitTheme, onCopySuccess }: OpenSourceSectionProps) {
  const quickstartCode = `${SITE_CONFIG.cloneCommand}\n${SITE_CONFIG.devCommands}`;

  return (
    <section id="open-source" className="border-b border-line-subtle py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              Open Source
            </div>
            <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.14] tracking-[-0.03em] text-ink-primary sm:text-[34px]">
              Built in the open. Fork it, extend it, own it.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-ink-secondary">
              ProfileCraft is licensed under MIT with clean TypeScript token architecture. Every
              preset, Markdown rule, and component is easy to inspect and adapt for your own
              workflow.
            </p>

            {/* Honest verifiable project spec list (zero fabricated counts) */}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 text-[13px]">
              <div>
                <dt className="text-ink-muted">License</dt>
                <dd className="mt-0.5 font-mono text-ink-primary">{SITE_CONFIG.license}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Stack</dt>
                <dd className="mt-0.5 font-mono text-ink-primary">React · TS · Tailwind</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Output format</dt>
                <dd className="mt-0.5 font-mono text-ink-primary">Pure Markdown</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Telemetry</dt>
                <dd className="mt-0.5 font-mono text-ink-primary">None</dd>
              </div>
            </dl>

            <div className="mt-8 border-t border-line divide-y divide-line">
              <button
                type="button"
                onClick={onOpenSubmitTheme}
                className="group flex w-full items-center justify-between py-3.5 text-left transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-ink-primary group-hover:text-accent-violet transition-colors">
                  <Palette className="h-4 w-4 text-accent-violet" />
                  Submit a theme preset
                </span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary" />
              </button>

              <a
                href={SITE_CONFIG.issuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full items-center justify-between py-3.5 text-left transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-ink-primary group-hover:text-accent-blue transition-colors">
                  <MessageSquareWarning className="h-4 w-4 text-accent-blue" />
                  Report an issue or idea
                </span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary" />
              </a>

              <a
                href={SITE_CONFIG.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full items-center justify-between py-3.5 text-left transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-ink-primary group-hover:text-accent-violet transition-colors">
                  <GitPullRequest className="h-4 w-4 text-ink-secondary" />
                  View repository on GitHub
                </span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary" />
              </a>
            </div>
          </div>

          {/* Right developer setup column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <CodeBlock
              code={quickstartCode}
              label="Run locally"
              language="bash"
              className="shadow-layer"
              onCopy={() => onCopySuccess('Setup commands copied')}
            />

            <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
              <div className="border-b border-line-subtle px-4 py-2.5 font-mono text-[11.5px] text-ink-muted">
                Contributing a new theme — repository map
              </div>
              <div className="p-4 font-mono text-[12px] leading-[1.75] text-ink-secondary">
                <div>
                  <span className="text-ink-primary">src/</span>
                </div>
                <div className="pl-4">
                  <span className="text-ink-muted">├── </span>
                  <span className="text-accent-violet">data/themes.ts</span>
                  <span className="text-ink-muted"> — add color tokens &amp; heatmap scale</span>
                </div>
                <div className="pl-4">
                  <span className="text-ink-muted">├── </span>
                  <span className="text-ink-primary">lib/markdown.ts</span>
                  <span className="text-ink-muted"> — compiles sections to pure GFM</span>
                </div>
                <div className="pl-4">
                  <span className="text-ink-muted">├── </span>
                  <span className="text-ink-primary">components/preview/</span>
                  <span className="text-ink-muted"> — live GitHub layout renderer</span>
                </div>
                <div className="pl-4">
                  <span className="text-ink-muted">└── </span>
                  <span className="text-accent-blue">config/site.ts</span>
                  <span className="text-ink-muted"> — repository &amp; license metadata</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
