import { ArrowUpRight } from 'lucide-react';
import { NAV_LINKS, SITE_CONFIG } from '../../config/site';
import { BrandMark } from '../ui/BrandMark';

interface FooterProps {
  onOpenRepo: () => void;
  onOpenSubmitTheme: () => void;
}

export function Footer({ onOpenRepo, onOpenSubmitTheme }: FooterProps) {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <BrandMark />
            <p className="mt-2.5 text-[13px] text-ink-muted">
              Open-source GitHub profile README studio. MIT Licensed.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-ink-secondary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors duration-150 hover:text-ink-primary"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#open-source"
              className="transition-colors duration-150 hover:text-ink-primary"
            >
              Open Source
            </a>
            <button
              type="button"
              onClick={onOpenSubmitTheme}
              className="transition-colors duration-150 hover:text-ink-primary"
            >
              Submit Theme
            </button>
            <button
              type="button"
              onClick={onOpenRepo}
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-ink-primary"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
            </button>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line-subtle pt-6 text-[12px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {SITE_CONFIG.name}. Pure Markdown output, zero vendor lock-in.</span>
          <span className="font-mono text-[11.5px]">Sample profiles are illustrative previews.</span>
        </div>
      </div>
    </footer>
  );
}
