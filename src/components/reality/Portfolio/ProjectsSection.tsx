import { ArrowLeft, ArrowUpRight, ExternalLink, GitFork, Star } from 'lucide-react';
import type { PinnedProject } from '../../../types/profile';
import type { SharedPortfolio } from '../../../types/reality';
import { SectionKicker } from './shared';

interface ProjectsSectionProps {
  portfolio: SharedPortfolio;
  selectedProject: PinnedProject | null;
  onSelectProject: (project: PinnedProject | null) => void;
}

export function ProjectsSection({
  portfolio,
  selectedProject,
  onSelectProject,
}: ProjectsSectionProps) {
  const { projects, appearance } = portfolio;
  const accent = appearance.accentColor;

  if (selectedProject) {
    return (
      <div className="space-y-5 pc-panel-enter">
        <button
          type="button"
          onClick={() => onSelectProject(null)}
          className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11.5px] font-medium text-[#B8BDCD] transition-colors hover:border-white/[0.2] hover:text-[#F3F4F8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All projects
        </button>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-[5px] border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em]"
              style={{
                borderColor: `${accent}55`,
                color: accent,
                backgroundColor: `${accent}14`,
              }}
            >
              Featured
            </span>
            {selectedProject.tag && (
              <span className="rounded-[5px] border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[9.5px] text-[#9CA3B8]">
                {selectedProject.tag}
              </span>
            )}
          </div>

          <h2 className="font-mono text-[20px] font-semibold tracking-tight text-[#F3F4F8]">
            {selectedProject.name}
          </h2>
          <p className="text-[13px] leading-[1.65] text-[#C4C8D6]">
            {selectedProject.description}
          </p>
        </div>

        {/* Repository Statistics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-[8px] border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#7D8398]">
              Language
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 truncate text-[12px] font-medium text-[#F3F4F8]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: selectedProject.languageColor || '#719AFF' }}
              />
              <span className="truncate">{selectedProject.language}</span>
            </div>
          </div>
          <div className="rounded-[8px] border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#7D8398]">
              Stars
            </div>
            <div className="mt-1.5 flex items-center gap-1 font-mono text-[14px] font-semibold text-[#F3F4F8]">
              <Star className="h-3 w-3 text-[#8E95AB]" />
              {typeof selectedProject.stars === 'number' ? selectedProject.stars : '—'}
            </div>
          </div>
          <div className="rounded-[8px] border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#7D8398]">
              Forks
            </div>
            <div className="mt-1.5 flex items-center gap-1 font-mono text-[14px] font-semibold text-[#F3F4F8]">
              <GitFork className="h-3 w-3 text-[#8E95AB]" />
              {typeof selectedProject.forks === 'number' ? selectedProject.forks : '—'}
            </div>
          </div>
        </div>

        <div className="rounded-[9px] border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11.5px] leading-relaxed text-[#8E95AB]">
          Repository metadata comes directly from the connected profile state. Open GitHub below to
          browse source code, commits, and documentation.
        </div>

        {selectedProject.url && (
          <a
            href={selectedProject.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-white/[0.16] bg-[#F3F4F8] px-4 py-2.5 text-[12.5px] font-semibold text-[#0B0C10] transition-colors hover:bg-white"
          >
            <span>View Repository on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5 pc-panel-enter">
      <div className="flex items-center justify-between gap-2">
        <SectionKicker index="04" label="Projects" />
        <span className="font-mono text-[10px] text-[#7D8398]">
          {projects.length} featured
        </span>
      </div>

      <div>
        <h2 className="text-[18px] font-semibold tracking-tight text-[#F3F4F8]">
          Selected Work
        </h2>
        <p className="mt-1 text-[12px] leading-relaxed text-[#8E95AB]">
          Select any project card to inspect repository details and open it on GitHub.
        </p>
      </div>

      {projects.length > 0 ? (
        <div className="space-y-2.5">
          {projects.map((proj, idx) => (
            <div
              key={`${proj.name}-${idx}`}
              className="group rounded-[10px] border border-white/[0.08] bg-white/[0.025] p-3.5 transition-all duration-150 hover:border-white/[0.2] hover:bg-white/[0.05]"
            >
              <button
                type="button"
                onClick={() => onSelectProject(proj)}
                className="block w-full text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#8E95AB]">
                        Featured
                      </span>
                      {proj.tag && (
                        <>
                          <span className="text-[#545A6E]">·</span>
                          <span className="font-mono text-[9.5px] text-[#7D8398]">{proj.tag}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 truncate font-mono text-[14px] font-semibold text-[#F3F4F8]">
                      {proj.name}
                    </h3>
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#666D82] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F3F4F8]" />
                </div>

                <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#A5AAC0]">
                  {proj.description}
                </p>
              </button>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                <div className="flex items-center gap-3 font-mono text-[10.5px] text-[#858B9F]">
                  <span className="inline-flex items-center gap-1.5 text-[#C8CDD9]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: proj.languageColor || '#719AFF' }}
                    />
                    {proj.language}
                  </span>
                  {typeof proj.stars === 'number' && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {proj.stars}
                    </span>
                  )}
                  {typeof proj.forks === 'number' && (
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3 w-3" />
                      {proj.forks}
                    </span>
                  )}
                </div>

                {proj.url && (
                  <a
                    href={proj.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B8BDCD] transition-colors hover:text-[#F3F4F8]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[10px] border border-dashed border-white/[0.12] bg-white/[0.02] p-5 text-center">
          <div className="text-[13px] font-medium text-[#E4E7F0]">No featured projects yet</div>
          <p className="mt-1 text-[12px] text-[#7D8398]">
            Import a public GitHub profile or add repositories in Studio Mode.
          </p>
        </div>
      )}
    </div>
  );
}
