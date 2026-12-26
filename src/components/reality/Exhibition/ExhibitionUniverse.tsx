import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TECH_MAP } from '../../../data/techStack';
import type { PinnedProject } from '../../../types/profile';
import type { SharedPortfolio } from '../../../types/reality';
import type { IntelligenceTab } from '../DeveloperIntelligencePanel';

interface ExhibitionUniverseProps {
  portfolio: SharedPortfolio;
  reducedMotion: boolean;
  onSelectProject: (project: PinnedProject) => void;
  onOpenIntelligence: (tab: IntelligenceTab) => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      if (lines.length === maxLines) return lines;
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function drawPanelBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  kicker: string
) {
  ctx.fillStyle = 'rgba(12, 14, 20, 0.92)';
  ctx.fillRect(0, 0, w, h);

  // Crisp subtle metallic border
  ctx.strokeStyle = '#2B303E';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

  // Minimal architectural accent rule
  ctx.fillStyle = accent;
  ctx.fillRect(44, 44, 44, 3);

  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillStyle = '#858B9F';
  ctx.fillText(kicker, 44, 80);
}

/**
 * Zone A — Developer Identity CanvasTexture
 */
function makeIdentityExhibitTexture(portfolio: SharedPortfolio): THREE.CanvasTexture {
  const w = 896;
  const h = 520;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const accent = portfolio.appearance.accentColor;

  drawPanelBase(ctx, w, h, accent, 'ZONE A · DEVELOPER IDENTITY');

  // Initials badge
  ctx.fillStyle = '#151822';
  ctx.fillRect(44, 108, 68, 68);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 108, 68, 68);
  ctx.font = '600 26px Inter, sans-serif';
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.fillText(portfolio.identity.avatarInitials, 78, 151);
  ctx.textAlign = 'left';

  ctx.font = '600 48px Inter, sans-serif';
  ctx.fillStyle = '#F3F4F8';
  ctx.fillText(portfolio.identity.name.slice(0, 22), 132, 144);

  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9CA2B6';
  ctx.fillText(`@${portfolio.identity.username}`, 132, 176);

  if (portfolio.identity.role) {
    ctx.font = '500 23px Inter, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(portfolio.identity.role.slice(0, 52), 44, 232);
  }

  if (portfolio.identity.bio) {
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillStyle = '#C4C8D6';
    const lines = wrapText(ctx, portfolio.identity.bio, w - 88, 3);
    lines.forEach((l, i) => ctx.fillText(l, 44, 282 + i * 32));
  }

  // Location & Social Links footer
  ctx.strokeStyle = '#232734';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 412);
  ctx.lineTo(w - 44, 412);
  ctx.stroke();

  const footerItems: string[] = [];
  if (portfolio.identity.location) footerItems.push(portfolio.identity.location);
  portfolio.socialLinks.slice(0, 3).forEach((s) => footerItems.push(s.label));

  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9CA2B6';
  ctx.fillText(footerItems.join('   ·   ').slice(0, 68), 44, 452);

  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText('Click to open full profile →', 44, 488);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Zone B — Technology Universe CanvasTexture
 */
function makeTechExhibitTexture(portfolio: SharedPortfolio): THREE.CanvasTexture {
  const w = 896;
  const h = 520;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const accent = portfolio.appearance.accentColor;

  drawPanelBase(ctx, w, h, accent, 'ZONE B · TECHNOLOGY UNIVERSE');

  ctx.font = '600 34px Inter, sans-serif';
  ctx.fillStyle = '#F3F4F8';
  ctx.fillText('Stack & Language Distribution', 44, 134);

  // Language distribution stacked bar (real data only)
  const langs = portfolio.stats.languages.slice(0, 4);
  if (langs.length > 0) {
    let x = 44;
    const totalW = w - 88;
    langs.forEach((lang, idx) => {
      const bw = Math.max(14, Math.round((lang.percent / 100) * totalW));
      ctx.fillStyle = idx === 0 ? accent : lang.color;
      ctx.fillRect(x, 166, bw - 4, 14);
      x += bw;
    });

    ctx.font = '500 19px "JetBrains Mono", monospace';
    langs.forEach((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      ctx.fillStyle = idx === 0 ? accent : lang.color;
      ctx.fillRect(44 + col * 400, 206 + row * 34, 12, 12);
      ctx.fillStyle = '#D5D9E6';
      ctx.fillText(`${lang.name}  ${lang.percent}%`, 68 + col * 400, 218 + row * 34);
    });
  } else {
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('No public language statistics detected.', 44, 192);
  }

  // Categorized stack pills (zero fabricated percentages)
  ctx.strokeStyle = '#232734';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 294);
  ctx.lineTo(w - 44, 294);
  ctx.stroke();

  const stackItems = portfolio.techStack
    .map((id) => TECH_MAP.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 9);

  if (stackItems.length > 0) {
    let px = 44;
    let py = 322;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    stackItems.forEach((item) => {
      const label = item.label;
      const pillW = ctx.measureText(label).width + 38;
      if (px + pillW > w - 44) {
        px = 44;
        py += 48;
      }
      if (py > 430) return;
      ctx.fillStyle = '#151822';
      ctx.fillRect(px, py, pillW, 36);
      ctx.strokeStyle = '#2D3343';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, pillW, 36);

      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(px + 16, py + 18, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E4E7F0';
      ctx.fillText(label, px + 28, py + 24);
      px += pillW + 12;
    });
  } else {
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('Add technologies in Studio Mode to populate this zone.', 44, 344);
  }

  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText('Click to explore Technology Intelligence →', 44, 488);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Zone C — GitHub Intelligence CanvasTexture
 */
function makeGitHubExhibitTexture(portfolio: SharedPortfolio): THREE.CanvasTexture {
  const w = 896;
  const h = 520;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const accent = portfolio.appearance.accentColor;
  const { stats, identity } = portfolio;

  drawPanelBase(
    ctx,
    w,
    h,
    accent,
    stats.isIllustrative
      ? 'ZONE C · GITHUB INTELLIGENCE (SAMPLE PREVIEW)'
      : 'ZONE C · GITHUB INTELLIGENCE (VERIFIED REST)'
  );

  // Metric strip
  const metrics = [
    { label: 'PUBLIC REPOS', value: stats.repositoriesLabel || '—' },
    { label: 'FOLLOWERS', value: stats.followersLabel || '—' },
    { label: 'FOLLOWING', value: stats.followingLabel || '—' },
    { label: 'STARS', value: stats.starsLabel || '—' },
  ];

  metrics.forEach((m, i) => {
    const mx = 44 + i * 204;
    ctx.font = '600 44px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F3F4F8';
    ctx.fillText(m.value, mx, 150);
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#858B9F';
    ctx.fillText(m.label, mx, 178);
  });

  ctx.strokeStyle = '#232734';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 210);
  ctx.lineTo(w - 44, 210);
  ctx.stroke();

  if (stats.isIllustrative) {
    // Crisp sample heatmap matrix (24 weeks x 7 days)
    const weeks = 24;
    const ramp = ['#181B25', '#28254A', '#453D80', '#6E5FE0', '#9B8AFF'];
    const seed = identity.username.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const cell = 19;
    const gap = 5;

    ctx.font = '500 16px Inter, sans-serif';
    ctx.fillStyle = '#C4C8D6';
    ctx.fillText(
      `Commits: ${stats.commitsLabel || '—'}   ·   Streak: ${stats.streakLabel || '—'}   ·   PRs: ${stats.pullRequestsLabel || '—'}`,
      44,
      244
    );

    for (let c = 0; c < weeks; c++) {
      for (let r = 0; r < 7; r++) {
        const hash = Math.abs(Math.sin((c + 1) * 12.9898 + (r + 1) * 78.233 + seed) * 43758.5453);
        const frac = hash - Math.floor(hash);
        const lvl = frac < 0.28 ? 0 : frac < 0.54 ? 1 : frac < 0.76 ? 2 : frac < 0.91 ? 3 : 4;
        ctx.fillStyle = ramp[lvl];
        ctx.fillRect(44 + c * (cell + gap), 268 + r * (cell + gap), cell, cell);
      }
    }

    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('Less', 680, 452);
    ramp.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(728 + idx * 18, 440, 13, 13);
    });
    ctx.fillStyle = '#858B9F';
    ctx.fillText('More', 822, 452);
  } else {
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillStyle = '#F3F4F8';
    ctx.fillText('Verified GitHub REST Telemetry', 44, 260);

    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillStyle = '#A5AAC0';
    const note =
      'Annual commit heatmaps & streaks require authenticated GraphQL access (omitted in client-only mode so zero synthetic history is fabricated).';
    wrapText(ctx, note, w - 88, 3).forEach((l, i) => ctx.fillText(l, 44, 304 + i * 32));
  }

  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText('Click to open Contribution Intelligence →', 44, 488);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Zone D — Individual Project Exhibit CanvasTexture
 */
function makeProjectExhibitTexture(
  project: PinnedProject | null,
  accent: string,
  index: number
): THREE.CanvasTexture {
  const w = 560;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawPanelBase(
    ctx,
    w,
    h,
    accent,
    project?.tag ? `EXHIBIT 0${index + 1} · ${project.tag.toUpperCase()}` : `EXHIBIT 0${index + 1}`
  );

  if (!project) {
    ctx.font = '600 34px Inter, sans-serif';
    ctx.fillStyle = '#F3F4F8';
    ctx.fillText('Open Exhibition Slot', 44, 176);
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('Add a repository in Studio Mode', 44, 224);
  } else {
    ctx.font = '600 42px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F3F4F8';
    const nameLines = wrapText(ctx, project.name, w - 88, 2);
    nameLines.forEach((l, i) => ctx.fillText(l, 44, 166 + i * 50));

    ctx.font = '400 24px Inter, sans-serif';
    ctx.fillStyle = '#B8BDCD';
    const descLines = wrapText(ctx, project.description, w - 88, 6);
    descLines.forEach((l, i) => ctx.fillText(l, 44, 290 + i * 36));

    ctx.strokeStyle = '#232734';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(44, 534);
    ctx.lineTo(w - 44, 534);
    ctx.stroke();

    ctx.fillStyle = project.languageColor || accent;
    ctx.beginPath();
    ctx.arc(54, 574, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillStyle = '#E4E7F0';
    const metrics =
      typeof project.stars === 'number'
        ? ` · ★ ${project.stars}${typeof project.forks === 'number' ? ` · ⑂ ${project.forks}` : ''}`
        : '';
    ctx.fillText(`${project.language}${metrics}`, 74, 581);

    ctx.fillStyle = accent;
    ctx.font = '500 19px Inter, sans-serif';
    ctx.fillText('Inspect repository →', 44, 636);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface ExhibitStandProps {
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  texture: THREE.CanvasTexture;
  accent: string;
  interactive?: boolean;
  onClick?: () => void;
  onHoverChange?: (hover: boolean) => void;
}

function ExhibitStand({
  position,
  rotationY,
  width,
  height,
  texture,
  accent,
  interactive = true,
  onClick,
  onHoverChange,
}: ExhibitStandProps) {
  const [hovered, setHovered] = useState(false);
  const centerY = 0.28 + height / 2;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true);
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange?.(false);
      }}
      onClick={(e) => {
        if (!interactive || !onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Architectural weighted brushed-steel base plinth */}
      <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.16, 0.11, 0.44]} />
        <meshStandardMaterial color="#181B22" roughness={0.34} metalness={0.68} />
      </mesh>
      <mesh position={[0, 0.115, 0]}>
        <boxGeometry args={[width + 0.06, 0.014, 0.32]} />
        <meshStandardMaterial color="#383E4A" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Dual brushed-aluminium vertical stanchion posts */}
      {[-width * 0.44, width * 0.44].map((x) => (
        <mesh key={x} position={[x, 0.12 + centerY / 2, -0.04]} castShadow>
          <boxGeometry args={[0.042, centerY, 0.042]} />
          <meshStandardMaterial color="#323742" roughness={0.3} metalness={0.84} />
        </mesh>
      ))}

      {/* Translucent frosted glass backing plate */}
      <mesh position={[0, centerY, -0.025]} castShadow>
        <boxGeometry args={[width + 0.06, height + 0.06, 0.028]} />
        <meshPhysicalMaterial
          color="#131720"
          roughness={0.22}
          metalness={0.28}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Brushed aluminium top & bottom trim rails */}
      <mesh position={[0, centerY + height / 2 + 0.03, -0.015]}>
        <boxGeometry args={[width + 0.08, 0.02, 0.045]} />
        <meshStandardMaterial
          color={hovered ? accent : '#4A505E'}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>

      {/* Crisp exhibition display plane */}
      <mesh position={[0, centerY, 0.002]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Spatial 3D orbital technology nodes floating subtly above Zone B.
 */
function TechOrbitalNodes({
  techIds,
  accent,
  reducedMotion,
}: {
  techIds: string[];
  accent: string;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const items = useMemo(
    () =>
      techIds
        .map((id) => TECH_MAP.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .slice(0, 6),
    [techIds]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.12;
  });

  if (items.length === 0) return null;

  return (
    <group ref={groupRef} position={[0, 2.38, 0]}>
      {items.map((item, idx) => {
        const span = Math.PI * 0.65;
        const a = items.length === 1 ? 0 : -span / 2 + (idx / (items.length - 1)) * span;
        const r = 1.15;
        return (
          <group
            key={item.id}
            position={[Math.sin(a) * r, Math.cos(idx * 1.4) * 0.09, Math.cos(a) * 0.25 - 0.15]}
          >
            <mesh>
              <boxGeometry args={[0.16, 0.16, 0.032]} />
              <meshStandardMaterial color="#181B24" roughness={0.3} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[0.09, 0.09, 0.012]} />
              <meshStandardMaterial color={item.color || accent} roughness={0.35} metalness={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 360-degree architectural exhibition universe arranged radially around the
 * Porsche 911 Carrera 4S centerpiece.
 */
export function ExhibitionUniverse({
  portfolio,
  reducedMotion,
  onSelectProject,
  onOpenIntelligence,
}: ExhibitionUniverseProps) {
  const [hoverCount, setHoverCount] = useState(0);
  const accent = portfolio.appearance.accentColor;

  useEffect(() => {
    document.body.style.cursor = hoverCount > 0 ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoverCount]);

  const onHoverChange = (hover: boolean) => {
    setHoverCount((c) => Math.max(0, c + (hover ? 1 : -1)));
  };

  const textures = useMemo(() => {
    const identity = makeIdentityExhibitTexture(portfolio);
    const tech = makeTechExhibitTexture(portfolio);
    const github = makeGitHubExhibitTexture(portfolio);
    const projects =
      portfolio.projects.length > 0
        ? portfolio.projects.slice(0, 2).map((p, idx) => makeProjectExhibitTexture(p, accent, idx))
        : [makeProjectExhibitTexture(null, accent, 0)];
    return { identity, tech, github, projects };
  }, [portfolio, accent]);

  useEffect(() => {
    return () => {
      textures.identity.dispose();
      textures.tech.dispose();
      textures.github.dispose();
      textures.projects.forEach((t) => t.dispose());
    };
  }, [textures]);

  const projExhibits =
    portfolio.projects.length > 0
      ? portfolio.projects.slice(0, 2).map((project, idx) => ({
          project,
          texture: textures.projects[idx],
          position: (idx === 0 ? [-4.85, 0, -2.7] : [-2.85, 0, -4.8]) as [number, number, number],
        }))
      : [
          {
            project: null,
            texture: textures.projects[0],
            position: [-4.1, 0, -3.9] as [number, number, number],
          },
        ];

  return (
    <group name="exhibition-universe-360">
      {/* ZONE A — Developer Identity (Front-Left quadrant, facing inward) */}
      <ExhibitStand
        position={[-4.2, 0, 3.85]}
        rotationY={Math.atan2(4.2, -3.85)}
        width={2.65}
        height={1.54}
        texture={textures.identity}
        accent={accent}
        onClick={() => onOpenIntelligence('overview')}
        onHoverChange={onHoverChange}
      />

      {/* ZONE B — Technology Universe + 3D Orbital Nodes (Front-Right quadrant, facing inward) */}
      <group position={[4.2, 0, 3.85]} rotation={[0, Math.atan2(-4.2, -3.85), 0]}>
        <ExhibitStand
          position={[0, 0, 0]}
          rotationY={0}
          width={2.65}
          height={1.54}
          texture={textures.tech}
          accent={accent}
          onClick={() => onOpenIntelligence('technology')}
          onHoverChange={onHoverChange}
        />
        <TechOrbitalNodes
          techIds={portfolio.techStack}
          accent={accent}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* ZONE C — GitHub Intelligence (Rear-Right quadrant, facing inward) */}
      <ExhibitStand
        position={[4.2, 0, -3.9]}
        rotationY={Math.atan2(-4.2, 3.9)}
        width={2.65}
        height={1.54}
        texture={textures.github}
        accent={accent}
        onClick={() => onOpenIntelligence('contributions')}
        onHoverChange={onHoverChange}
      />

      {/* ZONE D — Project Exhibition (Rear-Left arc, facing inward) */}
      {projExhibits.map((ex, idx) => (
        <ExhibitStand
          key={ex.project?.name ?? `empty-${idx}`}
          position={ex.position}
          rotationY={Math.atan2(-ex.position[0], -ex.position[2])}
          width={1.52}
          height={1.85}
          texture={ex.texture}
          accent={accent}
          interactive={Boolean(ex.project)}
          onClick={ex.project ? () => onSelectProject(ex.project!) : undefined}
          onHoverChange={onHoverChange}
        />
      ))}
    </group>
  );
}
