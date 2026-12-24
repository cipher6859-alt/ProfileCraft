import { useMemo } from 'react';

interface ContributionGridProps {
  palette: [string, string, string, string, string];
  seed?: string;
  weeks?: number;
  cellSize?: number;
  gap?: number;
  rounded?: boolean;
  className?: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(state: number): [number, number] {
  const next = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return [next, next / 4294967296];
}

export function ContributionGrid({
  palette,
  seed = 'mayalin-dev',
  weeks = 28,
  cellSize = 9,
  gap = 3,
  rounded = true,
  className,
}: ContributionGridProps) {
  const cells = useMemo(() => {
    let s = hashSeed(seed);
    const result: Array<{ x: number; y: number; level: number }> = [];
    for (let col = 0; col < weeks; col++) {
      // Create believable sprint waves rather than pure white noise.
      const wave = 0.5 + 0.5 * Math.sin(col * 0.55);
      for (let row = 0; row < 7; row++) {
        let r: number;
        [s, r] = nextRand(s);
        const weekendDip = row === 0 || row === 6 ? 0.55 : 1;
        const score = r * weekendDip + wave * 0.25;
        let level = 0;
        if (score > 0.96) level = 4;
        else if (score > 0.78) level = 3;
        else if (score > 0.58) level = 2;
        else if (score > 0.36) level = 1;
        result.push({
          x: col * (cellSize + gap),
          y: row * (cellSize + gap),
          level,
        });
      }
    }
    return result;
  }, [seed, weeks, cellSize, gap]);

  const width = weeks * (cellSize + gap) - gap;
  const height = 7 * (cellSize + gap) - gap;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className ?? 'w-full h-auto block'}
      role="img"
      aria-label="Illustrative contribution activity heatmap"
    >
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width={cellSize}
          height={cellSize}
          rx={rounded ? 2 : 0.5}
          fill={palette[cell.level]}
          className="transition-colors duration-200"
        />
      ))}
    </svg>
  );
}
