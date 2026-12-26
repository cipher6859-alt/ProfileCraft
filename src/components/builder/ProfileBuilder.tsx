import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useSupabaseAuth } from '../../hooks/useSupabaseAuth';
import { downloadTextFile } from '../../lib/clipboard';
import { toSharedPortfolio } from '../../lib/portfolioAdapter';
import type {
  BadgeStyle,
  CustomSection,
  EditorRoute,
  GraphConfig,
  LayoutDensity,
  ProfileData,
  SavedProfile,
  SectionId,
  SocialLink,
  StatsConfig,
  ThemePreset,
  WorkspacePreferences,
} from '../../types/profile';
import type { RealitySceneConfig, WorkspaceMode } from '../../types/reality';
import { RealityLoadingFallback } from '../reality/RealityFallback';
import { PublishModal } from '../modals/PublishModal';
import { CenterEditor } from './CenterEditor';
import { EditorSidebar } from './EditorSidebar';
import { EditorToolbar } from './EditorToolbar';
import { RightPreviewPane } from './RightPreviewPane';
import { WorkspaceViews } from './WorkspaceViews';

// Lazy-loaded so Three.js, React Three Fiber, and Drei stay strictly out of the initial bundle.
const LazyRealityViewport = lazy(() => import('../reality/RealityViewport'));

interface ProfileBuilderProps {
  open: boolean;
  initialRoute?: EditorRoute;
  themes: ThemePreset[];
  customThemes: ThemePreset[];
  favoriteIds: string[];
  activeProfile: SavedProfile;
  profiles: SavedProfile[];
  preferences: WorkspacePreferences;
  markdown: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onRenameProfile: (label: string) => void;
  onCreateProfile: (preset?: 'blank' | 'maya' | 'daniel') => void;
  onDuplicateProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onSelectTheme: (id: string) => void;
  onToggleFavoriteTheme: (id: string) => void;
  onPreviewTheme: (theme: ThemePreset) => void;
  onCreateTheme: () => void;
  onDeleteCustomTheme: (id: string) => void;
  onChangeBadgeStyle: (style: BadgeStyle) => void;
  onChangeDensity: (density: LayoutDensity) => void;
  onChangeAccent: (accent: string | null) => void;
  onUpdateRealityConfig: (patch: Partial<RealitySceneConfig>) => void;
  onUpdateProfile: (patch: Partial<ProfileData>) => void;
  onReplaceProfile: (profile: ProfileData) => void;
  onUpdateStatsConfig: (patch: Partial<StatsConfig>) => void;
  onUpdateGraphConfig: (patch: Partial<GraphConfig>) => void;
  onToggleTech: (techId: string) => void;
  onAddSocialLink: () => void;
  onUpdateSocialLink: (id: string, patch: Partial<SocialLink>) => void;
  onRemoveSocialLink: (id: string) => void;
  onAddCustomSection: (template?: { title: string; content: string }) => SectionId;
  onUpdateCustomSection: (id: string, patch: Partial<Omit<CustomSection, 'id'>>) => void;
  onRemoveCustomSection: (id: string) => void;
  onToggleSection: (id: SectionId) => void;
  onMoveSection: (id: SectionId, direction: 'up' | 'down') => void;
  onReorderSections: (sourceId: SectionId, targetId: SectionId, position: 'before' | 'after') => void;
  onUpdatePreferences: (patch: Partial<WorkspacePreferences>) => void;
  onResetActiveProfile: () => void;
  onResetWorkspaceAll: () => void;
  onOpenSubmitTheme: () => void;
  onCopySuccess: (message: string) => void;
}

export function ProfileBuilder({
  open,
  initialRoute = 'builder',
  themes,
  customThemes,
  favoriteIds,
  activeProfile,
  profiles,
  preferences,
  markdown,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClose,
  onSelectProfile,
  onRenameProfile,
  onCreateProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onSelectTheme,
  onToggleFavoriteTheme,
  onPreviewTheme,
  onCreateTheme,
  onDeleteCustomTheme,
  onChangeBadgeStyle,
  onChangeDensity,
  onChangeAccent,
  onUpdateRealityConfig,
  onUpdateProfile,
  onReplaceProfile,
  onUpdateStatsConfig,
  onUpdateGraphConfig,
  onToggleTech,
  onAddSocialLink,
  onUpdateSocialLink,
  onRemoveSocialLink,
  onAddCustomSection,
  onUpdateCustomSection,
  onRemoveCustomSection,
  onToggleSection,
  onMoveSection,
  onReorderSections,
  onUpdatePreferences,
  onResetActiveProfile,
  onResetWorkspaceAll,
  onOpenSubmitTheme,
  onCopySuccess,
}: ProfileBuilderProps) {
  const [route, setRoute] = useState<EditorRoute>(initialRoute);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('studio');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [publishOpen, setPublishOpen] = useState(false);
  const auth = useSupabaseAuth();
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>(
    preferences.defaultPreviewMode
  );

  const state = activeProfile.data;
  const sharedPortfolio = useMemo(
    () => toSharedPortfolio(state, customThemes),
    [state, customThemes]
  );

  useEffect(() => {
    if (open) {
      setRoute(initialRoute);
    }
  }, [open, initialRoute]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z' && !isTextInput) {
        event.preventDefault();
        if (event.shiftKey) onRedo();
        else onUndo();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y' && !isTextInput) {
        event.preventDefault();
        onRedo();
        return;
      }

      if (event.key === 'Escape' && !isTextInput) {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onUndo, onRedo, onClose]);

  if (!open) return null;

  const handleExport = () => {
    downloadTextFile('README.md', markdown);
    onCopySuccess('Exported README.md');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex h-screen w-screen overflow-hidden bg-canvas text-ink-primary"
      role="dialog"
      aria-modal="true"
      aria-label="ProfileCraft Workspace Editor"
    >
      {/* Panel 1: Left Sidebar — 240px fixed */}
      <EditorSidebar
        route={route}
        profileCount={profiles.length}
        mobileOpen={mobileSidebarOpen}
        onSelectRoute={(nextRoute) => {
          setRoute(nextRoute);
          if (workspaceMode === 'reality') setWorkspaceMode('studio');
        }}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExitToLanding={onClose}
      />

      {/* Right Workspace Column: Toolbar + (Studio panels OR Reality 3D viewport) */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        <EditorToolbar
          themes={themes}
          customThemes={customThemes}
          profileLabel={activeProfile.label}
          username={state.profile.username}
          themeId={state.themeId}
          workspaceMode={workspaceMode}
          canUndo={canUndo}
          canRedo={canRedo}
          previewOpen={previewOpen}
          isAuthenticated={Boolean(auth.user)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onRenameProfile={onRenameProfile}
          onChangeWorkspaceMode={setWorkspaceMode}
          onUndo={onUndo}
          onRedo={onRedo}
          onSelectTheme={onSelectTheme}
          onTogglePreview={() => setPreviewOpen((prev) => !prev)}
          onOpenPublish={() => setPublishOpen(true)}
          onExport={handleExport}
        />

        {workspaceMode === 'reality' ? (
          <div className="flex-1 min-h-0 overflow-hidden">
            <Suspense fallback={<RealityLoadingFallback />}>
              <LazyRealityViewport
                portfolio={sharedPortfolio}
                onUpdateRealityConfig={onUpdateRealityConfig}
                onBackToStudio={() => setWorkspaceMode('studio')}
              />
            </Suspense>
          </div>
        ) : (
        <div className="flex flex-1 flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* Panel 2: Center Editor / Active Workspace View */}
          {route === 'builder' ? (
            <CenterEditor
              profile={state.profile}
              sections={state.sections}
              onUpdateProfile={onUpdateProfile}
              onReplaceProfile={onReplaceProfile}
              onUpdateStatsConfig={onUpdateStatsConfig}
              onUpdateGraphConfig={onUpdateGraphConfig}
              onToggleTech={onToggleTech}
              onAddSocialLink={onAddSocialLink}
              onUpdateSocialLink={onUpdateSocialLink}
              onRemoveSocialLink={onRemoveSocialLink}
              onAddCustomSection={onAddCustomSection}
              onUpdateCustomSection={onUpdateCustomSection}
              onRemoveCustomSection={onRemoveCustomSection}
              onToggleSection={onToggleSection}
              onMoveSection={onMoveSection}
              onReorderSections={onReorderSections}
              onNotify={onCopySuccess}
            />
          ) : (
            <WorkspaceViews
              route={route}
              themes={themes}
              customThemes={customThemes}
              favoriteIds={favoriteIds}
              activeProfile={activeProfile}
              profiles={profiles}
              preferences={preferences}
              onNavigate={setRoute}
              onSelectProfile={onSelectProfile}
              onCreateProfile={onCreateProfile}
              onDuplicateProfile={onDuplicateProfile}
              onDeleteProfile={onDeleteProfile}
              onSelectTheme={onSelectTheme}
              onToggleFavorite={onToggleFavoriteTheme}
              onPreviewTheme={onPreviewTheme}
              onCreateTheme={onCreateTheme}
              onDeleteCustomTheme={onDeleteCustomTheme}
              onChangeBadgeStyle={onChangeBadgeStyle}
              onChangeDensity={onChangeDensity}
              onChangeAccent={onChangeAccent}
              onToggleSection={onToggleSection}
              onAddCustomSection={onAddCustomSection}
              onUpdatePreferences={onUpdatePreferences}
              onResetActiveProfile={onResetActiveProfile}
              onResetWorkspaceAll={onResetWorkspaceAll}
              onOpenSubmitTheme={onOpenSubmitTheme}
              onNotify={onCopySuccess}
            />
          )}

          {/* Panel 3: Right Live Preview — ~40% width */}
          <RightPreviewPane
            open={previewOpen}
            customThemes={customThemes}
            state={state}
            markdown={markdown}
            previewMode={previewMode}
            showAttribution={preferences.showStatsAttribution}
            onChangePreviewMode={setPreviewMode}
            onCopySuccess={onCopySuccess}
          />
        </div>
        )}
      </div>

      <PublishModal
        open={publishOpen}
        portfolio={sharedPortfolio}
        auth={auth}
        onClose={() => setPublishOpen(false)}
        onNotify={onCopySuccess}
      />
    </div>
  );
}
