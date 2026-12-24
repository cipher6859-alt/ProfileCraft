import type { CustomSection, ProfileData } from '../types/profile';

/**
 * Illustrative sample profiles used purely to demonstrate how rendered README
 * layouts look in the preview stage. They do not represent real user counts
 * or customer testimonials.
 */
export const SAMPLE_PROFILE: ProfileData = {
  name: 'Maya Lin',
  username: 'mayalin-dev',
  role: 'Staff Frontend & Tooling Engineer',
  location: 'Seattle, WA',
  company: 'Independent OSS',
  website: 'mayalin.dev',
  bio: 'Designing fast developer interfaces, predictable state machines, and small command-line tools in TypeScript and Rust.',
  about:
    'I spend most days simplifying complex workflows for engineering teams—from **editor internals** and design systems to zero-config build pipelines.\n\n- Previously led frontend architecture for developer tooling products\n- Prefer small, composable libraries with clear TypeScript types\n- Writing notes on UI engineering and systems reliability at [mayalin.dev](https://mayalin.dev)',
  currentlyWorkingOn: 'patchwork — deterministic diff viewer for monorepos',
  currentlyLearning: 'WebGPU compute shaders & CRDT storage layouts',
  avatarInitials: 'ML',
  badges: ['Staff Engineer', 'Seattle, WA', 'TypeScript · Rust', 'Open Source'],
  socialLinks: [
    { id: 'soc-gh', platform: 'github', label: '@mayalin-dev', url: 'https://github.com/mayalin-dev' },
    { id: 'soc-web', platform: 'website', label: 'mayalin.dev', url: 'https://mayalin.dev' },
    { id: 'soc-x', platform: 'x', label: '@mayalin_ui', url: 'https://x.com/mayalin_ui' },
    { id: 'soc-li', platform: 'linkedin', label: 'in/mayalin-dev', url: 'https://linkedin.com' },
  ],
  techStack: ['typescript', 'react', 'nextjs', 'rust', 'go', 'postgres', 'docker', 'tailwind'],
  projects: [
    {
      name: 'patchwork',
      description: 'Keyboard-driven semantic diff engine built for multi-package TypeScript repos.',
      language: 'Rust',
      languageColor: '#DEA584',
      tag: 'CLI / Engine',
      url: 'https://github.com/mayalin-dev/patchwork',
    },
    {
      name: 'gridkit-ui',
      description: 'Zero-dependency layout primitives for dense engineering dashboards.',
      language: 'TypeScript',
      languageColor: '#719AFF',
      tag: 'UI Primitives',
      url: 'https://github.com/mayalin-dev/gridkit-ui',
    },
  ],
  customSections: [
    {
      id: 'notes',
      title: 'Recent Writing',
      content:
        '- [Designing predictable keyboard shortcuts](https://mayalin.dev) — focus traps, chord menus, and accessibility\n- [Why I stopped using magic CSS wrappers](https://mayalin.dev) — trading abstraction for clarity',
    },
  ],
  stats: {
    isIllustrative: true,
    commitsLabel: '842',
    pullRequestsLabel: '119',
    issuesLabel: '47',
    repositoriesLabel: '28',
    streakLabel: '19d',
    languages: [
      { name: 'TypeScript', percent: 48, color: '#9B8AFF' },
      { name: 'Rust', percent: 26, color: '#DEA584' },
      { name: 'Go', percent: 15, color: '#719AFF' },
      { name: 'CSS', percent: 11, color: '#6E7488' },
    ],
  },
  statsConfig: {
    showCommits: true,
    showPullRequests: true,
    showIssues: true,
    showRepos: true,
    showStreak: false,
    showLanguages: true,
    layout: 'cards',
  },
  graphConfig: {
    weeks: 28,
    showLegend: true,
    style: 'rounded',
  },
};

export const SECONDARY_SAMPLE_PROFILE: ProfileData = {
  name: 'Daniel Okafor',
  username: 'dokafor-sys',
  role: 'Distributed Systems Engineer',
  location: 'London, UK',
  company: 'Systems Lab',
  website: 'dokafor.io',
  bio: 'Building resilient storage engines, observability pipelines, and low-latency RPC services on Linux.',
  about:
    'Focused on predictable tail latency, clean failure recovery, and readable operational tooling.\n\n- Maintaining segmented log inspectors in **Go** and **Rust**\n- Writing occasional deep-dives on consensus protocols and Linux I/O',
  currentlyWorkingOn: 'raftlog — compact write-ahead log inspector',
  currentlyLearning: 'eBPF socket tracing and io_uring tuning',
  avatarInitials: 'DO',
  badges: ['Systems Engineer', 'London, UK', 'Go · Rust', 'Linux'],
  socialLinks: [
    { id: 'soc-d-gh', platform: 'github', label: '@dokafor-sys', url: 'https://github.com/dokafor-sys' },
    { id: 'soc-d-web', platform: 'website', label: 'dokafor.io', url: 'https://dokafor.io' },
    { id: 'soc-d-mail', platform: 'email', label: 'hello@dokafor.io', url: 'mailto:hello@dokafor.io' },
  ],
  techStack: ['go', 'rust', 'linux', 'docker', 'kubernetes', 'postgres', 'redis', 'git'],
  projects: [
    {
      name: 'raftlog',
      description: 'Inspect segmented Raft logs and replay cluster elections locally.',
      language: 'Go',
      languageColor: '#00ADD8',
      tag: 'Distributed',
      url: 'https://github.com/dokafor-sys/raftlog',
    },
    {
      name: 'tracefmt',
      description: 'Pipe OpenTelemetry JSON streams into readable terminal flame views.',
      language: 'Rust',
      languageColor: '#DEA584',
      tag: 'Observability',
      url: 'https://github.com/dokafor-sys/tracefmt',
    },
  ],
  customSections: [],
  stats: {
    isIllustrative: true,
    commitsLabel: '614',
    pullRequestsLabel: '83',
    issuesLabel: '31',
    repositoriesLabel: '19',
    streakLabel: '12d',
    languages: [
      { name: 'Go', percent: 52, color: '#719AFF' },
      { name: 'Rust', percent: 29, color: '#DEA584' },
      { name: 'Shell', percent: 12, color: '#5FD19B' },
      { name: 'SQL', percent: 7, color: '#9B8AFF' },
    ],
  },
  statsConfig: {
    showCommits: true,
    showPullRequests: true,
    showIssues: true,
    showRepos: true,
    showStreak: false,
    showLanguages: true,
    layout: 'cards',
  },
  graphConfig: {
    weeks: 28,
    showLegend: true,
    style: 'rounded',
  },
};

export const BLANK_PROFILE_TEMPLATE: ProfileData = {
  name: 'Your Name',
  username: 'your-username',
  role: 'Software Engineer',
  location: '',
  company: '',
  website: '',
  bio: 'Write a concise one-line introduction about what you build.',
  about: 'Share a bit about your background, engineering principles, and the problems you enjoy solving.',
  currentlyWorkingOn: '',
  currentlyLearning: '',
  avatarInitials: 'YN',
  badges: ['Developer', 'Open Source'],
  socialLinks: [
    { id: 'soc-new-gh', platform: 'github', label: 'GitHub', url: 'https://github.com/your-username' },
  ],
  techStack: ['typescript', 'react', 'nodejs'],
  projects: [],
  customSections: [],
  stats: {
    isIllustrative: true,
    commitsLabel: '—',
    pullRequestsLabel: '—',
    issuesLabel: '—',
    repositoriesLabel: '—',
    streakLabel: '—',
    languages: [
      { name: 'TypeScript', percent: 60, color: '#9B8AFF' },
      { name: 'JavaScript', percent: 25, color: '#719AFF' },
      { name: 'CSS', percent: 15, color: '#6E7488' },
    ],
  },
  statsConfig: {
    showCommits: true,
    showPullRequests: true,
    showIssues: true,
    showRepos: true,
    showStreak: false,
    showLanguages: true,
    layout: 'cards',
  },
  graphConfig: {
    weeks: 28,
    showLegend: true,
    style: 'rounded',
  },
};

export const CUSTOM_SECTION_TEMPLATES: Array<Omit<CustomSection, 'id'> & { category: string; hint: string }> = [
  {
    category: 'Writing',
    title: 'Selected Writing',
    hint: 'Link technical essays, postmortems, or engineering notes.',
    content:
      '- [Article title](https://example.com) — concise one-line takeaway\n- [Another note](https://example.com) — short summary of what readers learn',
  },
  {
    category: 'Open Source',
    title: 'Open Source Focus',
    hint: 'Highlight libraries you maintain and how to contribute.',
    content:
      '> Always happy to review well-scoped PRs and minimal bug reproductions.\n\n- **Focus areas:** developer tooling, CLI ergonomics, accessibility\n- **Best way to reach me:** open an issue on the relevant repository',
  },
  {
    category: 'Availability',
    title: 'Collaboration & Availability',
    hint: 'Set clear expectations for speaking, advising, or hiring.',
    content:
      '- **Advisory:** selective architecture and frontend systems reviews\n- **Speaking:** open to practical talks on UI tooling and design systems\n- **Response time:** usually within 2 business days',
  },
  {
    category: 'Reading',
    title: 'Reading & Reference',
    hint: 'Share papers, books, or specs shaping your current work.',
    content:
      '- *Designing Data-Intensive Applications* — Martin Kleppmann\n- *A Philosophy of Software Design* — John Ousterhout\n- Local-first software research notes',
  },
];
