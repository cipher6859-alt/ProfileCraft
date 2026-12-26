import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, EyeOff, RefreshCw, SearchX, ServerCrash } from 'lucide-react';
import {
  validateSharedPortfolio,
  type PublicPortfolioFetchResult,
  type PublicPortfolioSource,
} from '../../lib/portfolioSchema';
import { supabasePublicPortfolioSource } from '../../lib/portfolioService';
import { PORSCHE_MODEL_ATTRIBUTION, type RealitySceneConfig, type SharedPortfolio } from '../../types/reality';
import { BrandMark } from '../ui/BrandMark';

const LazyRealityViewport = lazy(() => import('../reality/RealityViewport'));

export interface PublicPortfolioPageProps {
  slug: string;
  isValidSlug: boolean;
  source?: PublicPortfolioSource;
  onGoHome: () => void;
}

type ViewerState =
  | { phase: 'loading' }
  | { phase: 'found'; portfolio: SharedPortfolio }
  | { phase: 'not_found' }
  | { phase: 'unpublished' }
  | { phase: 'unconfigured' }
  | { phase: 'error'; message: string };

function PublicAttributionFooter({ onGoHome }: { onGoHome: () => void }) {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/[0.07] bg-[#0B0C10] px-4 py-3 text-[11px] text-[#7D8398]">
      <span>
        3D model:{' '}
        <a
          href={PORSCHE_MODEL_ATTRIBUTION.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#B8BDCD] underline-offset-2 hover:text-white hover:underline"
        >
          Porsche 911 Carrera 4S
        </a>{' '}
        by{' '}
        <a
          href={PORSCHE_MODEL_ATTRIBUTION.authorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#B8BDCD] underline-offset-2 hover:text-white hover:underline"
        >
          {PORSCHE_MODEL_ATTRIBUTION.author}
        </a>{' '}
        ·{' '}
        <a
          href={PORSCHE_MODEL_ATTRIBUTION.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#B8BDCD] underline-offset-2 hover:text-white hover:underline"
        >
          {PORSCHE_MODEL_ATTRIBUTION.licenseName}
        </a>
      </span>
      <span className="hidden sm:inline text-[#3F4555]" aria-hidden="true">
        |
      </span>
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onGoHome();
        }}
        className="font-medium text-[#C8CDD9] transition-colors hover:text-white"
      >
        Built with ProfileCraft
      </a>
    </footer>
  );
}

function ViewerLoadingSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center bg-[#090A0F] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-[340px] space-y-4 rounded-[12px] border border-white/[0.08] bg-[#0B0C10] p-6">
        <div className="mx-auto pc-skeleton h-12 w-12 rounded-[10px]" />
        <div className="mx-auto pc-skeleton h-4 w-44 rounded-[5px]" />
        <div className="mx-auto pc-skeleton h-3 w-56 rounded-[5px]" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="pc-skeleton h-10 rounded-[7px]" />
          <div className="pc-skeleton h-10 rounded-[7px]" />
          <div className="pc-skeleton h-10 rounded-[7px]" />
        </div>
      </div>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7D8398]">
        Loading public portfolio…
      </p>
    </div>
  );
}

export default function PublicPortfolioPage({
  slug,
  isValidSlug,
  source = supabasePublicPortfolioSource,
  onGoHome,
}: PublicPortfolioPageProps) {
  const [viewerState, setViewerState] = useState<ViewerState>({ phase: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // Local-only transient view state (camera preset, lighting mood, orbit) in read-only viewer
  const handleTransientRealityPatch = useCallback((patch: Partial<RealitySceneConfig>) => {
    setViewerState((prev) => {
      if (prev.phase !== 'found') return prev;
      return {
        phase: 'found',
        portfolio: {
          ...prev.portfolio,
          reality: {
            ...prev.portfolio.reality,
            cameraPreset: patch.cameraPreset ?? prev.portfolio.reality.cameraPreset,
            lightingMood: patch.lightingMood ?? prev.portfolio.reality.lightingMood,
            autoOrbit:
              typeof patch.autoOrbit === 'boolean'
                ? patch.autoOrbit
                : prev.portfolio.reality.autoOrbit,
          },
        },
      };
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    if (!isValidSlug) {
      setViewerState({ phase: 'not_found' });
      return () => controller.abort();
    }

    setViewerState({ phase: 'loading' });

    source
      .fetchBySlug(slug, controller.signal)
      .then((res: PublicPortfolioFetchResult) => {
        if (controller.signal.aborted) return;
        if (res.status === 'found') {
          const check = validateSharedPortfolio(res.portfolio);
          if (!check.ok) {
            setViewerState({ phase: 'error', message: check.error });
            return;
          }
          setViewerState({ phase: 'found', portfolio: check.data });
        } else if (res.status === 'unpublished') {
          setViewerState({ phase: 'unpublished' });
        } else if (res.status === 'unconfigured') {
          setViewerState({ phase: 'unconfigured' });
        } else if (res.status === 'error') {
          setViewerState({ phase: 'error', message: res.message });
        } else {
          setViewerState({ phase: 'not_found' });
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setViewerState({
          phase: 'error',
          message: 'Unable to reach the portfolio service. Check your connection and try again.',
        });
      });

    return () => controller.abort();
  }, [slug, isValidSlug, source, attempt]);

  // Update page title cleanly for public viewer routes
  useEffect(() => {
    const prevTitle = document.title;
    if (viewerState.phase === 'found') {
      document.title = `${viewerState.portfolio.identity.name} (@${viewerState.portfolio.identity.username}) — ProfileCraft`;
    } else if (viewerState.phase === 'not_found' || viewerState.phase === 'unpublished') {
      document.title = `Portfolio Unavailable — ProfileCraft`;
    } else if (viewerState.phase === 'unconfigured') {
      document.title = `/p/${slug || 'portfolio'} — ProfileCraft`;
    }
    return () => {
      document.title = prevTitle;
    };
  }, [viewerState, slug]);

  if (viewerState.phase === 'found') {
    return (
      <main className="h-screen w-screen overflow-hidden bg-[#090A0F] text-ink-primary">
        <Suspense fallback={<ViewerLoadingSkeleton />}>
          <LazyRealityViewport
            portfolio={viewerState.portfolio}
            readOnly
            onUpdateRealityConfig={handleTransientRealityPatch}
            onBackToStudio={onGoHome}
          />
        </Suspense>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#090A0F] text-ink-primary">
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0B0C10] px-4 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="inline-flex items-center transition-opacity hover:opacity-90"
        >
          <BrandMark />
        </a>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-[#D5D9E6] transition-colors hover:border-white/[0.22] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Open Studio</span>
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        {viewerState.phase === 'loading' && <ViewerLoadingSkeleton />}

        {viewerState.phase === 'not_found' && (
          <div className="w-full max-w-[440px] rounded-[12px] border border-white/[0.09] bg-[#0B0C10] p-7">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/[0.1] bg-white/[0.03] text-[#8E95AB]">
              <SearchX className="h-5 w-5" />
            </div>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#7D8398]">
              404 · Not Found
            </p>
            <h1 className="mt-1.5 text-[20px] font-semibold tracking-tight text-[#F3F4F8]">
              Portfolio not found
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#A5AAC0]">
              {isValidSlug && slug ? (
                <>
                  No published portfolio exists at{' '}
                  <span className="font-mono text-[#E2E5F0]">/p/{slug}</span>.
                </>
              ) : (
                'This public portfolio URL is invalid or uses a reserved path.'
              )}
            </p>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onGoHome();
              }}
              className="mt-6 inline-flex h-9 items-center justify-center gap-1.5 rounded-[8px] bg-[#F3F4F8] px-4 text-[12.5px] font-semibold text-[#0B0C10] transition-colors hover:bg-white"
            >
              Built with ProfileCraft
            </a>
          </div>
        )}

        {viewerState.phase === 'unpublished' && (
          <div className="w-full max-w-[440px] rounded-[12px] border border-white/[0.09] bg-[#0B0C10] p-7">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/[0.1] bg-white/[0.03] text-[#8E95AB]">
              <EyeOff className="h-5 w-5" />
            </div>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#7D8398]">
              Unpublished
            </p>
            <h1 className="mt-1.5 text-[20px] font-semibold tracking-tight text-[#F3F4F8]">
              This portfolio is currently private
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#A5AAC0]">
              The owner of <span className="font-mono text-[#E2E5F0]">/p/{slug}</span> has
              unpublished this portfolio.
            </p>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onGoHome();
              }}
              className="mt-6 inline-flex h-9 items-center justify-center gap-1.5 rounded-[8px] border border-white/[0.14] bg-white/[0.04] px-4 text-[12.5px] font-medium text-[#F3F4F8] transition-colors hover:bg-white/[0.08]"
            >
              Back to ProfileCraft
            </a>
          </div>
        )}

        {viewerState.phase === 'unconfigured' && (
          <div className="w-full max-w-[460px] rounded-[12px] border border-white/[0.09] bg-[#0B0C10] p-7">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/[0.1] bg-white/[0.03] text-accent-violet">
              <ServerCrash className="h-5 w-5" />
            </div>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#7D8398]">
              /p/{slug} · Unavailable
            </p>
            <h1 className="mt-1.5 text-[20px] font-semibold tracking-tight text-[#F3F4F8]">
              Public portfolio not available yet
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#A5AAC0]">
              No published portfolio can be loaded at{' '}
              <span className="font-mono text-[#E2E5F0]">/p/{slug}</span> because public storage
              is not configured in this environment. Set{' '}
              <span className="font-mono text-[#E2E5F0]">VITE_SUPABASE_URL</span> and{' '}
              <span className="font-mono text-[#E2E5F0]">VITE_SUPABASE_ANON_KEY</span> to enable
              live publishing.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[#F3F4F8] px-4 text-[12.5px] font-semibold text-[#0B0C10] transition-colors hover:bg-white"
              >
                Create your own in Studio
              </a>
            </div>
          </div>
        )}

        {viewerState.phase === 'error' && (
          <div className="w-full max-w-[440px] rounded-[12px] border border-white/[0.09] bg-[#0B0C10] p-7">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/[0.1] bg-white/[0.03] text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#7D8398]">
              Load Error
            </p>
            <h1 className="mt-1.5 text-[20px] font-semibold tracking-tight text-[#F3F4F8]">
              Could not load portfolio
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#A5AAC0]">
              {viewerState.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/[0.14] bg-white/[0.04] px-4 text-[12.5px] font-medium text-[#F3F4F8] transition-colors hover:bg-white/[0.08]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Try again</span>
              </button>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="inline-flex h-9 items-center justify-center rounded-[8px] px-4 text-[12.5px] font-medium text-[#A5AAC0] transition-colors hover:text-white"
              >
                Back to ProfileCraft
              </a>
            </div>
          </div>
        )}
      </main>

      <PublicAttributionFooter onGoHome={onGoHome} />
    </div>
  );
}
