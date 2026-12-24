import { TECH_MAP } from '../../data/techStack';

interface TechIconProps {
  id: string;
  className?: string;
  color?: string;
}

export function TechIcon({ id, className = 'h-3.5 w-3.5', color }: TechIconProps) {
  const item = TECH_MAP.get(id);
  const fill = color ?? item?.color ?? '#9B8AFF';

  switch (id) {
    case 'typescript': {
      const tsColor = color ?? '#5BA4F5';
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill={tsColor} fillOpacity="0.2" stroke={tsColor} strokeWidth="1.6" />
          <path d="M6.5 10.5h5m-2.5 0v6.5m4.2-5.4c.5-.8 1.5-1.1 2.4-.9.9.2 1.5.8 1.5 1.6 0 1.9-3.9 1.5-3.9 3.4 0 .9.8 1.5 1.8 1.5.9 0 1.7-.4 2.1-1" fill="none" stroke={tsColor} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill={fill} />
          <ellipse cx="12" cy="12" rx="9" ry="3.7" stroke={fill} strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9" ry="3.7" stroke={fill} strokeWidth="1.5" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.7" stroke={fill} strokeWidth="1.5" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke={fill} strokeWidth="1.6" />
          <path d="M8.5 16V8l7.5 9.2M15.5 8v4.5" stroke={fill} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'rust':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke={fill} strokeWidth="1.6" strokeDasharray="3 1.8" />
          <path d="M9 15.5V9h3.8a2 2 0 0 1 0 4H9m3.2 0L15 15.5" stroke={fill} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'go':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M3 10.5h3.5M4.5 13.5h2M11 9.5a3 3 0 0 0-3 3v.5a2.8 2.8 0 0 0 5.4.9V12h-2.1" stroke={fill} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="12.5" r="2.8" stroke={fill} strokeWidth="1.6" />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4c-3.5 0-3.5 1.8-3.5 3.5V9h7v1.5H7.2C5 10.5 4 12 4 14.5s1.2 3.5 3.2 3.5H9v-2a2.5 2.5 0 0 1 2.5-2.5h4.2c1.2 0 2.3-.9 2.3-2.2V7.5C18 5.4 16.5 4 12 4Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 20c3.5 0 3.5-1.8 3.5-3.5V15" stroke={fill} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10.2" cy="6.6" r="0.8" fill={fill} />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3.2 19.5 7.5v9L12 20.8 4.5 16.5v-9L12 3.2Z" stroke={fill} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.5 14.5v-5l5 5v-5" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'postgres':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="6.5" ry="2.8" stroke={fill} strokeWidth="1.6" />
          <path d="M5.5 6.5v5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8v-5" stroke={fill} strokeWidth="1.6" />
          <path d="M5.5 11.5v5.5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8v-5.5" stroke={fill} strokeWidth="1.6" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 12.5h13.5c1.5 0 2.7-.5 3.5-1.5-.3 4.8-3.6 7.5-9.2 7.5-4.3 0-7.2-1.8-7.8-6Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="6.5" y="9" width="2.8" height="2.4" rx="0.4" stroke={fill} strokeWidth="1.3" />
          <rect x="10.2" y="9" width="2.8" height="2.4" rx="0.4" stroke={fill} strokeWidth="1.3" />
          <rect x="10.2" y="5.8" width="2.8" height="2.4" rx="0.4" stroke={fill} strokeWidth="1.3" />
        </svg>
      );
    case 'kubernetes':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3.5 19 7v8l-7 4.5L5 15V7l7-3.5Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="12" cy="11.5" r="2.8" stroke={fill} strokeWidth="1.5" />
          <path d="M12 6.5v2.2M12 14.3v2.4M7.8 9l1.9 1.2M14.3 12.8l1.9 1.2M16.2 9l-1.9 1.2M9.7 12.8l-1.9 1.2" stroke={fill} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 6.5c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.4 1 1 2.2 2.2 4.7 2.2 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.4-1-1-2.2-2.2-4.7-2.2Zm-4.8 5.8c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.4 1 1 2.2 2.2 4.7 2.2 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.4-1-1-2.2-2.2-4.7-2.2Z" stroke={fill} strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'graphql':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <polygon points="12,3.5 19.3,7.8 19.3,16.2 12,20.5 4.7,16.2 4.7,7.8" stroke={fill} strokeWidth="1.4" strokeLinejoin="round" />
          <polygon points="12,4.5 18.4,15.6 5.6,15.6" stroke={fill} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="12" cy="3.5" r="1.4" fill={fill} />
          <circle cx="19.3" cy="7.8" r="1.4" fill={fill} />
          <circle cx="19.3" cy="16.2" r="1.4" fill={fill} />
          <circle cx="12" cy="20.5" r="1.4" fill={fill} />
          <circle cx="4.7" cy="16.2" r="1.4" fill={fill} />
          <circle cx="4.7" cy="7.8" r="1.4" fill={fill} />
        </svg>
      );
    case 'redis':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4.5 20 8.2 12 12 4 8.2 12 4.5Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4 12.2 12 16l8-3.8" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16 12 19.8l8-3.8" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'linux':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3.5c-2.6 0-4 2.1-4 4.8 0 1.8-.4 3-1.4 4.3-1 1.3-1.6 2.7-1.6 4.2 0 1.9 1.6 3.7 7 3.7s7-1.8 7-3.7c0-1.5-.6-2.9-1.6-4.2-1-1.3-1.4-2.5-1.4-4.3 0-2.7-1.4-4.8-4-4.8Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="10.2" cy="8.2" r="0.8" fill={fill} />
          <circle cx="13.8" cy="8.2" r="0.8" fill={fill} />
          <path d="M10.4 10.6h3.2L12 12.2l-1.6-1.6Z" fill={fill} />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4.9" y="4.9" width="14.2" height="14.2" rx="2.5" transform="rotate(45 12 12)" stroke={fill} strokeWidth="1.5" />
          <path d="M10 8.5l4.2 4.2M10 8.5v7" stroke={fill} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="8.5" r="1.2" fill={fill} />
          <circle cx="10" cy="15.5" r="1.2" fill={fill} />
          <circle cx="14.2" cy="12.7" r="1.2" fill={fill} />
        </svg>
      );
    case 'vite':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4.2 5.2 12 19.5l7.8-14.3L12 7.4 4.2 5.2Z" stroke={fill} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M13.5 4.2 11 11.2l3.3-.8L12.1 15.8" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3.5" stroke={fill} strokeWidth="1.6" />
          <path d="M9 10l-2 2 2 2m6-4l2 2-2 2m-2-5-2 6" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
