import { TECH_MAP } from '../../../data/techStack';
import type { TechItem } from '../../../types/profile';
import type { SharedPortfolio } from '../../../types/reality';
import { TechIcon } from '../../ui/TechIcon';
import { SectionKicker } from './shared';

interface SkillsSectionProps {
  portfolio: SharedPortfolio;
}

type SkillGroupKey =
  | 'Programming Languages'
  | 'Frontend'
  | 'Backend'
  | 'Frameworks & Libraries'
  | 'Databases'
  | 'Tools & Platforms';

const SKILL_GROUP_ORDER: readonly SkillGroupKey[] = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Frameworks & Libraries',
  'Databases',
  'Tools & Platforms',
];

const TECH_CATEGORY_MAP: Record<string, SkillGroupKey> = {
  typescript: 'Programming Languages',
  rust: 'Programming Languages',
  go: 'Programming Languages',
  python: 'Programming Languages',
  react: 'Frontend',
  tailwind: 'Frontend',
  nodejs: 'Backend',
  graphql: 'Backend',
  nextjs: 'Frameworks & Libraries',
  vite: 'Frameworks & Libraries',
  postgres: 'Databases',
  redis: 'Databases',
  docker: 'Tools & Platforms',
  kubernetes: 'Tools & Platforms',
  linux: 'Tools & Platforms',
  git: 'Tools & Platforms',
};

export function SkillsSection({ portfolio }: SkillsSectionProps) {
  const { techStack, stats } = portfolio;

  const grouped = new Map<SkillGroupKey, TechItem[]>();
  for (const id of techStack) {
    const item = TECH_MAP.get(id);
    if (!item) continue;
    const groupKey: SkillGroupKey =
      TECH_CATEGORY_MAP[id] ??
      (item.category === 'Language'
        ? 'Programming Languages'
        : item.category === 'Frontend'
          ? 'Frontend'
          : item.category === 'Backend'
            ? 'Backend'
            : 'Tools & Platforms');
    const list = grouped.get(groupKey) ?? [];
    list.push(item);
    grouped.set(groupKey, list);
  }

  const orderedGroups = SKILL_GROUP_ORDER.filter((key) => (grouped.get(key)?.length ?? 0) > 0);
  const totalSelected = Array.from(grouped.values()).reduce((sum, list) => sum + list.length, 0);

  return (
    <div className="space-y-5 pc-panel-enter">
      <div className="flex items-center justify-between gap-2">
        <SectionKicker index="02" label="Skills & Stack" />
        <span className="font-mono text-[10px] text-[#7D8398]">
          {totalSelected} listed
        </span>
      </div>

      <div>
        <h2 className="text-[18px] font-semibold tracking-tight text-[#F3F4F8]">
          Technology Landscape
        </h2>
        <p className="mt-1 text-[12px] leading-relaxed text-[#8E95AB]">
          Tools and languages configured from the developer&apos;s actual profile — no fabricated
          proficiency ratings.
        </p>
      </div>

      {/* Categorized Compact Cards */}
      {orderedGroups.length > 0 ? (
        <div className="space-y-4">
          {orderedGroups.map((groupKey) => {
            const items = grouped.get(groupKey) ?? [];
            return (
              <div key={groupKey} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#858B9F]">
                    {groupKey}
                  </span>
                  <span className="font-mono text-[9.5px] text-[#5F667A]">{items.length}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {items.map((tech) => (
                    <div
                      key={tech.id}
                      className="group flex items-center gap-2.5 rounded-[8px] border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 transition-all duration-150 hover:border-white/[0.18] hover:bg-white/[0.05]"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-white/[0.08] bg-[#0B0C10] transition-colors group-hover:border-white/[0.18]"
                      >
                        <TechIcon id={tech.id} className="h-4 w-4" />
                      </span>
                      <span className="truncate text-[12px] font-medium text-[#E4E7F0]">
                        {tech.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[10px] border border-dashed border-white/[0.12] bg-white/[0.02] p-5 text-center">
          <div className="text-[13px] font-medium text-[#E4E7F0]">No technologies configured</div>
          <p className="mt-1 text-[12px] text-[#7D8398]">
            Select languages, frameworks, and tools in Studio Mode to populate this view.
          </p>
        </div>
      )}

      {/* Repository Language Share (verified repo counts when available) */}
      {stats.languages.length > 0 && (
        <div className="border-t border-white/[0.07] pt-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#858B9F]">
              Repository Language Share
            </span>
            <span className="font-mono text-[9.5px] text-[#666D82]">
              {stats.isIllustrative ? 'Sample' : 'GitHub Repos'}
            </span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
            {stats.languages.map((lang) => (
              <div
                key={lang.name}
                className="pc-bar-grow h-full"
                style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                title={`${lang.name}: ${lang.percent}%`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[11px] text-[#A5AAC0]">
            {stats.languages.map((lang) => (
              <span key={lang.name} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
                <span>{lang.name}</span>
                <span className="font-mono text-[#7D8398]">{lang.percent}%</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
