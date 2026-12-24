import type { BannerArtwork } from '../../types/profile';

interface ThemeBannerProps {
  artwork: BannerArtwork;
  accent: string;
  secondary: string;
  bg: string;
  isLight: boolean;
  label?: string;
  className?: string;
}

/**
 * Crisp inline vector header artwork matching each theme's real GitHub SVG banner
 * palette and visual direction—zero broken external images and razor sharp at any DPI.
 */
export function ThemeBanner({
  artwork,
  accent,
  secondary,
  bg,
  isLight,
  label,
  className = 'w-full h-full block',
}: ThemeBannerProps) {
  const uid = `tb-${artwork}-${accent.replace('#', '')}`;

  if (artwork === 'aurora') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14132C" />
            <stop offset="52%" stopColor="#26215C" />
            <stop offset="100%" stopColor="#132544" />
          </linearGradient>
          <radialGradient id={`${uid}-moon`} cx="74%" cy="32%" r="34%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.65" />
            <stop offset="45%" stopColor={secondary} stopOpacity="0.22" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="360" height="88" fill={`url(#${uid}-sky)`} />
        <rect width="360" height="88" fill={`url(#${uid}-moon)`} />
        <circle cx="268" cy="27" r="10" fill="#ECEBFF" fillOpacity="0.86" />
        <circle cx="52" cy="18" r="1" fill="#fff" fillOpacity="0.55" />
        <circle cx="116" cy="14" r="0.9" fill="#fff" fillOpacity="0.45" />
        <circle cx="192" cy="22" r="1.1" fill="#fff" fillOpacity="0.5" />
        <circle cx="318" cy="18" r="0.9" fill="#fff" fillOpacity="0.5" />
        <path d="M0 70 L58 49 L114 63 L172 42 L238 61 L304 45 L360 60 L360 88 L0 88 Z" fill="#171630" fillOpacity="0.82" />
        <path d="M0 76 L72 60 L146 72 L222 57 L294 69 L360 63 L360 88 L0 88 Z" fill={bg} />
      </svg>
    );
  }

  if (artwork === 'neon') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ng`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#040812" />
            <stop offset="55%" stopColor="#081C32" />
            <stop offset="100%" stopColor="#09152B" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="68%" cy="40%" r="48%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="360" height="88" fill={`url(#${uid}-ng)`} />
        <rect width="360" height="88" fill={`url(#${uid}-glow)`} />
        <g stroke={accent} strokeOpacity="0.18" strokeWidth="0.8">
          <path d="M0 24h360M0 44h360M0 64h360" />
          <path d="M45 0v88M90 0v88M135 0v88M180 0v88M225 0v88M270 0v88M315 0v88" />
        </g>
        <path d="M0 66 L360 44 L360 88 L0 88 Z" fill={bg} fillOpacity="0.9" />
        <line x1="0" y1="66" x2="360" y2="44" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2" />
      </svg>
    );
  }

  if (artwork === 'cyberpunk') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-cg`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#120620" />
            <stop offset="48%" stopColor="#35104E" />
            <stop offset="100%" stopColor="#0E2036" />
          </linearGradient>
          <linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.85" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <rect width="360" height="88" fill={`url(#${uid}-cg)`} />
        <circle cx="240" cy="48" r="24" fill={`url(#${uid}-sun)`} />
        <g stroke={bg} strokeWidth="1.8" strokeOpacity="0.75">
          <line x1="210" y1="42" x2="270" y2="42" />
          <line x1="210" y1="48" x2="270" y2="48" />
          <line x1="210" y1="54" x2="270" y2="54" />
        </g>
        <path d="M0 64 Q90 48 180 62 T360 56 L360 88 L0 88 Z" fill={bg} />
        <path d="M0 64 Q90 48 180 62 T360 56" fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1.1" />
      </svg>
    );
  }

  if (artwork === 'terminal') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="88" fill="#060A08" />
        <g stroke={accent} strokeOpacity="0.09" strokeWidth="0.8">
          <path d="M0 18h360M0 36h360M0 54h360M0 72h360" />
        </g>
        <text x="16" y="34" fill={accent} fontFamily="JetBrains Mono, monospace" fontSize="11" opacity="0.9">
          $ whoami --verbose
        </text>
        <text x="16" y="53" fill="#8BA899" fontFamily="JetBrains Mono, monospace" fontSize="9.5" opacity="0.8">
          {label ? `> loading ${label}/README.md` : '> status: ready · pure GFM'}
        </text>
        <rect x="16" y="63" width="6" height="9" fill={accent} fillOpacity="0.85" />
      </svg>
    );
  }

  if (artwork === 'minimal') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-mg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EBEEF4" />
            <stop offset="100%" stopColor="#DDE2EC" />
          </linearGradient>
        </defs>
        <rect width="360" height="88" fill={`url(#${uid}-mg)`} />
        <g stroke="#B8C0CF" strokeOpacity="0.45" strokeWidth="0.8">
          <path d="M0 44h360M180 0v88M270 0v88" />
        </g>
        <circle cx="294" cy="40" r="36" fill={accent} fillOpacity="0.11" />
        <rect x="18" y="34" width="44" height="2" rx="1" fill="#6E778B" fillOpacity="0.65" />
        <rect x="18" y="42" width="76" height="1.5" rx="0.75" fill="#8C95A8" fillOpacity="0.6" />
        <line x1="0" y1="87" x2="360" y2="87" stroke="#C8CFDC" strokeWidth="1" />
      </svg>
    );
  }

  if (artwork === 'editorial') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="88" fill={isLight ? '#F3F1EA' : '#15151B'} />
        <rect x="0" y="0" width="360" height="3" fill={accent} fillOpacity="0.28" />
        <line x1="18" y1="22" x2="342" y2="22" stroke={isLight ? '#CFC9BC' : '#353542'} strokeWidth="1" />
        <line x1="18" y1="68" x2="342" y2="68" stroke={isLight ? '#CFC9BC' : '#353542'} strokeWidth="1" />
        <text
          x="18"
          y="49"
          fill={isLight ? '#1F1E1A' : '#F0EEE7'}
          fontFamily="Georgia, serif"
          fontSize="19"
          letterSpacing="-0.4"
          opacity="0.95"
        >
          {label ? label : 'Profile.'}
        </text>
        <text
          x="342"
          y="47"
          textAnchor="end"
          fill={accent}
          fontFamily="JetBrains Mono, monospace"
          fontSize="8.5"
          letterSpacing="1.2"
          opacity="0.8"
        >
          EDITION 01
        </text>
      </svg>
    );
  }

  if (artwork === 'monochrome') {
    return (
      <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="88" fill="#0B0B0D" />
        <g stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="0.8">
          <path d="M0 0L88 88M60 0L148 88M120 0L208 88M180 0L268 88M240 0L328 88M300 0L388 88" />
        </g>
        <rect x="18" y="54" width="64" height="1.5" fill="#F4F4F5" fillOpacity="0.85" />
        <rect x="18" y="62" width="34" height="1" fill="#A1A1AA" fillOpacity="0.6" />
      </svg>
    );
  }

  // midnight default
  return (
    <svg viewBox="0 0 360 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-md`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E1117" />
          <stop offset="100%" stopColor="#191D26" />
        </linearGradient>
        <radialGradient id={`${uid}-mr`} cx="82%" cy="28%" r="48%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <rect width="360" height="88" fill={`url(#${uid}-md)`} />
      <rect width="360" height="88" fill={`url(#${uid}-mr)`} />
      <path d="M0 72 Q120 56 240 66 T360 58 L360 88 L0 88 Z" fill={bg} fillOpacity="0.92" />
    </svg>
  );
}
