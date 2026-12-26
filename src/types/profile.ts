import type { RealitySceneConfig } from './reality';

export type ThemeCategory =
  | 'Dark'
  | 'Light'
  | 'Minimal'
  | 'Neon'
  | 'Editorial'
  | 'Retro';

export type BadgeStyle = 'minimal' | 'flat' | 'outline';

export type LayoutDensity = 'comfortable' | 'compact';

export type BuiltInSectionId =
  | 'header'
  | 'intro'
  | 'about'
  | 'badges'
  | 'socials'
  | 'stack'
  | 'projects'
  | 'stats'
  | 'activity';

/** Built-in section id or a custom block key formatted as `custom:<id>`. */
export type SectionId = BuiltInSectionId | `custom:${string}`;

export type SocialPlatform =
  | 'github'
  | 'x'
  | 'linkedin'
  | 'website'
  | 'email'
  | 'youtube'
  | 'bluesky'
  | 'mastodon'
  | 'devto';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface StatsConfig {
  showCommits: boolean;
  showPullRequests: boolean;
  showIssues: boolean;
  showRepos: boolean;
  showStreak: boolean;
  showLanguages: boolean;
  layout: 'cards' | 'compact' | 'minimal';
}

export interface GraphConfig {
  weeks: 20 | 28 | 36;
  showLegend: boolean;
  style: 'grid' | 'rounded';
}

export type BannerArtwork =
  | 'midnight'
  | 'aurora'
  | 'minimal'
  | 'terminal'
  | 'neon'
  | 'editorial'
  | 'monochrome'
  | 'cyberpunk';

export type ThemeHeaderStyle = 'banner' | 'centered' | 'terminal' | 'editorial' | 'clean';

export interface ThemeMarkdownConfig {
  /** Real GitHub-renderable header structure. */
  headerStyle: ThemeHeaderStyle;
  /** HTML align attribute supported by GitHub Markdown (`left` or `center`). */
  alignment: 'left' | 'center';
  /** capsule-render.vercel.app SVG banner shape when headerStyle is 'banner' or 'centered'. */
  includeBannerSvg: boolean;
  capsuleType: 'waving' | 'rect' | 'soft' | 'slice' | 'transparent';
  /** Visual banner artwork matching the theme palette inside previews. */
  bannerArtwork: BannerArtwork;
  /** shields.io `style` query param. */
  shieldsStyle: 'flat-square' | 'flat' | 'for-the-badge';
  /** github-readme-stats `hide_border` query param. */
  statsHideBorder: boolean;
  /** github-readme-stats preset name fallback or custom hex styling label. */
  githubCompatibilityNote: string;
}

export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSecondary: string;
  accentSoft: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  heatmap: [string, string, string, string, string];
  isLight: boolean;
  fontMode: 'sans' | 'mono';
}

export interface ThemePreset {
  id: string;
  name: string;
  category: ThemeCategory;
  authorLabel: string;
  shortDesc: string;
  summary: string;
  tags: string[];
  recommendedBadgeStyle: BadgeStyle;
  isCustom?: boolean;
  tokens: ThemeTokens;
  markdown: ThemeMarkdownConfig;
}

export interface SectionConfig {
  id: SectionId;
  label: string;
  description: string;
  enabled: boolean;
  custom?: boolean;
}

export interface LanguageStat {
  name: string;
  percent: number;
  color: string;
}

export interface PinnedProject {
  name: string;
  description: string;
  language: string;
  languageColor: string;
  tag: string;
  url: string;
  stars?: number;
  forks?: number;
}

export interface ProfileStatsSnapshot {
  isIllustrative: boolean;
  commitsLabel: string;
  pullRequestsLabel: string;
  issuesLabel: string;
  repositoriesLabel: string;
  streakLabel: string;
  followersLabel?: string;
  followingLabel?: string;
  starsLabel?: string;
  languages: LanguageStat[];
}

export interface ProfileData {
  name: string;
  username: string;
  role: string;
  location: string;
  company: string;
  website: string;
  bio: string;
  about: string;
  currentlyWorkingOn: string;
  currentlyLearning: string;
  avatarInitials: string;
  avatarUrl?: string;
  badges: string[];
  socialLinks: SocialLink[];
  techStack: string[];
  projects: PinnedProject[];
  customSections: CustomSection[];
  stats: ProfileStatsSnapshot;
  statsConfig: StatsConfig;
  graphConfig: GraphConfig;
}

export interface ReadmeState {
  profile: ProfileData;
  themeId: string;
  badgeStyle: BadgeStyle;
  density: LayoutDensity;
  accentOverride: string | null;
  sections: SectionConfig[];
  /** Optional Reality Mode configuration (backward-compatible with older saved drafts). */
  reality?: RealitySceneConfig;
}

export interface SavedProfile {
  id: string;
  label: string;
  updatedAt: string;
  data: ReadmeState;
}

export type EditorRoute =
  | 'dashboard'
  | 'profiles'
  | 'builder'
  | 'themes'
  | 'components'
  | 'community'
  | 'settings';

export interface WorkspacePreferences {
  defaultPreviewMode: 'desktop' | 'mobile';
  showStatsAttribution: boolean;
  autoSaveHint: boolean;
}

export interface TechItem {
  id: string;
  label: string;
  category: 'Language' | 'Frontend' | 'Backend' | 'Infrastructure';
  color: string;
  badgeSlug: string;
}

export type GitHubFetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface GitHubFetchError {
  kind: 'empty' | 'not_found' | 'rate_limited' | 'network';
  message: string;
  hint: string;
}
