import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Camera,
  LayoutList,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { PinnedProject } from '../../types/profile';
import {
  CALIPER_SWATCHES,
  CAR_PAINT_SWATCHES,
  PORSCHE_MODEL_ATTRIBUTION,
  TYRE_FINISH_OPTIONS,
  WHEEL_FINISH_OPTIONS,
  type CameraPreset,
  type CarConfig,
  type CarFinish,
  type ExhibitionZoneId,
  type GarageLightingMood,
  type RealitySceneConfig,
  type SharedPortfolio,
} from '../../types/reality';
import { GarageScene } from './GarageScene';
import { PortfolioPanel } from './Portfolio/PortfolioPanel';
import { RealityUnavailableFallback } from './RealityFallback';

interface RealityViewportProps {
  portfolio: SharedPortfolio;
  readOnly?: boolean;
  onUpdateRealityConfig: (patch: Partial<RealitySceneConfig>) => void;
  onBackToStudio: () => void;
}

interface ErrorBoundaryProps {
  onBackToStudio: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'WebGL renderer error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ProfileCraft Reality Mode]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <RealityUnavailableFallback
          title="3D viewport encountered an error"
          description={
            this.state.message ||
            'Unable to render the garage environment on this browser or graphics driver.'
          }
          onBackToStudio={this.props.onBackToStudio}
          onRetry={() => this.setState({ hasError: false, message: '' })}
        />
      );
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const MOODS: Array<{ id: GarageLightingMood; label: string }> = [
  { id: 'midnight', label: 'Midnight' },
  { id: 'studio', label: 'Studio' },
  { id: 'violet', label: 'Violet' },
];

const CAMERA_VIEWS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'hero', label: 'Hero' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'rear', label: 'Rear' },
  { id: 'displays', label: '360°' },
];

const PORTFOLIO_SECTIONS: Array<{ id: ExhibitionZoneId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'github', label: 'GitHub' },
  { id: 'projects', label: 'Projects' },
];

const FINISH_OPTIONS: Array<{ id: CarFinish; label: string }> = [
  { id: 'gloss', label: 'Gloss' },
  { id: 'satin', label: 'Satin' },
  { id: 'matte', label: 'Matte' },
];

function computeRightPanelWidth(containerWidth: number, windowWidth: number): number {
  if (containerWidth < 768) return 0;
  if (windowWidth >= 1280) return 384 + 16;
  if (windowWidth >= 1024) return 356 + 16;
  return 312 + 16;
}

export default function RealityViewport({
  portfolio,
  readOnly = false,
  onUpdateRealityConfig,
  onBackToStudio,
}: RealityViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(1200);
  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [webglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [activeSection, setActiveSection] = useState<ExhibitionZoneId>('overview');
  const [portfolioOpen, setPortfolioOpen] = useState(true);
  const [configOpen, setConfigOpen] = useState(false);
  const [mobileDrawerExpanded, setMobileDrawerExpanded] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PinnedProject | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const measure = () => {
      setContainerWidth(node.clientWidth || window.innerWidth);
      setWindowWidth(window.innerWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Capture-phase Escape closes the Vehicle Configurator cleanly without closing Studio workspace
  useEffect(() => {
    if (!configOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setConfigOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [configOpen]);

  const handleSelectSection = (section: ExhibitionZoneId, expandMobile = false) => {
    setActiveSection(section);
    if (section !== 'projects') {
      setSelectedProject(null);
    }
    setConfigOpen(false);
    setPortfolioOpen(true);
    if (expandMobile && containerWidth < 768) {
      setMobileDrawerExpanded(true);
    }
  };

  const togglePortfolioPanel = () => {
    if (portfolioOpen && !configOpen) {
      setPortfolioOpen(false);
    } else {
      setConfigOpen(false);
      setPortfolioOpen(true);
    }
  };

  const toggleConfigurePanel = () => {
    if (readOnly) return;
    if (configOpen) {
      setConfigOpen(false);
    } else {
      setPortfolioOpen(false);
      setConfigOpen(true);
    }
  };

  if (!webglAvailable) {
    if (readOnly) {
      return (
        <div className="flex h-full w-full flex-col overflow-y-auto bg-[#090A0F] px-4 py-8 text-[#F3F4F8]">
          <div className="mx-auto w-full max-w-[460px] space-y-4">
            <div className="rounded-[10px] border border-white/[0.1] bg-[#0B0C10] px-3.5 py-2.5 text-[12px] text-[#A5AAC0]">
              WebGL is unavailable on this device — showing the interactive editorial portfolio view.
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pc-no-scrollbar rounded-[9px] border border-white/[0.1] bg-[#0B0C10] p-1">
              {PORTFOLIO_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id, false)}
                  aria-pressed={activeSection === sec.id}
                  className={cn(
                    'shrink-0 rounded-[6px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors',
                    activeSection === sec.id
                      ? 'bg-white/[0.12] text-[#F3F4F8]'
                      : 'text-[#8E95AB] hover:text-[#F3F4F8]'
                  )}
                >
                  {sec.label}
                </button>
              ))}
            </div>
            <div className="rounded-[12px] border border-white/[0.1] bg-[#0B0C10] p-5">
              <div className="text-[11px] font-mono uppercase tracking-[0.09em] text-[#858B9F] mb-3">
                {portfolio.identity.name} · @{portfolio.identity.username}
              </div>
              <p className="text-[13px] leading-relaxed text-[#C8CDD9]">{portfolio.identity.bio}</p>
              {portfolio.projects.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/[0.08] pt-3">
                  {portfolio.projects.map((p) => (
                    <div key={p.name} className="rounded-[8px] border border-white/[0.08] bg-white/[0.02] p-3">
                      <div className="font-mono text-[13px] font-semibold text-[#F3F4F8]">{p.name}</div>
                      <p className="mt-1 text-[12px] text-[#A5AAC0]">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7D8398]">
              <span>Built with ProfileCraft</span>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackToStudio();
                }}
                className="text-[#C8CDD9] hover:text-white underline-offset-2 hover:underline"
              >
                Create your own →
              </a>
            </div>
          </div>
        </div>
      );
    }
    return (
      <RealityUnavailableFallback
        title="WebGL is unavailable"
        description="Your browser or device does not expose WebGL hardware/software rendering. Studio Mode and README exports remain fully available."
        onBackToStudio={onBackToStudio}
      />
    );
  }

  if (contextLost) {
    return (
      <RealityUnavailableFallback
        title="Graphics context was lost"
        description="The browser reclaimed the WebGL context. Retry to restore the 3D garage environment or return to Studio Mode."
        onBackToStudio={onBackToStudio}
        onRetry={() => setContextLost(false)}
      />
    );
  }

  const { reality, identity, appearance } = portfolio;
  const car = reality.car;

  const updateCar = (patch: Partial<CarConfig>) => {
    onUpdateRealityConfig({ car: { ...car, ...patch } });
  };

  // Offset the optical camera center subtly so the Porsche stays visually centered
  // in the open canvas space left of the active right-hand panel (never hidden).
  const activePanelOffsetPx = portfolioOpen
    ? computeRightPanelWidth(containerWidth, windowWidth)
    : !readOnly && configOpen && containerWidth >= 768
      ? 280 + 16
      : 0;

  return (
    <WebGLErrorBoundary onBackToStudio={onBackToStudio}>
      <div
        ref={containerRef}
        className="relative h-full w-full overflow-hidden bg-[#090A0F]"
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4.65, 1.68, 4.95], fov: 37, near: 0.1, far: 80 }}
          gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.04 }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => setContextLost(false);
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <GarageScene
            portfolio={portfolio}
            reducedMotion={reducedMotion}
            resetSignal={resetSignal}
            activeSection={activeSection}
            panelOpen={portfolioOpen}
            panelWidthPx={activePanelOffsetPx}
            onSelectSection={(sec) => handleSelectSection(sec, true)}
          />
        </Canvas>

        {/* Unified non-overlapping top HUD row */}
        <div className="pointer-events-none absolute inset-x-3 sm:inset-x-4 top-3 sm:top-4 z-20 flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectSection('overview', true)}
            className="pointer-events-auto flex min-w-0 max-w-[62%] sm:max-w-none items-center gap-2.5 rounded-[10px] border border-white/[0.12] bg-[#0B0C10]/[0.90] px-2.5 sm:px-3 py-1.5 sm:py-2 text-left backdrop-blur-xl transition-colors hover:border-white/[0.22] hover:bg-[#111319]/[0.94]"
          >
            {identity.avatarUrl ? (
              <img
                src={identity.avatarUrl}
                alt={identity.name}
                className="h-7 w-7 shrink-0 rounded-[7px] border border-white/[0.12] object-cover"
              />
            ) : (
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border text-[11px] font-semibold"
                style={{
                  borderColor: `${appearance.accentColor}88`,
                  color: appearance.accentColor,
                  backgroundColor: 'rgba(11, 12, 16, 0.92)',
                }}
              >
                {identity.avatarInitials}
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-[12px] sm:text-[12.5px] font-medium leading-tight text-[#F3F4F8]">
                {identity.name}
              </div>
              <div className="truncate font-mono text-[10px] sm:text-[10.5px] text-[#9BA3B8]">
                @{identity.username}
                {identity.role ? ` · ${identity.role}` : ''}
              </div>
            </div>
          </button>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={togglePortfolioPanel}
              aria-pressed={portfolioOpen && !configOpen}
              aria-label="Toggle Portfolio Panel"
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 sm:px-3 text-[12px] font-medium backdrop-blur-xl transition-colors',
                portfolioOpen && !configOpen
                  ? 'border-white/[0.24] bg-[#13161F]/[0.94] text-[#F3F4F8]'
                  : 'border-white/[0.12] bg-[#0B0C10]/[0.90] text-[#B8BDCD] hover:border-white/[0.22] hover:text-[#F3F4F8]'
              )}
            >
              <LayoutList className="h-3.5 w-3.5" style={{ color: appearance.accentColor }} />
              <span className="hidden sm:inline">Portfolio</span>
            </button>
            {!readOnly && (
              <button
                type="button"
                onClick={toggleConfigurePanel}
                aria-expanded={configOpen}
                aria-label="Toggle Vehicle Configurator"
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 sm:px-3 text-[12px] font-medium backdrop-blur-xl transition-colors',
                  configOpen
                    ? 'border-white/[0.24] bg-[#13161F]/[0.94] text-[#F3F4F8]'
                    : 'border-white/[0.12] bg-[#0B0C10]/[0.90] text-[#B8BDCD] hover:border-white/[0.22] hover:text-[#F3F4F8]'
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C8CDD9]" />
                <span className="hidden sm:inline">Configure</span>
              </button>
            )}
          </div>
        </div>

        {/* Premium Screen-Space Editorial Portfolio Panel (Right on desktop/tablet, expandable drawer on mobile) */}
        {portfolioOpen && (readOnly || !configOpen) && (
          <PortfolioPanel
            portfolio={portfolio}
            activeSection={activeSection}
            selectedProject={selectedProject}
            mobileExpanded={mobileDrawerExpanded}
            extraBottomOffset={readOnly}
            onChangeSection={(sec) => {
              setActiveSection(sec);
              if (sec !== 'projects') setSelectedProject(null);
            }}
            onSelectProject={setSelectedProject}
            onToggleMobileExpanded={() => setMobileDrawerExpanded((v) => !v)}
            onClose={() => setPortfolioOpen(false)}
          />
        )}

        {/* Preserved Vehicle Configurator Panel (Editor mode only — hidden when readOnly) */}
        {!readOnly && configOpen && (
          <div className="absolute right-3 sm:right-4 top-14 z-20 w-[calc(100%-1.5rem)] max-w-[280px] max-h-[calc(100%-9.5rem)] overflow-y-auto pc-scrollbar rounded-[12px] border border-white/[0.12] bg-[#0B0C10]/[0.94] p-3.5 shadow-panel backdrop-blur-xl space-y-4 pc-panel-enter">
            {/* Paint */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-ink-muted">
                  Exterior paint
                </span>
                <span className="font-mono text-[10px] text-ink-secondary">
                  {CAR_PAINT_SWATCHES.find((s) => s.value.toLowerCase() === car.paint.toLowerCase())?.category ?? 'Custom'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CAR_PAINT_SWATCHES.map((swatch) => {
                  const active = car.paint.toLowerCase() === swatch.value.toLowerCase();
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      onClick={() => updateCar({ paint: swatch.value })}
                      title={`${swatch.label} (${swatch.category})`}
                      aria-label={`Paint: ${swatch.label}`}
                      aria-pressed={active}
                      className={cn(
                        'flex items-center gap-2 rounded-[7px] border px-2 py-1.5 text-left transition-colors duration-150',
                        active
                          ? 'border-ink-primary/70 bg-surface-elevated text-ink-primary'
                          : 'border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                      )}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white/20 shadow-inner"
                        style={{
                          background:
                            swatch.category === 'Metallic'
                              ? `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.28), transparent 60%), ${swatch.value}`
                              : swatch.value,
                        }}
                      />
                      <span className="truncate text-[11px] font-medium leading-tight">
                        {swatch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Finish */}
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-ink-muted">
                Finish
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-[7px] border border-line bg-canvas p-0.5">
                {FINISH_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateCar({ finish: f.id })}
                    className={cn(
                      'rounded-[5px] py-1 text-[11px] font-medium transition-colors',
                      car.finish === f.id
                        ? 'bg-surface-elevated text-ink-primary'
                        : 'text-ink-muted hover:text-ink-secondary'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* WHEELS & DETAILS */}
            <div className="space-y-3 border-t border-line pt-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-ink-secondary">
                Wheels &amp; Details
              </div>

              <div>
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  Alloy finish
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WHEEL_FINISH_OPTIONS.map((wf) => {
                    const active = (car.wheelFinish ?? 'silver') === wf.id;
                    return (
                      <button
                        key={wf.id}
                        type="button"
                        onClick={() => updateCar({ wheelFinish: wf.id })}
                        aria-pressed={active}
                        className={cn(
                          'rounded-[6px] border px-2 py-1.5 text-left text-[11px] font-medium transition-colors duration-150',
                          active
                            ? 'border-ink-primary/70 bg-surface-elevated text-ink-primary'
                            : 'border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                        )}
                      >
                        {wf.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  Brake calipers
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CALIPER_SWATCHES.map((c) => {
                    const active = car.caliperColor.toLowerCase() === c.value.toLowerCase();
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => updateCar({ caliperColor: c.value })}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center gap-1.5 rounded-[6px] border px-2 py-1.5 text-[11px] font-medium transition-colors duration-150',
                          active
                            ? 'border-ink-primary/70 bg-surface-elevated text-ink-primary'
                            : 'border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                        )}
                      >
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-white/15"
                          style={{ backgroundColor: c.value }}
                        />
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  Tyre appearance
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-[7px] border border-line bg-canvas p-0.5">
                  {TYRE_FINISH_OPTIONS.map((tf) => {
                    const active = (car.tyreFinish ?? 'matte') === tf.id;
                    return (
                      <button
                        key={tf.id}
                        type="button"
                        onClick={() => updateCar({ tyreFinish: tf.id })}
                        aria-pressed={active}
                        className={cn(
                          'rounded-[5px] py-1 text-[11px] font-medium transition-colors',
                          active
                            ? 'bg-surface-elevated text-ink-primary'
                            : 'text-ink-muted hover:text-ink-secondary'
                        )}
                      >
                        {tf.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-3">
              <button
                type="button"
                onClick={() => updateCar({ headlightsOn: !car.headlightsOn })}
                aria-pressed={car.headlightsOn}
                className={cn(
                  'inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border py-1.5 text-[11.5px] font-medium transition-colors',
                  car.headlightsOn
                    ? 'border-accent-violet/55 bg-accent-violet/[0.14] text-ink-primary'
                    : 'border-line bg-canvas text-ink-muted hover:text-ink-secondary'
                )}
              >
                <Lightbulb className="h-3 w-3" />
                {car.headlightsOn ? 'Lights on' : 'Lights off'}
              </button>
            </div>

            <div className="border-t border-line pt-2.5 text-[10px] leading-relaxed text-ink-muted">
              Model:{' '}
              <a
                href={PORSCHE_MODEL_ATTRIBUTION.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-secondary underline-offset-2 hover:text-ink-primary hover:underline"
              >
                Porsche 911 Carrera 4S
              </a>{' '}
              by{' '}
              <a
                href={PORSCHE_MODEL_ATTRIBUTION.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-secondary underline-offset-2 hover:text-ink-primary hover:underline"
              >
                {PORSCHE_MODEL_ATTRIBUTION.author}
              </a>{' '}
              (
              <a
                href={PORSCHE_MODEL_ATTRIBUTION.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-secondary underline-offset-2 hover:text-ink-primary hover:underline"
              >
                {PORSCHE_MODEL_ATTRIBUTION.licenseName}
              </a>
              ).
            </div>
          </div>
        )}

        {/* Unified non-overlapping bottom navigation stack */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:bottom-4 z-10 flex flex-col items-center gap-1.5">
          {/* Primary Portfolio Section Navigation (high-contrast dark glass over bright reflections) */}
          <nav
            aria-label="Portfolio sections"
            className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto pc-no-scrollbar rounded-[10px] border border-white/[0.14] bg-[#0B0C10]/[0.92] px-1.5 py-1 shadow-panel backdrop-blur-xl"
          >
            {PORTFOLIO_SECTIONS.map((sec) => {
              const active = portfolioOpen && !configOpen && activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id, true)}
                  aria-pressed={active}
                  className={cn(
                    'relative shrink-0 rounded-[6px] px-2.5 sm:px-3 py-1 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.08em] transition-all duration-150',
                    active
                      ? 'bg-white/[0.12] text-[#F3F4F8]'
                      : 'text-[#A5AAC0] hover:bg-white/[0.06] hover:text-[#F3F4F8]'
                  )}
                >
                  {sec.label}
                  {active && (
                    <span
                      className="absolute inset-x-2.5 -bottom-[1px] h-[1.5px] rounded-full"
                      style={{ backgroundColor: appearance.accentColor }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Showroom Camera & Lighting Bar */}
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 sm:gap-2 rounded-[10px] border border-white/[0.12] bg-[#0B0C10]/[0.90] px-2 sm:px-2.5 py-1 shadow-panel backdrop-blur-xl">
            <div className="flex items-center gap-0.5" role="group" aria-label="Camera preset">
              <Camera className="ml-0.5 mr-1 h-3 w-3 text-[#8E95AB]" />
              {CAMERA_VIEWS.map((view) => {
                const active = reality.cameraPreset === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => onUpdateRealityConfig({ cameraPreset: view.id })}
                    aria-pressed={active}
                    className={cn(
                      'rounded-[5px] px-1.5 sm:px-2 py-0.5 text-[10.5px] font-medium transition-colors',
                      active
                        ? 'bg-white/[0.14] text-[#F3F4F8]'
                        : 'text-[#9BA3B8] hover:text-[#F3F4F8]'
                    )}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>

            <span className="hidden md:block h-3.5 w-px bg-white/[0.14]" aria-hidden="true" />

            <div className="hidden md:flex items-center gap-0.5" role="group" aria-label="Garage lighting mood">
              {MOODS.map((m) => {
                const active = reality.lightingMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateRealityConfig({ lightingMood: m.id })}
                    aria-pressed={active}
                    className={cn(
                      'rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors',
                      active
                        ? 'bg-white/[0.14] text-[#F3F4F8]'
                        : 'text-[#9BA3B8] hover:text-[#F3F4F8]'
                    )}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <span className="h-3.5 w-px bg-white/[0.14]" aria-hidden="true" />

            <button
              type="button"
              disabled={reducedMotion}
              onClick={() => onUpdateRealityConfig({ autoOrbit: !reality.autoOrbit })}
              title={
                reducedMotion
                  ? 'Auto-orbit disabled due to prefers-reduced-motion'
                  : reality.autoOrbit
                    ? 'Pause orbit'
                    : 'Enable slow orbit'
              }
              className={cn(
                'inline-flex h-6 items-center gap-1 rounded-[5px] px-1.5 sm:px-2 text-[10.5px] font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none',
                reality.autoOrbit && !reducedMotion
                  ? 'bg-white/[0.14] text-[#F3F4F8]'
                  : 'text-[#A5AAC0] hover:text-[#F3F4F8]'
              )}
            >
              {reality.autoOrbit && !reducedMotion ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">Orbit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onUpdateRealityConfig({ cameraPreset: 'hero', autoOrbit: false });
                setResetSignal((n) => n + 1);
              }}
              title="Reset camera view"
              aria-label="Reset camera view"
              className="inline-flex h-6 items-center rounded-[5px] px-1.5 text-[#A5AAC0] transition-colors hover:text-[#F3F4F8]"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {/* Read-only public viewer attribution & ProfileCraft credit */}
          {readOnly && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 rounded-[7px] bg-[#0B0C10]/[0.78] px-2.5 py-0.5 text-[10px] text-[#8E95AB] backdrop-blur-md">
              <span>
                3D model:{' '}
                <a
                  href={PORSCHE_MODEL_ATTRIBUTION.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C8CDD9] underline-offset-2 hover:text-white hover:underline"
                >
                  Porsche 911 Carrera 4S
                </a>{' '}
                by{' '}
                <a
                  href={PORSCHE_MODEL_ATTRIBUTION.authorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C8CDD9] underline-offset-2 hover:text-white hover:underline"
                >
                  {PORSCHE_MODEL_ATTRIBUTION.author}
                </a>{' '}
                ·{' '}
                <a
                  href={PORSCHE_MODEL_ATTRIBUTION.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C8CDD9] underline-offset-2 hover:text-white hover:underline"
                >
                  {PORSCHE_MODEL_ATTRIBUTION.licenseName}
                </a>
              </span>
              <span className="hidden sm:inline text-[#4B5263]" aria-hidden="true">
                |
              </span>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackToStudio();
                }}
                className="font-medium text-[#C8CDD9] transition-colors hover:text-white"
              >
                Built with ProfileCraft
              </a>
            </div>
          )}
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
