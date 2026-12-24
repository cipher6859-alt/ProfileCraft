import type { ProfileData, ThemePreset } from '../../types/profile';
import { ThemeGalleryGrid } from '../gallery/ThemeGalleryGrid';

interface CommunityGalleryProps {
  themes: ThemePreset[];
  activeThemeId: string;
  favoriteIds: string[];
  previewProfile?: ProfileData;
  onToggleFavorite: (id: string) => void;
  onPreviewTheme: (theme: ThemePreset) => void;
  onUseTheme: (themeId: string) => void;
  onCreateTheme: () => void;
  onDeleteCustomTheme: (id: string) => void;
}

export function CommunityGallery({
  themes,
  activeThemeId,
  favoriteIds,
  previewProfile,
  onToggleFavorite,
  onPreviewTheme,
  onUseTheme,
  onCreateTheme,
  onDeleteCustomTheme,
}: CommunityGalleryProps) {
  return (
    <section id="community" className="border-b border-line-subtle py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <ThemeGalleryGrid
          themes={themes}
          activeThemeId={activeThemeId}
          favoriteIds={favoriteIds}
          previewProfile={previewProfile}
          columns="marketplace"
          showHeader
          onToggleFavorite={onToggleFavorite}
          onPreviewTheme={onPreviewTheme}
          onApplyTheme={onUseTheme}
          onCreateTheme={onCreateTheme}
          onDeleteCustomTheme={onDeleteCustomTheme}
        />
      </div>
    </section>
  );
}
