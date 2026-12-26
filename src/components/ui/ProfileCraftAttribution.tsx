import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { PORSCHE_MODEL_ATTRIBUTION } from '../../types/reality';

export const PROFILECRAFT_HOME_URL = 'https://getprofilecraft.vercel.app';
export const PROFILECRAFT_TAGLINE = 'Create your own interactive developer portfolio.';

interface ProfileCraftAttributionProps {
  variant?: 'footer' | 'compact';
  includeModelAttribution?: boolean;
  className?: string;
}

function BrandGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[5px] border border-white/[0.14] bg-[#111319]',
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[68%] w-[68%]" fill="none">
        <path
          d="M7 6.5h6.25a3.75 3.75 0 0 1 0 7.5H7V6.5Z"
          stroke="#9B8AFF"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M7 14v3.5" stroke="#F3F4F8" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M15.25 14l2.25 3.5" stroke="#719AFF" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function ModelCreditLinks() {
  return (
    <span>
      3D model:{' '}
      <a
        href={PORSCHE_MODEL_ATTRIBUTION.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#B8BDCD] underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        Porsche 911 Carrera 4S
      </a>{' '}
      by{' '}
      <a
        href={PORSCHE_MODEL_ATTRIBUTION.authorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#B8BDCD] underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        {PORSCHE_MODEL_ATTRIBUTION.author}
      </a>{' '}
      ·{' '}
      <a
        href={PORSCHE_MODEL_ATTRIBUTION.licenseUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#B8BDCD] underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        {PORSCHE_MODEL_ATTRIBUTION.licenseName}
      </a>
    </span>
  );
}

/**
 * Shared ProfileCraft brand attribution and organic discovery footer
 * rendered across public portfolios (both editorial/Studio-style and 3D Reality views).
 */
export function ProfileCraftAttribution({
  variant = 'footer',
  includeModelAttribution = true,
  className,
}: ProfileCraftAttributionProps) {
  if (variant === 'compact') {
    return (
      <footer
        aria-label="ProfileCraft attribution"
        className={cn(
          'pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-[8px] border border-white/[0.1] bg-[#0B0C10]/[0.86] px-2.5 py-1 text-[10px] text-[#8E95AB] backdrop-blur-md',
          className
        )}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#E2E5F0]">
            <BrandGlyph className="h-4 w-4" />
            <span>Made with ProfileCraft</span>
          </span>
          <span className="hidden lg:inline text-[#7D8398]">{PROFILECRAFT_TAGLINE}</span>
          <a
            href={PROFILECRAFT_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 rounded-[5px] border border-white/[0.14] bg-white/[0.04] px-1.5 py-[1px] font-medium text-[#F3F4F8] transition-colors hover:border-accent-violet/50 hover:bg-accent-violet/[0.14] hover:text-white"
          >
            <span>Create yours</span>
            <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>

        {includeModelAttribution && (
          <>
            <span className="hidden sm:inline text-[#3F4555]" aria-hidden="true">
              |
            </span>
            <span className="text-[9.5px] text-[#7D8398]">
              <ModelCreditLinks />
            </span>
          </>
        )}
      </footer>
    );
  }

  return (
    <footer
      aria-label="ProfileCraft attribution"
      className={cn(
        'w-full shrink-0 border-t border-white/[0.07] bg-[#0B0C10] px-4 py-3.5 text-[#8E95AB]',
        className
      )}
    >
      <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4">
        <div className="flex flex-col items-center gap-1 text-center sm:flex-row sm:items-center sm:gap-2.5 sm:text-left">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-tight text-[#F3F4F8]">
            <BrandGlyph className="h-5 w-5" />
            <span>Made with ProfileCraft</span>
          </span>
          <span className="hidden sm:inline text-[#3F4555]" aria-hidden="true">
            ·
          </span>
          <span className="text-[12px] text-[#8E95AB]">{PROFILECRAFT_TAGLINE}</span>
        </div>

        <a
          href={PROFILECRAFT_HOME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[7px] border border-white/[0.14] bg-white/[0.04] px-3 text-[12px] font-medium text-[#F3F4F8] transition-colors hover:border-accent-violet/50 hover:bg-accent-violet/[0.14] hover:text-white"
        >
          <span>Create your portfolio</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {includeModelAttribution && (
        <div className="mx-auto mt-2.5 max-w-[1120px] border-t border-white/[0.05] pt-2 text-center text-[10.5px] text-[#6E7488] sm:text-left">
          <ModelCreditLinks />
        </div>
      )}
    </footer>
  );
}
