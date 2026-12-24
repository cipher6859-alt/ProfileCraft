import { useState } from 'react';
import { AlertCircle, Check, Copy, Download, Loader2, Search } from 'lucide-react';
import { fetchGitHubProfile } from '../../lib/github';
import { copyToClipboard, downloadTextFile } from '../../lib/clipboard';
import { cn } from '../../lib/utils';
import type {
  GitHubFetchError,
  GitHubFetchStatus,
  ProfileData,
  SectionConfig,
  SectionId,
} from '../../types/profile';
import { Button } from '../ui/Button';

interface WorkflowStepsProps {
  profile: ProfileData;
  sections: SectionConfig[];
  markdown: string;
  onProfileFetched: (profile: ProfileData) => void;
  onToggleSection: (id: SectionId) => void;
  onCopySuccess: (message: string) => void;
  onStartBuilding: () => void;
}

export function WorkflowSteps({
  profile,
  sections,
  markdown,
  onProfileFetched,
  onToggleSection,
  onCopySuccess,
  onStartBuilding,
}: WorkflowStepsProps) {
  const [handleInput, setHandleInput] = useState('');
  const [status, setStatus] = useState<GitHubFetchStatus>('idle');
  const [error, setError] = useState<GitHubFetchError | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConnect = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('loading');
    setError(null);
    const result = await fetchGitHubProfile(handleInput, profile);
    if (result.ok) {
      setStatus('success');
      onProfileFetched(result.profile);
      onCopySuccess(`Loaded @${result.profile.username}`);
    } else {
      setStatus('error');
      setError(result.error);
    }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(markdown);
    if (ok) {
      setCopied(true);
      onCopySuccess('README.md copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    downloadTextFile('README.md', markdown);
    onCopySuccess('Downloaded README.md');
  };

  const byteCount = new Blob([markdown]).size;

  return (
    <section className="border-b border-line-subtle py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-[540px]">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            Workflow
          </div>
          <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.14] tracking-[-0.03em] text-ink-primary sm:text-[34px]">
            From blank repo to finished identity in three steps.
          </h2>
        </div>

        {/* Architectural hairline 3-column grid */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-line border-y border-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {/* Step 01: Connect */}
          <div className="flex flex-col justify-between py-8 lg:pr-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] text-accent-violet">01</span>
                <span className="font-mono text-[11px] text-ink-muted">github.com/api</span>
              </div>
              <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-ink-primary">
                Connect
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                Pull your public bio, repositories, and primary languages from GitHub—or start from
                scratch with no OAuth permissions required.
              </p>
            </div>

            <div className="mt-6">
              <form onSubmit={handleConnect} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={handleInput}
                    onChange={(e) => {
                      setHandleInput(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="github username"
                    aria-label="GitHub username"
                    className="h-9 w-full rounded-[8px] border border-line bg-surface pl-8 pr-3 font-mono text-[12.5px] text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-violet focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="secondary" size="md" disabled={status === 'loading'}>
                  {status === 'loading' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-violet" />
                  ) : (
                    'Fetch'
                  )}
                </Button>
              </form>

              {status === 'loading' && (
                <div className="mt-3 space-y-2 rounded-[8px] border border-line bg-surface/60 p-3">
                  <div className="h-3 w-2/3 animate-pulse rounded bg-line" />
                  <div className="h-2.5 w-1/2 animate-pulse rounded bg-line-subtle" />
                </div>
              )}

              {status === 'error' && error && (
                <div
                  role="alert"
                  className="mt-3 rounded-[8px] border border-[#4A2E35] bg-[#1D1418] p-3 text-[12px]"
                >
                  <div className="flex items-start gap-2 text-[#F3B2BE]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <div>
                      <p className="font-medium">{error.message}</p>
                      <p className="mt-1 text-ink-muted">{error.hint}</p>
                    </div>
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="mt-3 flex items-center justify-between rounded-[8px] border border-accent-violet/30 bg-accent-violet-soft px-3 py-2 text-[12px] text-ink-primary">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Check className="h-3.5 w-3.5 text-accent-violet" />
                    @{profile.username}
                  </span>
                  <button
                    type="button"
                    onClick={onStartBuilding}
                    className="font-medium text-accent-violet hover:underline"
                  >
                    Edit →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Step 02: Customize */}
          <div className="flex flex-col justify-between py-8 lg:px-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] text-accent-violet">02</span>
                <span className="font-mono text-[11px] text-ink-muted">visual blocks</span>
              </div>
              <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-ink-primary">
                Customize
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                Toggle sections, tune badge styles, and swap themes visually while the rendered
                README and raw Markdown stay in sync.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {sections.slice(0, 6).map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onToggleSection(section.id)}
                  aria-pressed={section.enabled}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors duration-150',
                    section.enabled
                      ? 'border-line-strong bg-surface text-ink-primary'
                      : 'border-line-subtle bg-transparent text-ink-muted line-through hover:text-ink-secondary'
                  )}
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full transition-colors',
                      section.enabled ? 'bg-accent-violet' : 'bg-line-strong'
                    )}
                  />
                  {section.label}
                </button>
              ))}
              {sections.length > 6 && (
                <button
                  type="button"
                  onClick={onStartBuilding}
                  className="inline-flex items-center rounded-[6px] px-2 py-1 font-mono text-[11px] text-ink-muted hover:text-ink-primary transition-colors"
                >
                  +{sections.length - 6} more →
                </button>
              )}
            </div>
          </div>

          {/* Step 03: Export */}
          <div className="flex flex-col justify-between py-8 lg:pl-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] text-accent-violet">03</span>
                <span className="font-mono text-[11px] text-ink-muted">
                  {(byteCount / 1024).toFixed(1)} KB
                </span>
              </div>
              <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-ink-primary">
                Export
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                Copy clean Markdown straight into your special{' '}
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12px] text-ink-primary">
                  user/user
                </code>{' '}
                repository or download the file directly.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center justify-between rounded-[8px] border border-line bg-surface px-3 py-2 font-mono text-[11.5px] text-ink-secondary">
                <span className="truncate">
                  {profile.username}/{profile.username}/README.md
                </span>
                <span className="ml-2 shrink-0 text-accent-blue">ready</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={handleCopy} className="flex-1">
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-accent-violet" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload} className="flex-1">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .md</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
