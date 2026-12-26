import {
  AtSign,
  Code2,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MessageSquare,
  Youtube,
} from 'lucide-react';
import type { SocialLink, SocialPlatform } from '../../../types/profile';

export function SocialPlatformIcon({
  platform,
  className = 'h-3.5 w-3.5',
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  switch (platform) {
    case 'github':
      return <Github className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'email':
      return <Mail className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'x':
      return <AtSign className={className} />;
    case 'website':
      return <Globe className={className} />;
    case 'bluesky':
    case 'mastodon':
      return <MessageSquare className={className} />;
    case 'devto':
      return <Code2 className={className} />;
    default:
      return <ExternalLink className={className} />;
  }
}

export function SocialLinkRow({ links }: { links: SocialLink[] }) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target={link.platform === 'email' ? undefined : '_blank'}
          rel={link.platform === 'email' ? undefined : 'noopener noreferrer'}
          className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] font-medium text-[#C8CDD9] transition-colors duration-150 hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-[#F3F4F8]"
        >
          <SocialPlatformIcon platform={link.platform} className="h-3.5 w-3.5 text-[#9BA3B8]" />
          <span className="max-w-[140px] truncate">{link.label}</span>
        </a>
      ))}
    </div>
  );
}

export function SectionKicker({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#858B9F]">
      <span className="text-[#666D82]">{index}</span>
      <span className="h-px w-4 bg-white/[0.12]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function PortfolioSkeleton() {
  return (
    <div className="space-y-4 py-1" aria-busy="true" aria-label="Loading portfolio details">
      <div className="flex items-center gap-3">
        <div className="pc-skeleton h-12 w-12 rounded-[10px]" />
        <div className="flex-1 space-y-2">
          <div className="pc-skeleton h-4 w-3/4 rounded-[5px]" />
          <div className="pc-skeleton h-3 w-1/2 rounded-[5px]" />
        </div>
      </div>
      <div className="pc-skeleton h-16 w-full rounded-[8px]" />
      <div className="grid grid-cols-3 gap-2">
        <div className="pc-skeleton h-14 rounded-[8px]" />
        <div className="pc-skeleton h-14 rounded-[8px]" />
        <div className="pc-skeleton h-14 rounded-[8px]" />
      </div>
    </div>
  );
}
