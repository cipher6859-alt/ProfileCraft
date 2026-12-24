import type { ReactNode } from 'react';

interface MarkdownContentProps {
  source: string;
  textColor: string;
  headingColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  surfaceColor: string;
  compact?: boolean;
}

/**
 * Safe inline Markdown parser supporting links, bold, italic, and inline code.
 * Never uses dangerouslySetInnerHTML.
 */
function renderInline(text: string, accentColor: string, surfaceColor: string, borderColor: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('[')) {
      const inner = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      if (inner) {
        const [, label, href] = inner;
        const safeHref = /^(https?:|mailto:|#)/i.test(href) ? href : '#';
        nodes.push(
          <a
            key={key}
            href={safeHref}
            target={safeHref.startsWith('http') ? '_blank' : undefined}
            rel={safeHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="underline decoration-current/35 underline-offset-2 transition-opacity hover:opacity-80"
            style={{ color: accentColor }}
          >
            {label}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold" style={{ color: 'inherit' }}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded-[4px] border px-1 py-0.5 font-mono text-[0.9em]"
          style={{
            backgroundColor: surfaceColor,
            borderColor,
          }}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function MarkdownContent({
  source,
  textColor,
  headingColor,
  mutedColor,
  accentColor,
  borderColor,
  surfaceColor,
  compact = false,
}: MarkdownContentProps) {
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  const baseTextSize = compact ? 'text-[11.5px]' : 'text-[12.5px]';

  while (i < rawLines.length) {
    const line = rawLines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
        codeLines.push(rawLines[i]);
        i++;
      }
      i++; // consume closing fence
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-[7px] border p-2.5 font-mono text-[11px] leading-relaxed"
          style={{
            backgroundColor: surfaceColor,
            borderColor,
            color: headingColor,
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} style={{ borderColor }} className="border-t" />);
      i++;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2], accentColor, surfaceColor, borderColor, `h-${i}`);
      blocks.push(
        <div
          key={`h-${i}`}
          className={
            level === 1
              ? 'text-[15px] font-semibold tracking-[-0.02em]'
              : level === 2
                ? 'text-[13.5px] font-semibold tracking-[-0.015em]'
                : 'text-[12.5px] font-semibold'
          }
          style={{ color: headingColor }}
        >
          {content}
        </div>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < rawLines.length && rawLines[i].trim().startsWith('>')) {
        quoteLines.push(rawLines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className={`border-l-2 pl-3 italic leading-relaxed ${baseTextSize}`}
          style={{ borderColor: accentColor, color: mutedColor }}
        >
          {renderInline(quoteLines.join(' '), accentColor, surfaceColor, borderColor, `q-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < rawLines.length && /^[-*]\s+/.test(rawLines[i].trim())) {
        items.push(rawLines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className={`space-y-1 pl-4 list-disc leading-relaxed ${baseTextSize}`} style={{ color: textColor }}>
          {items.map((item, idx) => (
            <li key={idx}>
              {renderInline(item, accentColor, surfaceColor, borderColor, `li-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < rawLines.length && /^\d+\.\s+/.test(rawLines[i].trim())) {
        items.push(rawLines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className={`space-y-1 pl-4 list-decimal leading-relaxed ${baseTextSize}`} style={{ color: textColor }}>
          {items.map((item, idx) => (
            <li key={idx}>
              {renderInline(item, accentColor, surfaceColor, borderColor, `oli-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < rawLines.length &&
      rawLines[i].trim() !== '' &&
      !/^(#{1,3}\s+|[-*]\s+|\d+\.\s+|>\s?|```|---+$)/.test(rawLines[i].trim())
    ) {
      paraLines.push(rawLines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className={`leading-relaxed ${baseTextSize}`} style={{ color: textColor }}>
        {renderInline(paraLines.join(' '), accentColor, surfaceColor, borderColor, `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-2">{blocks}</div>;
}
