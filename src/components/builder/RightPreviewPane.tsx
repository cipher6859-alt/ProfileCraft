import { useState } from 'react';
import { Check, Code2, Copy, Eye, Monitor, Smartphone } from 'lucide-react';
import { getThemeById } from '../../data/themes';
import { copyToClipboard } from '../../lib/clipboard';
import { cn } from '../../lib/utils';
import type { ReadmeState, ThemePreset } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { CodeBlock } from '../ui/CodeBlock';

interface RightPreviewPaneProps {
  open: boolean;
  customThemes: ThemePreset[];
  state: ReadmeState;
  markdown: string;
  previewMode: 'desktop' | 'mobile';
  showAttribution: boolean;
  onChangePreviewMode: (mode: 'desktop' | 'mobile') => void;
  onCopySuccess: (message: string) => void;
}

export function RightPreviewPane({
  open,
  customThemes,
  state,
  markdown,
  previewMode,
  showAttribution,
  onChangePreviewMode,
  onCopySuccess,
}: RightPreviewPaneProps) {
  const [view, setView] = useState<'rendered' | 'markdown'>('rendered');
  const [copied, setCopied] = useState(false);

  const activeTheme = getThemeById(state.themeId, customThemes);
  const enabledCount = state.sections.filter((s) => s.enabled).length;
  const wordCount = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  const byteSize = (new Blob([markdown]).size / 1024).toFixed(1);

  const handleCopy = async () => {
    const ok = await copyToClipboard(markdown);
    if (ok) {
      setCopied(true);
      onCopySuccess('README.md copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <aside
      aria-label="Live README Preview"
      aria-hidden={!open}
      className={cn(
        'flex flex-col bg-[#0B0C10] transition-[width,opacity,transform] duration-200 ease-craft shrink-0 overflow-hidden',
        open
          ? 'h-[45vh] lg:h-full w-full lg:w-[40%] lg:min-w-[380px] lg:max-w-[640px] border-t border-line lg:border-l lg:border-t-0 opacity-100'
          : 'h-0 lg:h-full w-0 lg:min-w-0 lg:max-w-0 border-0 opacity-0 pointer-events-none'
      )}
    >
      {/* Preview control bar */}
      <div className="flex h-[40px] shrink-0 items-center justify-between gap-2 border-b border-line bg-[#0E1015] px-3">
        <div className="flex items-center gap-1.5">
          {/* Rendered / Markdown switch */}
          <div className="inline-flex rounded-[6px] border border-line bg-canvas p-0.5">
            <button
              type="button"
              onClick={() => setView('rendered')}
              className={cn(
                'inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11.5px] font-medium transition-colors',
                view === 'rendered'
                  ? 'bg-surface-elevated text-ink-primary'
                  : 'text-ink-muted hover:text-ink-secondary'
              )}
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => setView('markdown')}
              className={cn(
                'inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11.5px] font-medium transition-colors',
                view === 'markdown'
                  ? 'bg-surface-elevated text-ink-primary'
                  : 'text-ink-muted hover:text-ink-secondary'
              )}
            >
              <Code2 className="h-3 w-3" />
              <span>Raw</span>
            </button>
          </div>

          {/* Desktop / Mobile switcher */}
          {view === 'rendered' && (
            <div className="inline-flex rounded-[6px] border border-line bg-canvas p-0.5" role="group" aria-label="Preview viewport size">
              <button
                type="button"
                onClick={() => onChangePreviewMode('desktop')}
                title="Desktop preview"
                aria-label="Desktop preview"
                aria-pressed={previewMode === 'desktop'}
                className={cn(
                  'flex h-[22px] w-6 items-center justify-center rounded-[4px] transition-colors',
                  previewMode === 'desktop'
                    ? 'bg-surface-elevated text-accent-violet'
                    : 'text-ink-muted hover:text-ink-secondary'
                )}
              >
                <Monitor className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onChangePreviewMode('mobile')}
                title="Mobile preview"
                aria-label="Mobile preview"
                aria-pressed={previewMode === 'mobile'}
                className={cn(
                  'flex h-[22px] w-6 items-center justify-center rounded-[4px] transition-colors',
                  previewMode === 'mobile'
                    ? 'bg-surface-elevated text-accent-violet'
                    : 'text-ink-muted hover:text-ink-secondary'
                )}
              >
                <Smartphone className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-[26px] items-center gap-1.5 rounded-[6px] border border-line bg-surface px-2.5 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-accent-violet" />
              <span className="text-accent-violet">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy MD</span>
            </>
          )}
        </button>
      </div>

      {/* Live Preview Canvas */}
      <div className="flex-1 overflow-y-auto pc-scrollbar p-4">
        {view === 'rendered' ? (
          <div
            className={cn(
              'mx-auto transition-all duration-200 ease-craft',
              previewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'
            )}
          >
            {previewMode === 'mobile' && (
              <div className="mb-2 flex items-center justify-between px-1 font-mono text-[10px] text-ink-muted">
                <span>Mobile viewport</span>
                <span>375px</span>
              </div>
            )}
            <ReadmePreview
              profile={state.profile}
              themeId={state.themeId}
              customThemes={customThemes}
              badgeStyle={state.badgeStyle}
              density={state.density}
              accentOverride={state.accentOverride}
              sections={state.sections}
              variant="full"
              mobile={previewMode === 'mobile'}
              showAttribution={showAttribution}
              className="shadow-layer"
            />
          </div>
        ) : (
          <CodeBlock
            code={markdown}
            label={`${state.profile.username || 'username'}/README.md`}
            language="markdown"
            maxHeightClass="max-h-none"
            onCopy={() => onCopySuccess('README Markdown copied')}
          />
        )}
      </div>

      {/* Subtle status footer */}
      <div className="flex h-[30px] shrink-0 items-center justify-between border-t border-line bg-[#0D0E13] px-3.5 font-mono text-[10.5px] text-ink-muted">
        <span className="truncate">
          {enabledCount} active blocks · {wordCount} words · {byteSize} KB
        </span>
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: activeTheme.tokens.accent }}
          />
          {activeTheme.name}
        </span>
      </div>
    </aside>
  );
}
