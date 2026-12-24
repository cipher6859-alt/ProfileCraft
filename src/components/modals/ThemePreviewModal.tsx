import { useMemo, useState } from 'react';
import { ArrowRight, Code2, Eye, Heart, Info, Trash2 } from 'lucide-react';
import { SAMPLE_PROFILE } from '../../data/sampleProfiles';
import { generateReadmeMarkdown } from '../../lib/markdown';
import { cn } from '../../lib/utils';
import type { ProfileData, ThemePreset } from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { Button } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { Modal } from '../ui/Modal';

interface ThemePreviewModalProps {
  theme: ThemePreset | null;
  customThemes?: ThemePreset[];
  isFavorite?: boolean;
  profile: ProfileData;
  onClose: () => void;
  onToggleFavorite?: (themeId: string) => void;
  onUseTheme: (themeId: string) => void;
  onDeleteCustomTheme?: (themeId: string) => void;
  onCopySuccess?: (message: string) => void;
}

export function ThemePreviewModal({
  theme,
  customThemes = [],
  isFavorite = false,
  profile,
  onClose,
  onToggleFavorite,
  onUseTheme,
  onDeleteCustomTheme,
  onCopySuccess,
}: ThemePreviewModalProps) {
  const [view, setView] = useState<'preview' | 'markdown'>('preview');
  const displayProfile = profile.stats.isIllustrative ? SAMPLE_PROFILE : profile;

  const generatedMd = useMemo(() => {
    if (!theme) return '';
    return generateReadmeMarkdown(
      {
        profile: displayProfile,
        themeId: theme.id,
        badgeStyle: theme.recommendedBadgeStyle,
        density: 'comfortable',
        accentOverride: null,
        sections: [
          { id: 'header', label: 'Header', description: '', enabled: true },
          { id: 'intro', label: 'Intro', description: '', enabled: true },
          { id: 'badges', label: 'Badges', description: '', enabled: true },
          { id: 'stack', label: 'Stack', description: '', enabled: true },
          { id: 'stats', label: 'Stats', description: '', enabled: true },
          { id: 'activity', label: 'Activity', description: '', enabled: true },
        ],
      },
      customThemes
    );
  }, [theme, displayProfile, customThemes]);

  return (
    <Modal
      open={Boolean(theme)}
      onClose={onClose}
      title={theme ? `${theme.name} theme` : 'Theme preview'}
      description={theme?.summary}
      maxWidthClass="max-w-3xl"
    >
      {theme && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-[7px] border border-line bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => setView('preview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium',
                  view === 'preview' ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                Rendered preview
              </button>
              <button
                type="button"
                onClick={() => setView('markdown')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium',
                  view === 'markdown' ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                )}
              >
                <Code2 className="h-3.5 w-3.5" />
                Generated README.md
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(theme.id)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors',
                    isFavorite
                      ? 'border-accent-violet/50 bg-accent-violet/[0.12] text-accent-violet'
                      : 'border-line bg-canvas text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  <Heart className={cn('h-3.5 w-3.5', isFavorite && 'fill-current')} />
                  <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>
              )}
              {theme.isCustom && onDeleteCustomTheme && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomTheme(theme.id);
                    onClose();
                  }}
                  aria-label="Delete custom theme"
                  className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-line bg-canvas text-ink-muted hover:border-[#4A2E35] hover:text-[#F3B2BE]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {view === 'preview' ? (
            <ReadmePreview
              profile={displayProfile}
              themeId={theme.id}
              customThemes={customThemes}
              badgeStyle={theme.recommendedBadgeStyle}
              showBanner
              variant="full"
            />
          ) : (
            <CodeBlock
              code={generatedMd}
              label={`${displayProfile.username}/README.md (${theme.name})`}
              language="markdown"
              maxHeightClass="max-h-[420px]"
              onCopy={() => onCopySuccess?.(`${theme.name} Markdown copied`)}
            />
          )}

          {/* Honest GitHub Markdown compatibility notice */}
          <div className="flex items-start gap-2.5 rounded-[8px] border border-line bg-canvas/70 p-3 text-[12px] text-ink-secondary">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-blue" />
            <div>
              <span className="font-medium text-ink-primary">GitHub-compatible output: </span>
              {theme.markdown.githubCompatibilityNote} Unsupported custom CSS is never injected
              into exported Markdown.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-ink-muted">
              <span className="rounded-[5px] border border-line bg-canvas px-2 py-0.5">
                {theme.category}
              </span>
              <span className="rounded-[5px] border border-line bg-canvas px-2 py-0.5">
                align: {theme.markdown.alignment}
              </span>
              <span className="rounded-[5px] border border-line bg-canvas px-2 py-0.5">
                shields: {theme.markdown.shieldsStyle}
              </span>
              <span className="rounded-[5px] border border-line bg-canvas px-2 py-0.5">
                {theme.markdown.headerStyle}
              </span>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onUseTheme(theme.id);
              }}
            >
              <span>Apply {theme.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
