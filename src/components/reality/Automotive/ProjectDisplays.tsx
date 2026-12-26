import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { PinnedProject } from '../../../types/profile';
import type { SharedPortfolio } from '../../../types/reality';

import type { IntelligenceTab } from '../DeveloperIntelligencePanel';

interface ProjectDisplaysProps {
  portfolio: SharedPortfolio;
  onSelectProject: (project: PinnedProject) => void;
  onOpenIntelligence?: (tab: IntelligenceTab) => void;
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

function makeIdentityTexture(portfolio: SharedPortfolio): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  const accent = portfolio.appearance.accentColor;
  ctx.fillStyle = '#0D0F16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#252938';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = accent;
  ctx.fillRect(42, 44, 52, 4);

  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#858B9F';
  ctx.fillText(`@${portfolio.identity.username}`, 42, 86);

  ctx.font = '600 54px Inter, sans-serif';
  ctx.fillStyle = '#F3F4F8';
  ctx.fillText(portfolio.identity.name.slice(0, 22), 42, 152);

  if (portfolio.identity.role) {
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(portfolio.identity.role.slice(0, 42), 42, 196);
  }

  if (portfolio.identity.bio) {
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillStyle = '#A5AAC0';
    const lines = wrapText(ctx, portfolio.identity.bio, 680, 3);
    lines.forEach((l, idx) => ctx.fillText(l, 42, 256 + idx * 32));
  }

  if (portfolio.identity.location) {
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#858B9F';
    ctx.fillText(portfolio.identity.location, 42, 378);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeStatsTexture(portfolio: SharedPortfolio): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  const accent = portfolio.appearance.accentColor;
  ctx.fillStyle = '#0D0F16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#252938';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = accent;
  ctx.fillRect(42, 44, 52, 4);

  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#858B9F';
  ctx.fillText(
    portfolio.stats.isIllustrative ? 'STATS · SAMPLE PREVIEW' : 'STATS · GITHUB API',
    42,
    86
  );

  // Key stats (shows real followers/following/stars when available)
  const statA = { label: 'PUBLIC REPOS', value: portfolio.stats.repositoriesLabel || '—' };
  const statB = portfolio.stats.followersLabel
    ? { label: 'FOLLOWERS', value: portfolio.stats.followersLabel }
    : { label: 'STACK ITEMS', value: String(portfolio.techStack.length) };
  const statC = portfolio.stats.starsLabel
    ? { label: 'REPO STARS', value: portfolio.stats.starsLabel }
    : portfolio.stats.followingLabel
      ? { label: 'FOLLOWING', value: portfolio.stats.followingLabel }
      : null;

  ctx.font = '600 54px Inter, sans-serif';
  ctx.fillStyle = '#F3F4F8';
  ctx.fillText(statA.value, 42, 166);
  ctx.fillText(statB.value, 276, 166);
  if (statC) ctx.fillText(statC.value, 510, 166);

  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillStyle = '#858B9F';
  ctx.fillText(statA.label, 42, 198);
  ctx.fillText(statB.label, 276, 198);
  if (statC) ctx.fillText(statC.label, 510, 198);

  // Language bars
  const langs = portfolio.stats.languages.slice(0, 4);
  if (langs.length > 0) {
    let x = 42;
    const totalW = 684;
    langs.forEach((lang, idx) => {
      const w = Math.max(12, Math.round((lang.percent / 100) * totalW));
      ctx.fillStyle = idx === 0 ? accent : lang.color;
      ctx.fillRect(x, 244, w - 4, 14);
      x += w;
    });

    ctx.font = '500 19px "JetBrains Mono", monospace';
    langs.forEach((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      ctx.fillStyle = idx === 0 ? accent : lang.color;
      ctx.fillRect(42 + col * 340, 286 + row * 38, 12, 12);
      ctx.fillStyle = '#D5D9E6';
      ctx.fillText(`${lang.name}  ${lang.percent}%`, 66 + col * 340, 299 + row * 38);
    });
  } else {
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('No public language data available.', 42, 272);
  }

  // Tech stack summary line
  if (portfolio.techStack.length > 0) {
    ctx.font = '400 17px "JetBrains Mono", monospace';
    ctx.fillStyle = '#858B9F';
    ctx.fillText(portfolio.techStack.slice(0, 6).join('  ·  '), 42, 382);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeProjectTexture(
  project: PinnedProject | null,
  accent: string,
  index: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D0F16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#2A2F40';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = accent;
  ctx.fillRect(40, 48, 44, 4);

  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#858B9F';
  const badgeText = project?.tag
    ? `FEATURED · ${project.tag.toUpperCase()}`
    : `PROJECT 0${index + 1}`;
  ctx.fillText(badgeText, 40, 92);

  if (!project) {
    ctx.font = '600 32px Inter, sans-serif';
    ctx.fillStyle = '#F3F4F8';
    ctx.fillText('Open Slot', 40, 180);
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillStyle = '#858B9F';
    ctx.fillText('Add a repository in Studio Mode', 40, 232);
  } else {
    ctx.font = '600 42px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F3F4F8';
    const nameLines = wrapText(ctx, project.name, 430, 2);
    nameLines.forEach((l, i) => ctx.fillText(l, 40, 168 + i * 50));

    ctx.font = '400 24px Inter, sans-serif';
    ctx.fillStyle = '#A5AAC0';
    const descLines = wrapText(ctx, project.description, 430, 5);
    descLines.forEach((l, i) => ctx.fillText(l, 40, 290 + i * 36));

    ctx.fillStyle = project.languageColor || accent;
    ctx.beginPath();
    ctx.arc(50, 526, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#D5D9E6';
    const metrics =
      typeof project.stars === 'number'
        ? ` · ★ ${project.stars}${typeof project.forks === 'number' ? ` · ⑂ ${project.forks}` : ''}`
        : '';
    ctx.fillText(`${project.language}${metrics}`, 70, 534);

    ctx.fillStyle = accent;
    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText('Click to inspect →', 40, 592);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function ProjectDisplays({
  portfolio,
  onSelectProject,
  onOpenIntelligence,
}: ProjectDisplaysProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredWall, setHoveredWall] = useState<'id' | 'stats' | null>(null);
  const accent = portfolio.appearance.accentColor;

  useEffect(() => {
    document.body.style.cursor = hoveredIdx !== null || hoveredWall !== null ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredIdx, hoveredWall]);

  const textures = useMemo(() => {
    const idTex = makeIdentityTexture(portfolio);
    const statsTex = makeStatsTexture(portfolio);
    const proj0 = makeProjectTexture(portfolio.projects[0] ?? null, accent, 0);
    const proj1 = makeProjectTexture(portfolio.projects[1] ?? null, accent, 1);
    return { idTex, statsTex, proj0, proj1 };
  }, [portfolio, accent]);

  useEffect(() => {
    return () => {
      textures.idTex.dispose();
      textures.statsTex.dispose();
      textures.proj0.dispose();
      textures.proj1.dispose();
    };
  }, [textures]);

  const pedestals: Array<{
    pos: [number, number, number];
    rotY: number;
    project: PinnedProject | null;
    texture: THREE.CanvasTexture;
    index: number;
  }> = [
    {
      pos: [-4.55, 0, -1.6],
      rotY: 0.42,
      project: portfolio.projects[0] ?? null,
      texture: textures.proj0,
      index: 0,
    },
    {
      pos: [4.55, 0, -1.6],
      rotY: -0.42,
      project: portfolio.projects[1] ?? null,
      texture: textures.proj1,
      index: 1,
    },
  ];

  return (
    <group name="portfolio-displays">
      {/* Back-wall left Identity screen (clickable to open Developer Intelligence) */}
      <group
        position={[-2.85, 2.35, -6.1]}
        onPointerOver={(e) => {
          if (!onOpenIntelligence) return;
          e.stopPropagation();
          setHoveredWall('id');
        }}
        onPointerOut={() => setHoveredWall(null)}
        onClick={(e) => {
          if (!onOpenIntelligence) return;
          e.stopPropagation();
          onOpenIntelligence('overview');
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[4.3, 2.42, 0.12]} />
          <meshStandardMaterial color="#181B24" roughness={0.4} metalness={0.65} />
        </mesh>
        {hoveredWall === 'id' && (
          <mesh position={[0, 0, 0.062]}>
            <planeGeometry args={[4.16, 2.28]} />
            <meshBasicMaterial color={accent} transparent opacity={0.45} />
          </mesh>
        )}
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[4.08, 2.22]} />
          <meshBasicMaterial map={textures.idTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Back-wall right Stats & Stack screen (clickable to open Technology/Contributions) */}
      <group
        position={[2.85, 2.35, -6.1]}
        onPointerOver={(e) => {
          if (!onOpenIntelligence) return;
          e.stopPropagation();
          setHoveredWall('stats');
        }}
        onPointerOut={() => setHoveredWall(null)}
        onClick={(e) => {
          if (!onOpenIntelligence) return;
          e.stopPropagation();
          onOpenIntelligence('technology');
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[4.3, 2.42, 0.12]} />
          <meshStandardMaterial color="#181B24" roughness={0.4} metalness={0.65} />
        </mesh>
        {hoveredWall === 'stats' && (
          <mesh position={[0, 0, 0.062]}>
            <planeGeometry args={[4.16, 2.28]} />
            <meshBasicMaterial color={accent} transparent opacity={0.45} />
          </mesh>
        )}
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[4.08, 2.22]} />
          <meshBasicMaterial map={textures.statsTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Flanking interactive Project Monolith pedestals */}
      {pedestals.map((item) => {
        const hovered = hoveredIdx === item.index;
        return (
          <group
            key={item.index}
            position={item.pos}
            rotation={[0, item.rotY, 0]}
            onPointerOver={(e) => {
              if (!item.project) return;
              e.stopPropagation();
              setHoveredIdx(item.index);
            }}
            onPointerOut={() => setHoveredIdx(null)}
            onClick={(e) => {
              if (!item.project) return;
              e.stopPropagation();
              onSelectProject(item.project);
            }}
          >
            {/* Heavy plinth base */}
            <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.48, 0.12, 0.62]} />
              <meshStandardMaterial color="#161922" roughness={0.35} metalness={0.6} />
            </mesh>
            {/* Vertical monolith casing */}
            <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 2.42, 0.14]} />
              <meshStandardMaterial color="#141720" roughness={0.4} metalness={0.65} />
            </mesh>
            {/* Glowing frame trim on hover */}
            <mesh position={[0, 1.32, 0.068]}>
              <planeGeometry args={[1.32, 1.66]} />
              <meshBasicMaterial
                color={hovered ? accent : '#2A2F40'}
                transparent
                opacity={hovered ? 0.95 : 0.45}
              />
            </mesh>
            {/* High-DPI repository canvas screen */}
            <mesh position={[0, 1.32, 0.078]}>
              <planeGeometry args={[1.26, 1.58]} />
              <meshBasicMaterial map={item.texture} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
