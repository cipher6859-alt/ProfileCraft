import { ArrowUpRight, GitPullRequest, Scale } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { ButtonLink } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { Modal } from '../ui/Modal';

interface RepoModalProps {
  open: boolean;
  onClose: () => void;
  onCopySuccess: (message: string) => void;
}

export function RepoModal({ open, onClose, onCopySuccess }: RepoModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ProfileCraft on GitHub"
      description="Open-source GitHub profile README generator released under the MIT License."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3 rounded-[9px] border border-line bg-canvas/70 px-3.5 py-3 text-[12.5px]">
          <span className="font-mono text-ink-primary">{SITE_CONFIG.repoSlug}</span>
          <span className="h-3 w-px bg-line" />
          <span className="inline-flex items-center gap-1 text-ink-secondary">
            <Scale className="h-3.5 w-3.5 text-accent-violet" />
            MIT License
          </span>
          <span className="h-3 w-px bg-line" />
          <span className="text-ink-muted">No tracking or telemetry</span>
        </div>

        <CodeBlock
          code={`${SITE_CONFIG.cloneCommand}\n${SITE_CONFIG.devCommands}`}
          label="Clone locally"
          language="bash"
          onCopy={() => onCopySuccess('Clone commands copied')}
        />

        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          Configure your live repository URL inside{' '}
          <code className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[11.5px] text-ink-secondary">
            src/config/site.ts
          </code>{' '}
          before publishing. Star and contributor counts are intentionally omitted until linked to
          a live public repository.
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
          <ButtonLink
            variant="outline"
            size="sm"
            href={SITE_CONFIG.issuesUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            <span>Issues</span>
          </ButtonLink>
          <ButtonLink
            variant="primary"
            size="sm"
            href={SITE_CONFIG.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Open Repository</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </div>
    </Modal>
  );
}
