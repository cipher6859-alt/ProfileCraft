import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  Redo2,
  Undo2,
} from 'lucide-react';
import { getThemeById } from '../../data/themes';
import { cn } from '../../lib/utils';
import type { ThemePreset } from '../../types/profile';

interface EditorToolbarProps {
  themes: ThemePreset[];
  customThemes: ThemePreset[];
  profileLabel: string;
  username: string;
  themeId: string;
  canUndo: boolean;
  canRedo: boolean;
  previewOpen: boolean;
  onOpenMobileSidebar: () => void;
  onRenameProfile: (label: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSelectTheme: (themeId: string) => void;
  onTogglePreview: () => void;
  onExport: () => void;
}

export function EditorToolbar({
  themes,
  customThemes,
  profileLabel,
  username,
  themeId,
  canUndo,
  canRedo,
  previewOpen,
  onOpenMobileSidebar,
  onRenameProfile,
  onUndo,
  onRedo,
  onSelectTheme,
  onTogglePreview,
  onExport,
}: EditorToolbarProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(profileLabel);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeTheme = getThemeById(themeId, customThemes);

  useEffect(() => {
    setDraftTitle(profileLabel);
  }, [profileLabel]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [themeMenuOpen]);

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== profileLabel) {
      onRenameProfile(trimmed);
    } else {
      setDraftTitle(profileLabel);
    }
  };

  return (
    <header className="flex h-[48px] shrink-0 items-center justify-between gap-3 border-b border-line bg-[#0D0E13] px-3 sm:px-4">
      {/* Left: mobile menu + current profile name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open workspace navigation"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-line bg-surface text-ink-secondary hover:text-ink-primary lg:hidden"
        >
          <Menu className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          {editingTitle ? (
            <input
              type="text"
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setDraftTitle(profileLabel);
                  setEditingTitle(false);
                }
              }}
              aria-label="Edit profile workspace name"
              className="h-7 w-[180px] sm:w-[220px] rounded-[6px] border border-accent-violet bg-canvas px-2 text-[13px] font-medium text-ink-primary focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              title="Click to rename profile"
              className="truncate rounded-[6px] px-1.5 py-0.5 text-[13px] font-medium tracking-[-0.01em] text-ink-primary transition-colors hover:bg-surface"
            >
              {profileLabel}
            </button>
          )}
          <span className="hidden md:inline-block h-3.5 w-px bg-line" aria-hidden="true" />
          <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted truncate">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-violet/75" />
            {username || 'username'}/README.md
          </span>
        </div>
      </div>

      {/* Right: Undo/Redo, Theme selector, Preview toggle, Export */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Undo / Redo */}
        <div className="inline-flex items-center rounded-[7px] border border-line bg-surface/60 p-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="flex h-6 w-6 items-center justify-center rounded-[5px] text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-30 disabled:pointer-events-none"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="flex h-6 w-6 items-center justify-center rounded-[5px] text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-30 disabled:pointer-events-none"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Theme dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setThemeMenuOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={themeMenuOpen}
            className="inline-flex h-7 items-center gap-1.5 rounded-[7px] border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-primary transition-colors hover:border-line-strong"
          >
            <span
              className="h-2.5 w-2.5 rounded-[2.5px] border border-white/15"
              style={{ backgroundColor: activeTheme.tokens.accent }}
            />
            <span className="hidden sm:inline">{activeTheme.name}</span>
            <ChevronDown className="h-3 w-3 text-ink-muted" />
          </button>

          {themeMenuOpen && (
            <div
              role="listbox"
              aria-label="Select README theme"
              className="absolute right-0 top-9 z-30 w-[224px] max-h-[320px] overflow-y-auto pc-scrollbar rounded-[9px] border border-line-strong bg-surface-elevated p-1 shadow-panel pc-animate-in"
            >
              {themes.map((theme) => {
                const selected = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onSelectTheme(theme.id);
                      setThemeMenuOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-left text-[12px] transition-colors',
                      selected
                        ? 'bg-accent-violet/[0.12] text-ink-primary'
                        : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-[2.5px] border border-white/15"
                        style={{ backgroundColor: theme.tokens.accent }}
                      />
                      <span className="font-medium">{theme.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-ink-muted">
                        {theme.tokens.isLight ? 'Light' : 'Dark'}
                      </span>
                      {selected && <Check className="h-3 w-3 text-accent-violet" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Preview toggle */}
        <button
          type="button"
          onClick={onTogglePreview}
          aria-pressed={previewOpen}
          title={previewOpen ? 'Hide live preview' : 'Show live preview'}
          className={cn(
            'inline-flex h-7 items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors',
            previewOpen
              ? 'border-line-strong bg-surface-elevated text-ink-primary'
              : 'border-line bg-surface text-ink-secondary hover:text-ink-primary'
          )}
        >
          {previewOpen ? (
            <PanelRightClose className="h-3.5 w-3.5 text-accent-violet" />
          ) : (
            <PanelRightOpen className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">Preview</span>
        </button>

        {/* Export README.md */}
        <button
          type="button"
          onClick={onExport}
          className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-accent-violet px-2.5 sm:px-3 text-[12px] font-medium text-[#0B0C10] transition-colors hover:bg-accent-violet-hover active:translate-y-[0.5px]"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Export README.md</span>
          <span className="sm:hidden">Export</span>
        </button>
      </div>
    </header>
  );
}
