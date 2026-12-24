import type { TechItem } from '../types/profile';

export const TECH_STACK: TechItem[] = [
  { id: 'typescript', label: 'TypeScript', category: 'Language', color: '#3178C6', badgeSlug: 'typescript' },
  { id: 'react', label: 'React', category: 'Frontend', color: '#61DAFB', badgeSlug: 'react' },
  { id: 'nextjs', label: 'Next.js', category: 'Frontend', color: '#E6EDF3', badgeSlug: 'nextdotjs' },
  { id: 'rust', label: 'Rust', category: 'Language', color: '#DEA584', badgeSlug: 'rust' },
  { id: 'go', label: 'Go', category: 'Language', color: '#00ADD8', badgeSlug: 'go' },
  { id: 'python', label: 'Python', category: 'Language', color: '#4B8BBE', badgeSlug: 'python' },
  { id: 'nodejs', label: 'Node.js', category: 'Backend', color: '#68A063', badgeSlug: 'nodedotjs' },
  { id: 'postgres', label: 'PostgreSQL', category: 'Backend', color: '#699ECA', badgeSlug: 'postgresql' },
  { id: 'docker', label: 'Docker', category: 'Infrastructure', color: '#2496ED', badgeSlug: 'docker' },
  { id: 'kubernetes', label: 'Kubernetes', category: 'Infrastructure', color: '#5D8EF0', badgeSlug: 'kubernetes' },
  { id: 'tailwind', label: 'Tailwind', category: 'Frontend', color: '#38BDF8', badgeSlug: 'tailwindcss' },
  { id: 'graphql', label: 'GraphQL', category: 'Backend', color: '#E535AB', badgeSlug: 'graphql' },
  { id: 'redis', label: 'Redis', category: 'Backend', color: '#DC382D', badgeSlug: 'redis' },
  { id: 'linux', label: 'Linux', category: 'Infrastructure', color: '#FCC624', badgeSlug: 'linux' },
  { id: 'git', label: 'Git', category: 'Infrastructure', color: '#F05032', badgeSlug: 'git' },
  { id: 'vite', label: 'Vite', category: 'Frontend', color: '#9B8AFF', badgeSlug: 'vite' },
];

export const TECH_MAP = new Map<string, TechItem>(TECH_STACK.map((item) => [item.id, item]));
