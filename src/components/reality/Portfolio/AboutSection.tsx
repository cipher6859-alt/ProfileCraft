import { Building2, Compass, Globe, MapPin, Wrench } from 'lucide-react';
import type { SharedPortfolio } from '../../../types/reality';
import { SectionKicker, SocialLinkRow } from './shared';

interface AboutSectionProps {
  portfolio: SharedPortfolio;
}

/** Lightly strips simple inline markdown syntax so About prose reads cleanly. */
function parseAboutBlocks(raw?: string): { paragraphs: string[]; bullets: string[] } {
  if (!raw || !raw.trim()) return { paragraphs: [], bullets: [] };
  const cleanInline = (text: string) =>
    text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();

  const paragraphs: string[] = [];
  const bullets: string[] = [];

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^[-*]\s+/.test(trimmed)) {
      bullets.push(cleanInline(trimmed.replace(/^[-*]\s+/, '')));
    } else {
      paragraphs.push(cleanInline(trimmed));
    }
  }
  return { paragraphs, bullets };
}

export function AboutSection({ portfolio }: AboutSectionProps) {
  const { identity, activity, socialLinks, appearance } = portfolio;
  const accent = appearance.accentColor;
  const { paragraphs, bullets } = parseAboutBlocks(identity.about);
  const websiteHref = identity.website
    ? /^https?:\/\//i.test(identity.website)
      ? identity.website
      : `https://${identity.website}`
    : '';

  return (
    <div className="space-y-5 pc-panel-enter">
      <SectionKicker index="01" label="About" />

      {/* Header */}
      <div className="flex items-center gap-3">
        {identity.avatarUrl ? (
          <img
            src={identity.avatarUrl}
            alt={identity.name}
            className="h-12 w-12 shrink-0 rounded-[10px] border border-white/[0.12] object-cover"
          />
        ) : (
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border text-[15px] font-semibold"
            style={{
              borderColor: `${accent}66`,
              color: accent,
              backgroundColor: 'rgba(19, 22, 31, 0.9)',
            }}
          >
            {identity.avatarInitials}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[18px] font-semibold tracking-tight text-[#F3F4F8]">
            {identity.name}
          </h2>
          <p className="truncate text-[12px] text-[#A5AAC0]">
            {identity.role || `@${identity.username}`}
          </p>
        </div>
      </div>

      {/* Bio + Extended About */}
      <div className="space-y-3 rounded-[10px] border border-white/[0.07] bg-white/[0.02] p-4">
        {identity.bio && (
          <p className="text-[13px] leading-[1.65] text-[#D8DCE8]">{identity.bio}</p>
        )}
        {paragraphs.map((p, idx) => (
          <p key={idx} className="text-[12.5px] leading-[1.65] text-[#A5AAC0]">
            {p}
          </p>
        ))}
        {bullets.length > 0 && (
          <ul className="space-y-2 border-t border-white/[0.06] pt-3">
            {bullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#B6BCCE]">
                <span
                  className="mt-[7px] h-1 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
        {!identity.bio && paragraphs.length === 0 && bullets.length === 0 && (
          <p className="text-[12.5px] text-[#7D8398]">
            No biography provided yet. Add an introduction or About section in Studio Mode.
          </p>
        )}
      </div>

      {/* Current Focus Cards */}
      {(activity?.currentlyWorkingOn || activity?.currentlyLearning) && (
        <div className="space-y-2">
          {activity.currentlyWorkingOn && (
            <div className="flex items-start gap-2.5 rounded-[9px] border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E95AB]" />
              <div className="min-w-0">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7D8398]">
                  Currently Building
                </div>
                <div className="mt-0.5 text-[12px] text-[#E6E9F2]">
                  {activity.currentlyWorkingOn}
                </div>
              </div>
            </div>
          )}
          {activity.currentlyLearning && (
            <div className="flex items-start gap-2.5 rounded-[9px] border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
              <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E95AB]" />
              <div className="min-w-0">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7D8398]">
                  Currently Exploring
                </div>
                <div className="mt-0.5 text-[12px] text-[#E6E9F2]">
                  {activity.currentlyLearning}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Badges */}
      {identity.badges && identity.badges.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {identity.badges.map((badge) => (
            <span
              key={badge}
              className="rounded-[6px] border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[10.5px] text-[#B8BDCD]"
            >
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* Profile Metadata */}
      {(identity.location || identity.company || websiteHref) && (
        <div className="space-y-2 border-t border-white/[0.07] pt-4 text-[12px] text-[#A5AAC0]">
          {identity.company && (
            <div className="flex items-center gap-2.5">
              <Building2 className="h-3.5 w-3.5 text-[#70778D]" />
              <span>{identity.company}</span>
            </div>
          )}
          {identity.location && (
            <div className="flex items-center gap-2.5">
              <MapPin className="h-3.5 w-3.5 text-[#70778D]" />
              <span>{identity.location}</span>
            </div>
          )}
          {websiteHref && (
            <div className="flex items-center gap-2.5">
              <Globe className="h-3.5 w-3.5 text-[#70778D]" />
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-[#D5D9E6] underline-offset-2 hover:text-[#F3F4F8] hover:underline"
              >
                {identity.website.replace(/^https?:\/\//i, '')}
              </a>
            </div>
          )}
        </div>
      )}

      {/* Social Links */}
      {socialLinks.length > 0 && (
        <div className="border-t border-white/[0.07] pt-4">
          <div className="mb-2.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7D8398]">
            Connect
          </div>
          <SocialLinkRow links={socialLinks} />
        </div>
      )}
    </div>
  );
}
