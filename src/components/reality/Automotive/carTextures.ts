import * as THREE from 'three';

function makeSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface AutomotiveTextures {
  paintFlakeNormal: THREE.CanvasTexture;
  grilleMap: THREE.CanvasTexture;
  grilleBump: THREE.CanvasTexture;
  headlightReflectorBump: THREE.CanvasTexture;
  tyreBump: THREE.CanvasTexture;
  tyreRoughness: THREE.CanvasTexture;
  rotorMap: THREE.CanvasTexture;
  rotorBump: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates high-frequency micro-normal map simulating subtle metallic flake
 * underneath automotive clearcoat so paint catches organic shimmer rather than
 * rendering as flat plastic.
 */
function createPaintFlakeNormal(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rand = makeSeededRandom(4109);

  for (let i = 0; i < img.data.length; i += 4) {
    // Very subtle tangent-space normal perturbation around (128, 128, 255)
    const nx = (rand() - 0.5) * 14;
    const ny = (rand() - 0.5) * 14;
    img.data[i] = Math.max(0, Math.min(255, 128 + nx));
    img.data[i + 1] = Math.max(0, Math.min(255, 128 + ny));
    img.data[i + 2] = 252;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates hexagonal honeycomb mesh color & bump maps for front cooling grilles.
 */
function createGrilleTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#07080B';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, size, size);

  const r = 12;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);

  const drawHex = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = cx + Math.cos(a) * radius;
      const py = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  };

  cCtx.strokeStyle = '#262A33';
  cCtx.lineWidth = 3.2;
  bCtx.strokeStyle = '#EAEAEA';
  bCtx.lineWidth = 3.4;

  for (let row = -1; row <= Math.ceil(size / dy) + 1; row++) {
    for (let col = -1; col <= Math.ceil(size / dx) + 1; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      drawHex(cCtx, cx, cy, r * 0.92);
      drawHex(bCtx, cx, cy, r * 0.92);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4.5, 1.3);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4.5, 1.3);

  return { map, bump };
}

/**
 * Generates crisp ribbed micro-prism reflector bump texture for internal headlight optics.
 */
function createHeadlightReflectorBump(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, size, size);

  const stripeCount = 24;
  const w = size / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const grad = ctx.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    grad.addColorStop(0, '#181818');
    grad.addColorStop(0.5, '#F0F0F0');
    grad.addColorStop(1, '#181818');
    ctx.fillStyle = grad;
    ctx.fillRect(i * w, 0, w, size);
  }

  // Fine cross-hatching matching modern LED light-guide optics
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < size; y += 8) {
    ctx.fillRect(0, y, size, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.2);
  return tex;
}

/**
 * Generates subtle radial rubber sidewall & tread rib texture for tyres.
 */
function createTyreTextures(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const w = 512;
  const h = 128;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#D4D4D4'; // ~0.83 rubber roughness base
  rCtx.fillRect(0, 0, w, h);

  // Subtle moulded sidewall shoulder ribs & circumferential tread grooves
  for (let y = 0; y < h; y += 16) {
    bCtx.fillStyle = y > 40 && y < 88 ? '#2A2A2A' : '#585858';
    bCtx.fillRect(0, y, w, y > 40 && y < 88 ? 4 : 2);
    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, y, w, 3);
  }

  // Diagonal tread sipes across center band
  bCtx.strokeStyle = '#303030';
  bCtx.lineWidth = 3;
  for (let x = -h; x < w + h; x += 22) {
    bCtx.beginPath();
    bCtx.moveTo(x, 22);
    bCtx.lineTo(x + 18, 64);
    bCtx.lineTo(x, 106);
    bCtx.stroke();
  }

  // Fine sidewall radial micro-grain
  const rand = makeSeededRandom(9281);
  for (let i = 0; i < 1800; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const v = 90 + Math.floor(rand() * 50);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(px, py, 2, 1);
  }

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 1);

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(4, 1);

  return { bump, roughness };
}

/**
 * Generates radial brushed steel brake rotor texture with cross-drilled ventilation holes.
 */
function createRotorTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  cCtx.fillStyle = '#8C929B';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#A8A8A8';
  bCtx.fillRect(0, 0, size, size);

  // Turned radial concentric lathe grooves
  const rand = makeSeededRandom(1203);
  for (let r = 38; r < 126; r += 1.5) {
    const shade = 122 + Math.floor(rand() * 34);
    cCtx.strokeStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.stroke();

    const bShade = 135 + Math.floor(rand() * 48);
    bCtx.strokeStyle = `rgb(${bShade},${bShade},${bShade})`;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Dark cast-iron rotor center hat
  cCtx.fillStyle = '#363940';
  cCtx.beginPath();
  cCtx.arc(cx, cy, 56, 0, Math.PI * 2);
  cCtx.fill();

  // Subtle cross-drilled cooling holes in swept radial groups
  const groups = 10;
  for (let g = 0; g < groups; g++) {
    const baseAngle = (g / groups) * Math.PI * 2;
    for (let h = 0; h < 3; h++) {
      const r = 74 + h * 19;
      const a = baseAngle + h * 0.11;
      const hx = cx + Math.cos(a) * r;
      const hy = cy + Math.sin(a) * r;
      cCtx.fillStyle = '#1E2025';
      cCtx.beginPath();
      cCtx.arc(hx, hy, 3.2, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = '#101010';
      bCtx.beginPath();
      bCtx.arc(hx, hy, 3.6, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bCanvas);
  return { map, bump };
}

export function createAutomotiveTextures(): AutomotiveTextures {
  const paintFlakeNormal = createPaintFlakeNormal();
  const grille = createGrilleTextures();
  const headlightReflectorBump = createHeadlightReflectorBump();
  const tyre = createTyreTextures();
  const rotor = createRotorTextures();

  return {
    paintFlakeNormal,
    grilleMap: grille.map,
    grilleBump: grille.bump,
    headlightReflectorBump,
    tyreBump: tyre.bump,
    tyreRoughness: tyre.roughness,
    rotorMap: rotor.map,
    rotorBump: rotor.bump,
    dispose: () => {
      paintFlakeNormal.dispose();
      grille.map.dispose();
      grille.bump.dispose();
      headlightReflectorBump.dispose();
      tyre.bump.dispose();
      tyre.roughness.dispose();
      rotor.map.dispose();
      rotor.bump.dispose();
    },
  };
}
