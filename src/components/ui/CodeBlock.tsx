import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../lib/clipboard';
import { cn } from '../../lib/utils';

interface CodeBlockProps {
  code: string;
  label?: string;
  language?: 'markdown' | 'bash' | 'json';
  className?: string;
  maxHeightClass?: string;
  onCopy?: () => void;
}

function renderMarkdownLine(line: string, index: number) {
  if (line.startsWith('#')) {
    return (
      <span key={index} className="text-accent-violet font-medium">
        {line}
      </span>
    );
  }
  if (line.startsWith('>')) {
    return (
      <span key={index} className="text-ink-secondary italic">
        {line}
      </span>
    );
  }
  if (line.startsWith('![') || line.trim().startsWith('<img')) {
    return (
      <span key={index} className="text-accent-blue/90">
        {line}
      </span>
    );
  }
  if (line.startsWith('- **') || line.startsWith('|')) {
    return (
      <span key={index} className="text-ink-primary/90">
        {line}
      </span>
    );
  }
  if (line.trim().startsWith('<p') || line.trim().startsWith('</p>')) {
    return (
      <span key={index} className="text-ink-muted">
        {line}
      </span>
    );
  }
  return (
    <span key={index} className="text-ink-secondary">
      {line}
    </span>
  );
}

function renderShellLine(line: string, index: number) {
  if (line.startsWith('#')) {
    return (
      <span key={index} className="text-ink-muted">
        {line}
      </span>
    );
  }
  return (
    <span key={index} className="text-ink-primary">
      <span className="select-none text-accent-violet mr-2">$</span>
      {line}
    </span>
  );
}

export function CodeBlock({
  code,
  label = 'README.md',
  language = 'markdown',
  className,
  maxHeightClass = 'max-h-[420px]',
  onCopy,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrapped, setWrapped] = useState(language === 'markdown');

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[10px] border border-line bg-[#0D0F14]',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line-subtle bg-surface px-3.5 py-2">
        <span className="font-mono text-[11.5px] text-ink-muted truncate">{label}</span>
        <div className="flex items-center gap-1 shrink-0">
          {language === 'markdown' && (
            <button
              type="button"
              onClick={() => setWrapped((prev) => !prev)}
              className="rounded-[5px] border border-transparent px-2 py-1 font-mono text-[11px] text-ink-muted transition-colors duration-150 hover:border-line hover:bg-surface-elevated hover:text-ink-primary"
            >
              {wrapped ? 'No wrap' : 'Wrap'}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-transparent px-2 py-1 text-[11.5px] font-medium text-ink-secondary transition-colors duration-150 hover:border-line hover:bg-surface-elevated hover:text-ink-primary"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-violet" />
                <span className="text-accent-violet">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
      <pre
        className={cn(
          'overflow-auto pc-scrollbar p-4 font-mono text-[12px] leading-[1.68]',
          maxHeightClass
        )}
      >
        <code>
          {lines.map((line, index) => (
            <div
              key={index}
              className={cn(
                'min-h-[1.68em]',
                wrapped ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
              )}
            >
              {language === 'markdown'
                ? renderMarkdownLine(line, index)
                : language === 'bash'
                  ? renderShellLine(line, index)
                  : (
                      <span className="text-ink-secondary">{line}</span>
                    )}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
