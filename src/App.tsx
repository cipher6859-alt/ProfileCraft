import { useCallback, useMemo, useRef, useState } from 'react';
import { ProfileBuilder } from './components/builder/ProfileBuilder';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { CreateThemeModal } from './components/modals/CreateThemeModal';
import { RepoModal } from './components/modals/RepoModal';
import { SubmitThemeModal } from './components/modals/SubmitThemeModal';
import { ThemePreviewModal } from './components/modals/ThemePreviewModal';
import { CommunityGallery } from './components/sections/CommunityGallery';
import { FeatureShowcase } from './components/sections/FeatureShowcase';
import { FinalCta } from './components/sections/FinalCta';
import { Hero } from './components/sections/Hero';
import { OpenSourceSection } from './components/sections/OpenSourceSection';
import { ThemeShowcase } from './components/sections/ThemeShowcase';
import { WorkflowSteps } from './components/sections/WorkflowSteps';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { useThemeLibrary } from './hooks/useThemeLibrary';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import { generateReadmeMarkdown } from './lib/markdown';
import type { EditorRoute, ThemePreset } from './types/profile';

export function App() {
  const {
    allThemes,
    customThemes,
    favoriteIds,
    isFavorite,
    toggleFavorite,
    addCustomTheme,
    deleteCustomTheme,
  } = useThemeLibrary();

  const {
    activeProfile,
    profiles,
    preferences,
    state,
    canUndo,
    canRedo,
    undo,
    redo,
    setThemeId,
    setBadgeStyle,
    setDensity,
    setAccentOverride,
    updateProfile,
    replaceProfile,
    updateStatsConfig,
    updateGraphConfig,
    toggleTech,
    addSocialLink,
    updateSocialLink,
    removeSocialLink,
    addCustomSection,
    updateCustomSection,
    removeCustomSection,
    toggleSection,
    moveSection,
    reorderSections,
    selectProfile,
    renameActiveProfile,
    createProfile,
    duplicateProfile,
    deleteProfile,
    updatePreferences,
    resetActiveProfile,
    resetWorkspaceAll,
  } = useWorkspaceState();

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderInitialRoute, setBuilderInitialRoute] = useState<EditorRoute>('builder');
  const [repoModalOpen, setRepoModalOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [createThemeOpen, setCreateThemeOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<ThemePreset | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const markdown = useMemo(
    () => generateReadmeMarkdown(state, customThemes),
    [state, customThemes]
  );

  const applyThemeById = useCallback(
    (themeId: string) => {
      const target = allThemes.find((t) => t.id === themeId);
      setThemeId(themeId, target);
    },
    [allThemes, setThemeId]
  );

  const openBuilder = useCallback((route: EditorRoute = 'builder') => {
    setBuilderInitialRoute(route);
    setBuilderOpen(true);
  }, []);

  const openBuilderWithTheme = useCallback(
    (themeId: string) => {
      applyThemeById(themeId);
      setBuilderInitialRoute('builder');
      setBuilderOpen(true);
    },
    [applyThemeById]
  );

  const handleSaveCustomTheme = useCallback(
    (theme: ThemePreset, applyImmediately: boolean) => {
      addCustomTheme(theme);
      if (applyImmediately) {
        setThemeId(theme.id, theme);
        showToast(`Saved & applied “${theme.name}”`);
      } else {
        showToast(`Saved “${theme.name}” to Theme Gallery`);
      }
    },
    [addCustomTheme, setThemeId, showToast]
  );

  const handleDeleteCustomTheme = useCallback(
    (id: string) => {
      deleteCustomTheme(id);
      if (state.themeId === id) {
        setThemeId('midnight');
      }
      showToast('Deleted custom theme', 'info');
    },
    [deleteCustomTheme, state.themeId, setThemeId, showToast]
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const already = isFavorite(id);
      toggleFavorite(id);
      showToast(already ? 'Removed from favorites' : 'Added to favorites', 'info');
    },
    [isFavorite, toggleFavorite, showToast]
  );

  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <Navbar
        onOpenRepo={() => setRepoModalOpen(true)}
        onStartBuilding={() => openBuilder('builder')}
      />

      <main>
        <Hero
          themes={allThemes}
          customThemes={customThemes}
          activeThemeId={state.themeId}
          sections={state.sections}
          onSelectTheme={applyThemeById}
          onStartBuilding={() => openBuilder('builder')}
          onCopySuccess={showToast}
        />

        <ThemeShowcase
          themes={allThemes}
          customThemes={customThemes}
          state={state}
          onSelectTheme={applyThemeById}
          onChangeBadgeStyle={setBadgeStyle}
          onChangeDensity={setDensity}
          onChangeAccent={setAccentOverride}
          onUseInBuilder={openBuilderWithTheme}
          onCopySuccess={showToast}
        />

        <WorkflowSteps
          profile={state.profile}
          sections={state.sections}
          markdown={markdown}
          onProfileFetched={replaceProfile}
          onToggleSection={toggleSection}
          onCopySuccess={showToast}
          onStartBuilding={() => openBuilder('builder')}
        />

        <FeatureShowcase
          profile={state.profile}
          sections={state.sections}
          markdown={markdown}
          onToggleSection={toggleSection}
          onMoveSection={moveSection}
          onCopySuccess={showToast}
        />

        <CommunityGallery
          themes={allThemes}
          activeThemeId={state.themeId}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onPreviewTheme={setPreviewTheme}
          onUseTheme={openBuilderWithTheme}
          onCreateTheme={() => setCreateThemeOpen(true)}
          onDeleteCustomTheme={handleDeleteCustomTheme}
        />

        <OpenSourceSection
          onOpenSubmitTheme={() => setSubmitModalOpen(true)}
          onCopySuccess={showToast}
        />

        <FinalCta
          onStartBuilding={() => openBuilder('builder')}
          onOpenRepo={() => setRepoModalOpen(true)}
        />
      </main>

      <Footer
        onOpenRepo={() => setRepoModalOpen(true)}
        onOpenSubmitTheme={() => setSubmitModalOpen(true)}
      />

      <ProfileBuilder
        open={builderOpen}
        initialRoute={builderInitialRoute}
        themes={allThemes}
        customThemes={customThemes}
        favoriteIds={favoriteIds}
        activeProfile={activeProfile}
        profiles={profiles}
        preferences={preferences}
        markdown={markdown}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onClose={() => setBuilderOpen(false)}
        onSelectProfile={selectProfile}
        onRenameProfile={renameActiveProfile}
        onCreateProfile={createProfile}
        onDuplicateProfile={duplicateProfile}
        onDeleteProfile={deleteProfile}
        onSelectTheme={applyThemeById}
        onToggleFavoriteTheme={handleToggleFavorite}
        onPreviewTheme={setPreviewTheme}
        onCreateTheme={() => setCreateThemeOpen(true)}
        onDeleteCustomTheme={handleDeleteCustomTheme}
        onChangeBadgeStyle={setBadgeStyle}
        onChangeDensity={setDensity}
        onChangeAccent={setAccentOverride}
        onUpdateProfile={updateProfile}
        onReplaceProfile={replaceProfile}
        onUpdateStatsConfig={updateStatsConfig}
        onUpdateGraphConfig={updateGraphConfig}
        onToggleTech={toggleTech}
        onAddSocialLink={addSocialLink}
        onUpdateSocialLink={updateSocialLink}
        onRemoveSocialLink={removeSocialLink}
        onAddCustomSection={addCustomSection}
        onUpdateCustomSection={updateCustomSection}
        onRemoveCustomSection={removeCustomSection}
        onToggleSection={toggleSection}
        onMoveSection={moveSection}
        onReorderSections={reorderSections}
        onUpdatePreferences={updatePreferences}
        onResetActiveProfile={resetActiveProfile}
        onResetWorkspaceAll={resetWorkspaceAll}
        onOpenSubmitTheme={() => setSubmitModalOpen(true)}
        onCopySuccess={showToast}
      />

      <CreateThemeModal
        open={createThemeOpen}
        previewProfile={state.profile}
        onClose={() => setCreateThemeOpen(false)}
        onSaveTheme={handleSaveCustomTheme}
      />

      <RepoModal
        open={repoModalOpen}
        onClose={() => setRepoModalOpen(false)}
        onCopySuccess={showToast}
      />

      <SubmitThemeModal
        open={submitModalOpen}
        baseThemeId={state.themeId}
        onClose={() => setSubmitModalOpen(false)}
        onCopySuccess={showToast}
      />

      <ThemePreviewModal
        theme={previewTheme}
        customThemes={customThemes}
        isFavorite={previewTheme ? isFavorite(previewTheme.id) : false}
        profile={state.profile}
        onClose={() => setPreviewTheme(null)}
        onToggleFavorite={handleToggleFavorite}
        onUseTheme={openBuilderWithTheme}
        onDeleteCustomTheme={handleDeleteCustomTheme}
        onCopySuccess={showToast}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default App;
