export const SITE_CONFIG = {
  name: 'ProfileCraft',
  tagline: 'Your GitHub profile. Your identity.',
  description:
    'Design a developer profile that actually represents your work. Build beautiful README files without writing Markdown.',
  // Update this constant to point to your published repository URL.
  repoSlug: 'profilecraft/profilecraft',
  repoUrl: 'https://github.com/profilecraft/profilecraft',
  issuesUrl: 'https://github.com/profilecraft/profilecraft/issues',
  discussionsUrl: 'https://github.com/profilecraft/profilecraft/discussions',
  license: 'MIT',
  cloneCommand: 'git clone https://github.com/profilecraft/profilecraft.git',
  devCommands: 'cd profilecraft\nnpm install\nnpm run dev',
} as const;

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Themes', href: '#themes' },
  { label: 'Community', href: '#community' },
] as const;
