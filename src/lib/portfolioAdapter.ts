import { getThemeById } from '../data/themes';
import type { ReadmeState, ThemePreset } from '../types/profile';
import {
  DEFAULT_CAR_CONFIG,
  DEFAULT_REALITY_CONFIG,
  type CameraPreset,
  type CarConfig,
  type CarFinish,
  type CarTyreFinish,
  type CarWheelFinish,
  type CarWheelStyle,
  type RealitySceneConfig,
  type SharedPortfolio,
} from '../types/reality';

export function resolveCarConfig(raw?: Partial<CarConfig>): CarConfig {
  const finish: CarFinish =
    raw?.finish === 'satin' || raw?.finish === 'matte' || raw?.finish === 'gloss'
      ? raw.finish
      : DEFAULT_CAR_CONFIG.finish;

  const wheelStyle: CarWheelStyle =
    raw?.wheelStyle === 'turbine' || raw?.wheelStyle === 'mesh' || raw?.wheelStyle === 'split5'
      ? raw.wheelStyle
      : DEFAULT_CAR_CONFIG.wheelStyle;

  const wheelFinish: CarWheelFinish =
    raw?.wheelFinish === 'gunmetal' ||
    raw?.wheelFinish === 'black' ||
    raw?.wheelFinish === 'titanium' ||
    raw?.wheelFinish === 'silver'
      ? raw.wheelFinish
      : DEFAULT_CAR_CONFIG.wheelFinish ?? 'silver';

  const tyreFinish: CarTyreFinish =
    raw?.tyreFinish === 'satin' || raw?.tyreFinish === 'matte'
      ? raw.tyreFinish
      : DEFAULT_CAR_CONFIG.tyreFinish ?? 'matte';

  return {
    paint: typeof raw?.paint === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.paint)
      ? raw.paint
      : DEFAULT_CAR_CONFIG.paint,
    finish,
    wheelStyle,
    wheelFinish,
    tyreFinish,
    caliperColor: typeof raw?.caliperColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.caliperColor)
      ? raw.caliperColor
      : DEFAULT_CAR_CONFIG.caliperColor,
    spoiler: typeof raw?.spoiler === 'boolean' ? raw.spoiler : DEFAULT_CAR_CONFIG.spoiler,
    headlightsOn:
      typeof raw?.headlightsOn === 'boolean' ? raw.headlightsOn : DEFAULT_CAR_CONFIG.headlightsOn,
  };
}

/**
 * Safely normalizes an optional persisted reality config without breaking
 * older ReadmeState drafts saved before Reality Mode existed.
 */
export function resolveRealityConfig(
  raw?: Partial<RealitySceneConfig>
): Required<RealitySceneConfig> {
  const mood =
    raw?.lightingMood === 'studio' || raw?.lightingMood === 'violet' || raw?.lightingMood === 'midnight'
      ? raw.lightingMood
      : DEFAULT_REALITY_CONFIG.lightingMood;

  const validPresets: CameraPreset[] = ['hero', 'front', 'side', 'rear', 'top', 'displays'];
  const cameraPreset: CameraPreset =
    raw?.cameraPreset && validPresets.includes(raw.cameraPreset)
      ? raw.cameraPreset
      : 'hero';

  return {
    scene: 'garage',
    lightingMood: mood,
    autoOrbit: typeof raw?.autoOrbit === 'boolean' ? raw.autoOrbit : DEFAULT_REALITY_CONFIG.autoOrbit,
    cameraPreset,
    car: resolveCarConfig(raw?.car),
  };
}

/**
 * Pure read-only adapter deriving the canonical SharedPortfolio payload from
 * ReadmeState. Does not clone into a separate store or mutate source state.
 */
export function toSharedPortfolio(
  state: ReadmeState,
  customThemes: ThemePreset[] = []
): SharedPortfolio {
  const theme = getThemeById(state.themeId, customThemes);
  const { profile } = state;

  return {
    schemaVersion: 1,
    identity: {
      name: profile.name || profile.username || 'Developer',
      username: profile.username || 'username',
      role: profile.role,
      location: profile.location,
      company: profile.company,
      website: profile.website,
      bio: profile.bio,
      about: profile.about,
      badges: profile.badges,
      avatarInitials: profile.avatarInitials,
      avatarUrl: profile.avatarUrl,
    },
    socialLinks: profile.socialLinks,
    techStack: profile.techStack,
    projects: profile.projects,
    stats: {
      isIllustrative: profile.stats.isIllustrative,
      repositoriesLabel: profile.stats.repositoriesLabel,
      followersLabel: profile.stats.followersLabel,
      followingLabel: profile.stats.followingLabel,
      starsLabel: profile.stats.starsLabel,
      commitsLabel: profile.stats.commitsLabel,
      pullRequestsLabel: profile.stats.pullRequestsLabel,
      issuesLabel: profile.stats.issuesLabel,
      streakLabel: profile.stats.streakLabel,
      languages: profile.stats.languages,
    },
    activity: {
      weeks: profile.graphConfig.weeks,
      currentlyWorkingOn: profile.currentlyWorkingOn,
      currentlyLearning: profile.currentlyLearning,
    },
    appearance: {
      themeId: theme.id,
      themeName: theme.name,
      accentColor: state.accentOverride ?? theme.tokens.accent,
      secondaryColor: theme.tokens.accentSecondary,
      bgColor: theme.tokens.bg,
      surfaceColor: theme.tokens.surface,
      isLight: theme.tokens.isLight,
    },
    reality: resolveRealityConfig(state.reality),
  };
}
