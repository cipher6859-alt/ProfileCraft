import { useMemo, useState } from 'react';
import { ExternalLink, GitFork, Star } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { PinnedProject } from '../../../types/profile';
import type { SharedPortfolio } from '../../../types/reality';
import { SectionKicker } from './shared';

interface GitHubSectionProps {
  portfolio: SharedPortfolio;
  onSelectProject: (project: PinnedProject) => void;
}

const HEATMAP_RAMP: [string, string, string, string, string] = [
  'rgba(255,255,255,0.04)',
  '#272447',
  '#453D80',
  '#6E5FE0',
  '#9B8AFF',
];

function computeCellLevel(week: number, day: number, seed: number): 0 | 1 | 2 | 3 | 4 {
  const hash = Math.abs(Math.sin((week + 1) * 12.9898 + (day + 1) * 78.233 + seed) * 43758.5453);
  const frac = hash - Math.floor(hash);
  if (frac < 0.28) return 0;
  if (frac < 0.54) return 1;
  if (frac < 0.76) return 2;
  if (frac < 0.91) return 3;
  return 4;
}

export function GitHubSection({ portfolio, onSelectProject }: GitHubSectionProps) {
  const { identity, stats, activity, projects } = portfolio;
  const [windowWeeks, setWindowWeeks] = useState<20 | 28 | 36>(
    activity?.weeks === 36 ? 28 : (activity?.weeks ?? 20)
  );
  const [hoveredCell, setHoveredCell] = useState<{
    week: number;
    day: number;
    level: number;
  } | null>(null);

  const githubUrl = `https://github.com/${encodeURIComponent(identity.username)}`;

  const heatmapMatrix = useMemo(() => {
    const seed = identity.username.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return Array.from({ length: windowWeeks }, (_, w) =>
      Array.from({ length: 7 }, (__, d) => computeCellLevel(w, d, seed))
    );
  }, [windowWeeks, identity.username]);

  const weeklyTotals = useMemo(
    () => heatmapMatrix.map((col) => col.reduce<number>((sum, lvl) => sum + lvl, 0)),
    [heatmapMatrix]
  );

  const metricCards = [
    { label: 'Public Repos', value: stats.repositoriesLabel || '—' },
    { label: 'Followers', value: stats.followersLabel || '—' },
    { label: 'Following', value: stats.followingLabel || '—' },
    { label: 'Stars', value: stats.starsLabel || '—' },
  ];

  return (
    <div className="space-y-5 pc-panel-enter">
      <div className="flex items-center justify-between gap-2">
        <SectionKicker index="03" label="GitHub Intelligence" />
        <span className="rounded-[5px] border border-white/[0.1] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#9CA3B8]">
          {stats.isIllustrative ? 'Sample' : 'REST API'}
        </span>
      </div>

      {/* Compact 2x2 Verified Stats Grid */}
      <div className="grid grid-cols-2 gap-2">
        {metricCards.map((m) => (
          <div
            key={m.label}
            className="rounded-[9px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 transition-colors hover:border-white/[0.14]"
          >
            <div className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#7D8398]">
              {m.label}
            </div>
            <div className="mt-1.5 font-mono text-[20px] font-semibold leading-none tracking-tight text-[#F3F4F8]">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Contribution Heatmap (Sample Preview) OR Honest REST Scope Notice */}
      {stats.isIllustrative ? (
        <div className="space-y-3 rounded-[10px] border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[12.5px] font-medium text-[#E8EBF3]">
                Contribution Activity
              </div>
              <div className="text-[10.5px] text-[#7D8398]">
                Illustrative preview pattern
              </div>
            </div>
            <div className="flex items-center gap-0.5 rounded-[6px] border border-white/[0.08] bg-[#0B0C10]/80 p-0.5">
              {([20, 28, 36] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWindowWeeks(w)}
                  aria-pressed={windowWeeks === w}
                  className={cn(
                    'rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] transition-colors',
                    windowWeeks === w
                      ? 'bg-white/[0.12] text-[#F3F4F8]'
                      : 'text-[#7D8398] hover:text-[#C4C8D6]'
                  )}
                >
                  {w}w
                </button>
              ))}
            </div>
          </div>

          {/* Activity Summary Chips */}
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {[
              { label: 'Commits', value: stats.commitsLabel || '—' },
              { label: 'PRs', value: stats.pullRequestsLabel || '—' },
              { label: 'Streak', value: stats.streakLabel || '—' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-[6px] border border-white/[0.06] bg-[#0B0C10]/60 py-1.5"
              >
                <div className="font-mono text-[13px] font-semibold text-[#F3F4F8]">{s.value}</div>
                <div className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#7D8398]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Heatmap Grid */}
          <div className="overflow-x-auto pc-no-scrollbar">
            <div
              className="grid gap-[2.5px]"
              style={{
                gridTemplateColumns: `repeat(${windowWeeks}, minmax(7px, 1fr))`,
              }}
            >
              {heatmapMatrix.map((col, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[2.5px]">
                  {col.map((lvl, dIdx) => (
                    <div
                      key={`${wIdx}-${dIdx}`}
                      onMouseEnter={() =>
                        setHoveredCell({ week: wIdx + 1, day: dIdx + 1, level: lvl })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className="aspect-square w-full rounded-[2px] transition-opacity duration-150 hover:opacity-75"
                      style={{ backgroundColor: HEATMAP_RAMP[lvl] }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[10px] text-[#7D8398]">
            <span className="font-mono truncate">
              {hoveredCell
                ? `W${hoveredCell.week} · D${hoveredCell.day} · L${hoveredCell.level}/4`
                : `${windowWeeks}w window`}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <span>Less</span>
              {HEATMAP_RAMP.map((c, idx) => (
                <span
                  key={idx}
                  className="h-2 w-2 rounded-[1.5px]"
                  style={{ backgroundColor: c }}
                />
              ))}
              <span>More</span>
            </div>
          </div>

          {/* Weekly Consistency Sparkline */}
          <div className="flex h-10 items-end gap-[2px] pt-1">
            {weeklyTotals.map((total, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-[1.5px] bg-[#9B8AFF]/60 transition-all"
                style={{ height: `${Math.max(14, Math.round((total / 28) * 100))}%` }}
                title={`Week ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-4">
          <div className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#858B9F]">
            Contribution Calendar · Scope
          </div>
          <p className="text-[12px] leading-relaxed text-[#A5AAC0]">
            Annual heatmaps and streaks require authenticated GitHub GraphQL access. ProfileCraft
            shows only verified unauthenticated REST metrics — no simulated history.
          </p>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 text-[11.5px] font-medium text-[#E8EBF3] transition-colors hover:bg-white/[0.08]"
          >
            <span>Open live graph on GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* Language Distribution Visualization */}
      <div className="space-y-2.5 rounded-[10px] border border-white/[0.07] bg-white/[0.02] p-3.5">
        <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#858B9F]">
          Primary Languages
        </div>
        {stats.languages.length > 0 ? (
          <div className="space-y-2.5">
            {stats.languages.map((lang) => (
              <div key={lang.name} className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#E2E5F0]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    {lang.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-[#8E95AB]">{lang.percent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="pc-bar-grow h-full rounded-full"
                    style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-[#7D8398]">No public language statistics available.</p>
        )}
      </div>

      {/* Repository Highlights */}
      {projects.length > 0 && (
        <div className="space-y-2 border-t border-white/[0.07] pt-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#858B9F]">
            Repository Highlights
          </div>
          <div className="space-y-1.5">
            {projects.map((proj) => (
              <button
                key={proj.name}
                type="button"
                onClick={() => onSelectProject(proj)}
                className="flex w-full items-center justify-between gap-2 rounded-[8px] border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-left transition-colors hover:border-white/[0.18] hover:bg-white/[0.05]"
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-[12px] font-medium text-[#E8EBF3]">
                    {proj.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-[#7D8398]">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: proj.languageColor || '#719AFF' }}
                      />
                      {proj.language}
                    </span>
                    {typeof proj.stars === 'number' && (
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5" />
                        {proj.stars}
                      </span>
                    )}
                    {typeof proj.forks === 'number' && (
                      <span className="inline-flex items-center gap-0.5">
                        <GitFork className="h-2.5 w-2.5" />
                        {proj.forks}
                      </span>
                    )}
                  </div>
                </div>
                <ExternalLink className="h-3 w-3 shrink-0 text-[#666D82]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
