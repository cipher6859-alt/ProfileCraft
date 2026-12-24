import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { generateThemeJsonSchema } from '../../lib/markdown';
import { ButtonLink } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { Modal } from '../ui/Modal';

interface SubmitThemeModalProps {
  open: boolean;
  baseThemeId: string;
  onClose: () => void;
  onCopySuccess: (message: string) => void;
}

export function SubmitThemeModal({
  open,
  baseThemeId,
  onClose,
  onCopySuccess,
}: SubmitThemeModalProps) {
  const schema = useMemo(() => generateThemeJsonSchema(baseThemeId), [baseThemeId]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit a theme preset"
      description="Add a new open-source preset to src/data/themes.ts via pull request."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <ol className="space-y-2 text-[13px] leading-relaxed text-ink-secondary list-decimal list-inside">
          <li>Fork the repository and copy the preset template below into <code className="font-mono text-[12px] text-ink-primary">src/data/themes.ts</code>.</li>
          <li>Verify readable contrast for primary text, muted labels, and badges in your chosen mode.</li>
          <li>Open a pull request with a brief note describing the intended developer profile style.</li>
        </ol>

        <CodeBlock
          code={schema}
          label="theme-preset.json"
          language="json"
          maxHeightClass="max-h-[320px]"
          onCopy={() => onCopySuccess('Theme JSON template copied')}
        />

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
          <ButtonLink
            variant="primary"
            size="sm"
            href={`${SITE_CONFIG.repoUrl}/pulls`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Open Pull Requests</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </div>
    </Modal>
  );
}
