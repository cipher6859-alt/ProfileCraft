import { cn } from '../../lib/utils';

interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
}

export function BrandMark({ className, showWordmark = true }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="relative flex h-7 w-7 items-center justify-center rounded-[8px] border border-line-strong bg-surface shadow-control">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 6.5h6.25a3.75 3.75 0 0 1 0 7.5H7V6.5Z"
            stroke="#9B8AFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M7 14v3.5"
            stroke="#F3F4F8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M15.25 14l2.25 3.5"
            stroke="#719AFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink-primary">
          ProfileCraft
        </span>
      )}
    </span>
  );
}
