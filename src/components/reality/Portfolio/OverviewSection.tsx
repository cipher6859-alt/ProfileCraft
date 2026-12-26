import { ArrowUpRight, Building2, MapPin } from 'lucide-react';
import type { ExhibitionZoneId, SharedPortfolio } from '../../../types/reality';
import { SectionKicker, SocialLinkRow } from './shared';

interface OverviewSectionProps {
  portfolio: SharedPortfolio;
  onNavigate: (section: ExhibitionZoneId) => void;
}

export function OverviewSection({ portfolio, onNavigate }: OverviewSectionProps) {
  const { identity, stats, socialLinks, techStack, projects, appearance } = portfolio;
  const accent = appearance.accentColor;

  const quickStats = [
    { label: 'Repos', value: stats.repositoriesLabel || '—' },
    { label: 'Followers', value: stats.followersLabel || '—' },
    { label: 'Stars', value: stats.starsLabel || '—' },
  ];

  const jumpCards: Array<{
    id: Exclude<ExhibitionZoneId, 'overview'>;
    label: string;
    meta: string;
  }> = [
    { id: 'about', label: 'About', meta: identity.location || 'Profile' },
    { id: 'skills', label: 'Skills', meta: techStack.length > 0 ? `${techStack.length} tools` : 'Stack' },
    {
      id: 'github',
      label: 'GitHub',
      meta: stats.isIllustrative ? 'Sample stats' : 'Verified REST',
    },
    {
      id: 'projects',
      label: 'Projects',
      meta: projects.length > 0 ? `${projects.length} featured` : 'Showcase',
    },
  ];

  return (
    <div className="space-y-5 pc-panel-enter">
      <SectionKicker index="00" label="Developer Portfolio" />

      {/* Prominent Editorial Identity Block */}
      <div className="space-y-3.5">
        <div className="flex items-start gap-3.5">
          {identity.avatarUrl ? (
            <img
              src={identity.avatarUrl}
              alt={identity.name}
              className="h-14 w-14 shrink-0 rounded-[11px] border border-white/[0.12] object-cover"
            />
          ) : (
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[11px] border text-[18px] font-semibold tracking-tight"
              style={{
                borderColor: `${accent}66`,
                color: accent,
                backgroundColor: 'rgba(19, 22, 31, 0.9)',
              }}
            >
              {identity.avatarInitials}
            </div>
          )}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="truncate text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[#F3F4F8]">
              {identity.name}
            </h2>
            <div className="mt-1 font-mono text-[11.5px] text-[#8E95AB]">
              @{identity.username}
            </div>
          </div>
        </div>

        {identity.role && (
          <p className="text-[14px] font-medium leading-snug text-[#E2E5F0]">{identity.role}</p>
        )}

        {identity.bio && (
          <p className="text-[12.5px] leading-[1.6] text-[#A5AAC0]">{identity.bio}</p>
        )}

        {(identity.location || identity.company) && (
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] text-[#858B9F]">
            {identity.company && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#6F768C]" />
                {identity.company}
              </span>
            )}
            {identity.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#6F768C]" />
                {identity.location}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Recognizable Social Links */}
      {socialLinks.length > 0 && (
        <div className="border-t border-white/[0.07] pt-4">
          <SocialLinkRow links={socialLinks} />
        </div>
      )}

      {/* Restrained Verified Snapshot Metrics */}
      <div className="grid grid-cols-3 gap-2">
        {quickStats.map((m) => (
          <div
            key={m.label}
            className="rounded-[9px] border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
          >
            <div className="font-mono text-[18px] font-semibold leading-none tracking-tight text-[#F3F4F8]">
              {m.value}
            </div>
            <div className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7D8398]">
              {m.label}
            </div>
          </div>
        ))}
      </div>

      {/* Subtle Section Jump Grid */}
      <div className="border-t border-white/[0.07] pt-4">
        <div className="mb-2.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7D8398]">
          Explore Sections
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {jumpCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group flex items-center justify-between rounded-[8px] border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-left transition-all duration-150 hover:border-white/[0.18] hover:bg-white/[0.05]"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-[#E8EBF3]">{card.label}</div>
                <div className="truncate font-mono text-[10px] text-[#7D8398]">{card.meta}</div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#666D82] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F3F4F8]" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
