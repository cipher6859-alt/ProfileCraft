import { useEffect } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { PinnedProject } from '../../../types/profile';
import type { ExhibitionZoneId, SharedPortfolio } from '../../../types/reality';
import { AboutSection } from './AboutSection';
import { GitHubSection } from './GitHubSection';
import { OverviewSection } from './OverviewSection';
import { ProjectsSection } from './ProjectsSection';
import { PortfolioSkeleton } from './shared';
import { SkillsSection } from './SkillsSection';

interface PortfolioPanelProps {
  portfolio: SharedPortfolio;
  activeSection: ExhibitionZoneId;
  selectedProject: PinnedProject | null;
  mobileExpanded: boolean;
  isLoading?: boolean;
  extraBottomOffset?: boolean;
  onChangeSection: (section: ExhibitionZoneId) => void;
  onSelectProject: (project: PinnedProject | null) => void;
  onToggleMobileExpanded: () => void;
  onClose: () => void;
}

const SECTION_LABELS: Record<ExhibitionZoneId, string> = {
  overview: 'Overview',
  about: 'About',
  skills: 'Skills',
  github: 'GitHub',
  projects: 'Projects',
};

export function PortfolioPanel({
  portfolio,
  activeSection,
  selectedProject,
  mobileExpanded,
  isLoading = false,
  extraBottomOffset = false,
  onChangeSection,
  onSelectProject,
  onToggleMobileExpanded,
  onClose,
}: PortfolioPanelProps) {
  // Capture-phase Escape dismisses Project Detail first, or closes the Portfolio panel
  // without closing the outer ProfileBuilder workspace dialog.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedProject) {
        e.preventDefault();
        e.stopImmediatePropagation();
        onSelectProject(null);
      } else if (mobileExpanded) {
        e.preventDefault();
        e.stopImmediatePropagation();
        onToggleMobileExpanded();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedProject, mobileExpanded, onSelectProject, onToggleMobileExpanded]);

  const handleOpenProjectFromGitHub = (project: PinnedProject) => {
    onSelectProject(project);
    onChangeSection('projects');
  };

  const renderSectionContent = () => {
    if (isLoading) return <PortfolioSkeleton />;
    switch (activeSection) {
      case 'about':
        return <AboutSection portfolio={portfolio} />;
      case 'skills':
        return <SkillsSection portfolio={portfolio} />;
      case 'github':
        return (
          <GitHubSection
            portfolio={portfolio}
            onSelectProject={handleOpenProjectFromGitHub}
          />
        );
      case 'projects':
        return (
          <ProjectsSection
            portfolio={portfolio}
            selectedProject={selectedProject}
            onSelectProject={onSelectProject}
          />
        );
      case 'overview':
      default:
        return (
          <OverviewSection
            portfolio={portfolio}
            onNavigate={(sec) => {
              onSelectProject(null);
              onChangeSection(sec);
            }}
          />
        );
    }
  };

  return (
    <>
      {/* Desktop & Tablet: Refined right-side frosted glass editorial panel */}
      <aside
        aria-label="Developer Portfolio Information"
        className={cn(
          'hidden md:flex absolute right-4 top-14 z-20 w-[312px] lg:w-[356px] xl:w-[384px] flex-col overflow-hidden rounded-[12px] border border-white/[0.12] bg-[#0B0C10]/[0.90] shadow-panel backdrop-blur-xl',
          extraBottomOffset ? 'bottom-[138px]' : 'bottom-[106px]'
        )}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#8E95AB]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: portfolio.appearance.accentColor }}
            />
            <span>{SECTION_LABELS[activeSection]}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Hide portfolio panel"
            className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[#7D8398] transition-colors hover:bg-white/[0.06] hover:text-[#F3F4F8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          key={`${activeSection}-${selectedProject?.name ?? 'list'}`}
          className="flex-1 overflow-y-auto pc-scrollbar px-4 py-4"
        >
          {renderSectionContent()}
        </div>
      </aside>

      {/* Mobile: Compact expandable bottom drawer above navigation dock */}
      <aside
        aria-label="Developer Portfolio Information"
        className={cn(
          'md:hidden absolute inset-x-3 z-20 flex flex-col overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#0B0C10]/90 shadow-panel backdrop-blur-xl transition-all duration-200',
          extraBottomOffset ? 'bottom-[164px]' : 'bottom-[112px]',
          mobileExpanded ? 'max-h-[50vh]' : 'max-h-[42px]'
        )}
      >
        <button
          type="button"
          onClick={onToggleMobileExpanded}
          aria-expanded={mobileExpanded}
          className="flex h-[42px] w-full shrink-0 items-center justify-between px-3.5 text-left"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: portfolio.appearance.accentColor }}
            />
            <span className="truncate text-[12px] font-medium text-[#F3F4F8]">
              {SECTION_LABELS[activeSection]}
            </span>
            <span className="truncate font-mono text-[10px] text-[#7D8398]">
              @{portfolio.identity.username}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#8E95AB]">
            {mobileExpanded ? (
              <>
                <span>Collapse</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <span>Details</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            )}
          </span>
        </button>

        {mobileExpanded && (
          <div
            key={`mob-${activeSection}-${selectedProject?.name ?? 'list'}`}
            className="flex-1 overflow-y-auto pc-scrollbar border-t border-white/[0.07] px-3.5 py-3.5"
          >
            {renderSectionContent()}
          </div>
        )}
      </aside>
    </>
  );
}
