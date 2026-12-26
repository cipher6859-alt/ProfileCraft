import { AlertTriangle, Box, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';

export function RealityLoadingFallback() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-[#090A0E] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-line bg-surface">
        <Loader2 className="h-5 w-5 animate-spin text-accent-violet" />
      </div>
      <p className="mt-4 text-[14px] font-medium tracking-[-0.01em] text-ink-primary">
        Initializing Reality Mode
      </p>
      <p className="mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-ink-muted">
        Loading the 3D garage bay engine separately from Studio Mode.
      </p>
    </div>
  );
}

interface RealityUnavailableFallbackProps {
  title: string;
  description: string;
  onBackToStudio: () => void;
  onRetry?: () => void;
}

export function RealityUnavailableFallback({
  title,
  description,
  onBackToStudio,
  onRetry,
}: RealityUnavailableFallbackProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#090A0E] px-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-line bg-surface text-ink-muted">
        {onRetry ? (
          <AlertTriangle className="h-5 w-5 text-accent-violet" />
        ) : (
          <Box className="h-5 w-5 text-accent-blue" />
        )}
      </div>
      <h2 className="mt-4 text-[16px] font-semibold tracking-[-0.02em] text-ink-primary">
        {title}
      </h2>
      <p className="mt-2 max-w-[380px] text-[13px] leading-relaxed text-ink-secondary">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry 3D scene
          </Button>
        )}
        <Button variant="primary" size="sm" onClick={onBackToStudio}>
          Return to Studio Mode
        </Button>
      </div>
    </div>
  );
}
