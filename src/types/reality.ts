import type { LanguageStat, PinnedProject, SocialLink, ThemePreset } from './profile';

export type WorkspaceMode = 'studio' | 'reality';

export type RealityScenePreset = 'garage';

export type GarageLightingMood = 'midnight' | 'studio' | 'violet';

export type CarFinish = 'gloss' | 'satin' | 'matte';

export type CarWheelStyle = 'split5' | 'turbine' | 'mesh';

export type CarWheelFinish = 'silver' | 'gunmetal' | 'black' | 'titanium';

export type CarTyreFinish = 'matte' | 'satin';

export type CameraPreset = 'hero' | 'front' | 'side' | 'rear' | 'top' | 'displays';

export type ExhibitionZoneId = 'overview' | 'about' | 'skills' | 'github' | 'projects';

export interface CarConfig {
  paint: string;
  finish: CarFinish;
  wheelStyle: CarWheelStyle;
  wheelFinish?: CarWheelFinish;
  tyreFinish?: CarTyreFinish;
  caliperColor: string;
  spoiler: boolean;
  headlightsOn: boolean;
}

export interface RealitySceneConfig {
  scene: RealityScenePreset;
  lightingMood: GarageLightingMood;
  autoOrbit: boolean;
  cameraPreset?: CameraPreset;
  car?: CarConfig;
}

export const DEFAULT_CAR_CONFIG: CarConfig = {
  paint: '#AEB6BF',
  finish: 'gloss',
  wheelStyle: 'split5',
  wheelFinish: 'silver',
  tyreFinish: 'matte',
  caliperColor: '#1A1C20',
  spoiler: false,
  headlightsOn: true,
};

export const DEFAULT_REALITY_CONFIG: RealitySceneConfig = {
  scene: 'garage',
  lightingMood: 'studio',
  autoOrbit: false,
  cameraPreset: 'hero',
  car: DEFAULT_CAR_CONFIG,
};

export interface CarPaintSwatch {
  label: string;
  value: string;
  category: 'Metallic' | 'Solid' | 'Satin';
}

export const CAR_PAINT_SWATCHES: readonly CarPaintSwatch[] = [
  { label: 'GT Silver', value: '#AEB6BF', category: 'Metallic' },
  { label: 'Chalk', value: '#C9C6BB', category: 'Satin' },
  { label: 'Guards Red', value: '#871D2A', category: 'Solid' },
  { label: 'Gentian Blue', value: '#193653', category: 'Metallic' },
  { label: 'Jet Black', value: '#111316', category: 'Metallic' },
  { label: 'Graphite Grey', value: '#45494D', category: 'Metallic' },
  { label: 'Racing Yellow', value: '#D9B52B', category: 'Solid' },
  { label: 'Oak Green', value: '#254A3C', category: 'Metallic' },
] as const;

export const WHEEL_FINISH_OPTIONS: Array<{ id: CarWheelFinish; label: string }> = [
  { id: 'silver', label: 'Platinum Silver' },
  { id: 'gunmetal', label: 'Satin Gunmetal' },
  { id: 'black', label: 'Gloss Black' },
  { id: 'titanium', label: 'Titanium Grey' },
];

export const TYRE_FINISH_OPTIONS: Array<{ id: CarTyreFinish; label: string }> = [
  { id: 'matte', label: 'Matte Rubber' },
  { id: 'satin', label: 'Satin Dressed' },
];

export const CALIPER_SWATCHES = [
  { label: 'Black', value: '#1A1C20' },
  { label: 'Red', value: '#A31924' },
  { label: 'Yellow', value: '#D6A81E' },
] as const;

export const PORSCHE_MODEL_ATTRIBUTION = {
  title: '(FREE) Porsche 911 Carrera 4S',
  author: 'Karol Miklas',
  authorUrl: 'https://sketchfab.com/karolmiklas',
  sourceUrl:
    'https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf',
  licenseName: 'CC BY-SA 4.0',
  licenseUrl: 'http://creativecommons.org/licenses/by-sa/4.0/',
} as const;

/**
 * Pure derived view model read by Reality Mode (and future standalone exports).
 * Always computed from ReadmeState + active ThemePreset so ReadmeState remains
 * the single source of truth with zero duplicated state.
 */
export interface SharedPortfolio {
  schemaVersion: 1;
  identity: {
    name: string;
    username: string;
    role: string;
    location: string;
    company: string;
    website: string;
    bio: string;
    about?: string;
    badges?: string[];
    avatarInitials: string;
    avatarUrl?: string;
  };
  socialLinks: SocialLink[];
  techStack: string[];
  projects: PinnedProject[];
  stats: {
    isIllustrative: boolean;
    repositoriesLabel: string;
    followersLabel?: string;
    followingLabel?: string;
    starsLabel?: string;
    commitsLabel?: string;
    pullRequestsLabel?: string;
    issuesLabel?: string;
    streakLabel?: string;
    languages: LanguageStat[];
  };
  activity?: {
    weeks: 20 | 28 | 36;
    currentlyWorkingOn: string;
    currentlyLearning: string;
  };
  appearance: {
    themeId: string;
    themeName: string;
    accentColor: string;
    secondaryColor: string;
    bgColor: string;
    surfaceColor: string;
    isLight: boolean;
  };
  reality: Required<RealitySceneConfig>;
}

export type SharedPortfolioThemeInput = Pick<ThemePreset, 'id' | 'name' | 'tokens'>;
