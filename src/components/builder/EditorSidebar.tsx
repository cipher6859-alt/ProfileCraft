import {
  ArrowLeft,
  ArrowUpRight,
  Blocks,
  Compass,
  Files,
  Github,
  LayoutDashboard,
  Palette,
  PenLine,
  Settings,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { cn } from '../../lib/utils';
import type { EditorRoute } from '../../types/profile';
import { BrandMark } from '../ui/BrandMark';

interface EditorSidebarProps {
  route: EditorRoute;
  profileCount: number;
  mobileOpen: boolean;
  onSelectRoute: (route: EditorRoute) => void;
  onCloseMobile: () => void;
  onExitToLanding: () => void;
}

const PRIMARY_ITEMS: Array<{ id: EditorRoute; label: string; Icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'profiles', label: 'My Profiles', Icon: Files },
  { id: 'builder', label: 'Profile Builder', Icon: PenLine },
];

const LIBRARY_ITEMS: Array<{ id: EditorRoute; label: string; Icon: typeof Palette }> = [
  { id: 'themes', label: 'Theme Gallery', Icon: Palette },
  { id: 'components', label: 'Components Library', Icon: Blocks },
  { id: 'community', label: 'Community Themes', Icon: Compass },
];

export function EditorSidebar({
  route,
  profileCount,
  mobileOpen,
  onSelectRoute,
  onCloseMobile,
  onExitToLanding,
}: EditorSidebarProps) {
  const handleSelect = (next: EditorRoute) => {
    onSelectRoute(next);
    onCloseMobile();
  };

  const navContent = (
    <aside className="flex h-full w-[240px] shrink-0 flex-col border-r border-line bg-[#0D0E13]">
      {/* Logo row matching toolbar height */}
      <div className="flex h-[48px] shrink-0 items-center justify-between border-b border-line px-4">
        <button
          type="button"
          onClick={onExitToLanding}
          title="Return to landing page"
          className="rounded-[7px] transition-opacity hover:opacity-85"
        >
          <BrandMark />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-ink-muted hover:bg-surface hover:text-ink-primary lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto pc-scrollbar px-2.5 py-3 space-y-5" aria-label="Workspace navigation">
        <div className="space-y-0.5">
          <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-ink-muted">
            Workspace
          </div>
          {PRIMARY_ITEMS.map(({ id, label, Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex w-full items-center justify-between rounded-[7px] px-2.5 py-[7px] text-[13px] font-medium transition-colors duration-150',
                  active
                    ? 'bg-accent-violet/[0.11] text-ink-primary'
                    : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                )}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-accent-violet"
                    aria-hidden="true"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      'h-[15px] w-[15px] shrink-0 transition-colors',
                      active ? 'text-accent-violet' : 'text-ink-muted group-hover:text-ink-secondary'
                    )}
                  />
                  <span className="truncate">{label}</span>
                </span>
                {id === 'profiles' && (
                  <span className="font-mono text-[10.5px] text-ink-muted tabular-nums">
                    {profileCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-ink-muted">
            Explore
          </div>
          {LIBRARY_ITEMS.map(({ id, label, Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-[13px] font-medium transition-colors duration-150',
                  active
                    ? 'bg-accent-violet/[0.11] text-ink-primary'
                    : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                )}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-accent-violet"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    'h-[15px] w-[15px] shrink-0 transition-colors',
                    active ? 'text-accent-violet' : 'text-ink-muted group-hover:text-ink-secondary'
                  )}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-line-subtle pt-3">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            aria-current={route === 'settings' ? 'page' : undefined}
            className={cn(
              'group relative flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-[13px] font-medium transition-colors duration-150',
              route === 'settings'
                ? 'bg-accent-violet/[0.11] text-ink-primary'
                : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
            )}
          >
            {route === 'settings' && (
              <span
                className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-accent-violet"
                aria-hidden="true"
              />
            )}
            <Settings
              className={cn(
                'h-[15px] w-[15px] shrink-0 transition-colors',
                route === 'settings'
                  ? 'text-accent-violet'
                  : 'text-ink-muted group-hover:text-ink-secondary'
              )}
            />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* Bottom links */}
      <div className="shrink-0 border-t border-line p-2.5 space-y-1">
        <button
          type="button"
          onClick={onExitToLanding}
          className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[12px] text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to website</span>
        </button>

        <a
          href={SITE_CONFIG.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-2 rounded-[7px] border border-line-subtle bg-surface/60 px-2.5 py-2 transition-colors hover:border-line-strong hover:bg-surface"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Github className="h-3.5 w-3.5 shrink-0 text-ink-secondary group-hover:text-ink-primary" />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-medium text-ink-primary">
                GitHub repository
              </div>
              <div className="truncate font-mono text-[10px] text-ink-muted">
                {SITE_CONFIG.repoSlug}
              </div>
            </div>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary" />
        </a>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop pinned 240px rail */}
      <div className="hidden lg:block h-full shrink-0">{navContent}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-[#06070A]/75 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-panel pc-animate-in">{navContent}</div>
        </div>
      )}
    </>
  );
}
