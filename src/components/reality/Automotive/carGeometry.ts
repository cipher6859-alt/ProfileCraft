import * as THREE from 'three';

/**
 * Shared dimensional constants for the luxury grand-touring sports coupe.
 * Facing +Z, ground plane Y = 0.
 */
export const CAR_DIMS = {
  frontAxleZ: 1.30,
  rearAxleZ: -1.32,
  axleY: 0.345,
  tyreRadius: 0.345,
  archRadius: 0.386,
  frontWheelX: 0.835,
  rearWheelX: 0.855,
  frontTailZ: -2.14,
  noseTipZ: 2.24,
  sideStartZ: -2.06,
  sideEndZ: 2.02,
} as const;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function gauss(x: number, center: number, sigma: number): number {
  const d = (x - center) / sigma;
  return Math.exp(-d * d);
}

/**
 * Smooth outer beltline height Y(z) where painted fender/door transitions to
 * the shoulder roll / glasshouse base.
 */
export function beltlineY(z: number): number {
  // Subtle front fender crest over front axle (1.30), dip at door waist (0.15),
  // strong muscular rise into rear quarter haunch (-1.32), gently tapering at tail.
  let y = 0.775;
  y += 0.032 * gauss(z, 1.28, 0.52); // Front fender peak over wheel
  y -= 0.018 * gauss(z, 0.15, 0.58); // Slight waist dip
  y += 0.088 * gauss(z, -1.25, 0.74); // Muscular rear haunch crest
  // Nose slope beyond front axle down into headlight/bumper header
  if (z > 1.38) {
    const t = smoothstep(1.38, 2.08, z);
    y -= t * 0.245;
  }
  // Tail slope beyond rear axle
  if (z < -1.48) {
    const t = smoothstep(-1.48, -2.08, z);
    y -= t * 0.085;
  }
  return y;
}

/**
 * Exact lower sill height Y(z) outside wheel arches.
 */
export function rockerBottomY(z: number): number {
  let y = 0.138;
  if (z > 1.62) y = lerp(0.138, 0.168, smoothstep(1.62, 2.12, z));
  if (z < -1.66) y = lerp(0.138, 0.215, smoothstep(-1.66, -2.14, z));
  return y;
}

/**
 * Exact lower boundary of the side flank skin, including razor-smooth circular
 * front & rear wheel-arch cutouts.
 */
export function sideFlankBottomY(z: number): number {
  const { frontAxleZ, rearAxleZ, axleY, archRadius } = CAR_DIMS;
  const df = Math.abs(z - frontAxleZ);
  if (df < archRadius) {
    return axleY + Math.sqrt(Math.max(0, archRadius * archRadius - df * df));
  }
  const dr = Math.abs(z - rearAxleZ);
  if (dr < archRadius) {
    return axleY + Math.sqrt(Math.max(0, archRadius * archRadius - dr * dr));
  }
  return rockerBottomY(z);
}

/**
 * Smooth analytic plan-view + tumblehome + muscular haunch surface X(z, y).
 * Used identically by flank skin, front bumper, rear bumper, side trim, mirrors,
 * handles, and headlights so every panel mates cleanly without step errors.
 */
export function sideSurfaceX(z: number, y: number): number {
  // Base plan-view width profile (muscular GT coupe proportions)
  let baseW = 0.905; // Door / waist
  baseW += 0.056 * gauss(z, CAR_DIMS.frontAxleZ, 0.56); // Front fender bulge
  baseW += 0.078 * gauss(z, CAR_DIMS.rearAxleZ, 0.62); // Wide rear haunch

  // Smooth inward plan-view taper into rounded front & rear corners
  if (z > 1.48) {
    const t = smoothstep(1.48, 2.10, z);
    baseW -= t * t * 0.135;
  }
  if (z < -1.46) {
    const t = smoothstep(-1.46, -2.10, z);
    baseW -= t * t * 0.11;
  }

  // Vertical cross-section tumblehome & lower sill tuck
  const bY = beltlineY(z);
  const vNorm = clamp((y - 0.135) / Math.max(0.25, bY - 0.135), 0, 1);

  // Widest section around mid-lower body (vNorm ~ 0.42..0.55)
  let profile = 0;
  if (vNorm < 0.46) {
    // Subtle lower rocker tuck
    const lt = 1 - vNorm / 0.46;
    profile -= lt * lt * 0.052;
  } else {
    // Smooth tumblehome shoulder roll toward beltline
    const ut = (vNorm - 0.46) / 0.54;
    profile -= Math.pow(ut, 1.85) * 0.088;
  }

  // Crisp subtle horizontal character crease flowing back from front fender gill
  const creaseY = 0.52 + 0.08 * smoothstep(-1.6, 1.4, z);
  const crease = 0.011 * gauss(y, creaseY, 0.075) * smoothstep(2.0, 1.5, z) * smoothstep(-2.0, -1.5, z);

  // Subtle sculpted wheel-arch lip flare around both wheel openings
  const df = Math.hypot(z - CAR_DIMS.frontAxleZ, y - CAR_DIMS.axleY);
  const dr = Math.hypot(z - CAR_DIMS.rearAxleZ, y - CAR_DIMS.axleY);
  const flareFront = 0.022 * gauss(df, CAR_DIMS.archRadius + 0.035, 0.11) * (y > 0.25 ? 1 : 0.3);
  const flareRear = 0.028 * gauss(dr, CAR_DIMS.archRadius + 0.035, 0.12) * (y > 0.25 ? 1 : 0.3);

  // Subtle sculpted lower door scallop (coke-bottle undercut between axles)
  const doorZone = smoothstep(0.88, 0.35, z) * smoothstep(-0.88, -0.35, z);
  const scallop = -0.024 * doorZone * gauss(y, 0.33, 0.11);

  return Math.max(0.45, baseW + profile + crease + flareFront + flareRear + scallop);
}

/**
 * Shared headlight recess function used identically by front nose cap, fender
 * shoulder deck, and headlight assembly so ZERO paint ever clips across the
 * recessed projector optics or sweeping DRL blade.
 */
export function headlightPocketMask(x: number, z: number): number {
  const ax = Math.abs(x);
  // Center of swept teardrop headlight pocket along front fender curve
  const cx = 0.62;
  const cz = 1.86;
  const angle = 0.42; // Sweeps back & outward from nose toward front wheel arch
  const dx = ax - cx;
  const dz = z - cz;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const localX = dx * ca + dz * sa; // narrow axis across headlight
  const localZ = -dx * sa + dz * ca; // long axis along headlight sweep

  const rx = 0.145;
  const rz = 0.245;
  const d = Math.hypot(localX / rx, localZ / rz);
  // Smooth sharp recess wall strictly inside the headlight lens perimeter
  return smoothstep(1.08, 0.72, d);
}

/**
 * Shared exact longitudinal nose curve Z(xNorm) at the front bumper/hood wrap.
 */
export function frontCurveZ(xNorm: number, y: number): number {
  const xn = clamp(Math.abs(xNorm), 0, 1);
  // Smooth rounded nose tip peaking at z=2.24 in center, wrapping cleanly back to sideEndZ (2.02)
  const baseZ = lerp(2.24, CAR_DIMS.sideEndZ, Math.pow(xn, 2.05));
  // Slight tuck at very bottom splitter lip & backward rake above bumper nose peak
  const nosePeakY = 0.41;
  let rake = 0;
  if (y < nosePeakY) {
    rake = -0.065 * Math.pow((nosePeakY - y) / 0.26, 1.8);
  } else {
    rake = -0.145 * Math.pow(clamp((y - nosePeakY) / 0.32, 0, 1), 1.55);
  }
  return baseZ + rake;
}

/**
 * Shared exact rear tail curve Z(xNorm, y).
 */
export function rearCurveZ(xNorm: number, y: number): number {
  const xn = clamp(Math.abs(xNorm), 0, 1);
  const baseZ = lerp(-2.14, CAR_DIMS.sideStartZ, Math.pow(xn, 2.1));
  const peakY = 0.56;
  let rake = 0;
  if (y < peakY) {
    rake = 0.08 * Math.pow((peakY - y) / 0.36, 1.8);
  } else {
    rake = 0.085 * Math.pow(clamp((y - peakY) / 0.26, 0, 1), 1.5);
  }
  return baseZ + rake;
}

/**
 * Shared hood/bonnet surface height Y(xNorm, z) for z in [0.88..2.06].
 * Includes a subtle power-dome crown in the center & muscular fender shoulders.
 */
export function hoodSurfaceY(xNorm: number, z: number): number {
  const ax = Math.abs(xNorm);
  const edgeY = beltlineY(z);
  const t = smoothstep(0.88, 2.06, z);

  // Subtle center bonnet crown rising cleanly above fender seams
  const centerCrown = lerp(0.058, 0.022, t);
  const powerDome = 0.012 * Math.exp(-Math.pow(ax / 0.42, 2)) * (1 - t * 0.65);
  // Subtle curved valley beside fender crease for authentic GT sculpting
  const fenderCrest = 0.028 * gauss(ax, 0.88, 0.16) * smoothstep(2.04, 1.65, z) * smoothstep(0.85, 1.25, z);

  const domeShape = Math.cos(ax * Math.PI * 0.5);
  return edgeY + centerCrown * domeShape + powerDome + fenderCrest;
}

/**
 * Shared cabin greenhouse curves for seamless roof, windshield, side glass & rear hatch.
 */
export function roofHalfWidth(z: number): number {
  // Base width at beltline tapers gracefully up into sleek narrow roof rails
  if (z >= 0.05) {
    const t = smoothstep(0.05, 0.94, z);
    return lerp(0.605, 0.72, t);
  }
  const t = smoothstep(0.05, -1.78, z);
  return lerp(0.605, 0.66, t);
}

export function roofCenterY(z: number): number {
  // Classic tear-drop fastback roofline: windshield header (0.28, 1.245) -> apex (-0.18, 1.292) -> fastback deck (-1.78, 0.84)
  if (z >= -0.18) {
    const t = smoothstep(-0.18, 0.94, z);
    return lerp(1.292, 0.835, Math.pow(t, 1.55));
  }
  const t = smoothstep(-0.18, -1.82, z);
  return lerp(1.292, 0.815, Math.pow(t, 1.72));
}

export function roofEdgeY(z: number): number {
  // Subtle crown across width of the roof (edge is ~3.8cm lower than centerline)
  const drop = z > 0.72 || z < -1.62 ? 0.014 : 0.042;
  return roofCenterY(z) - drop;
}

/**
 * Helper to create an indexed smooth BufferGeometry grid.
 */
function buildGridGeometry(
  cols: number,
  rows: number,
  evalPoint: (u: number, v: number) => [number, number, number],
  flipWinding: boolean,
  evalUV?: (u: number, v: number) => [number, number]
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const [x, y, z] = evalPoint(u, v);
      positions.push(x, y, z);
      if (evalUV) {
        const [tu, tv] = evalUV(u, v);
        uvs.push(tu, tv);
      } else {
        uvs.push(u, v);
      }
    }
  }

  const stride = rows + 1;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = i * stride + (j + 1);
      const d = (i + 1) * stride + (j + 1);
      if (flipWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds dense non-uniform Z samples concentrated smoothly around both circular
 * wheel arches so wheel arch cutouts stay silky-smooth with zero sawtooth steps.
 */
function buildArchDenseZSamples(): number[] {
  const samples: number[] = [];
  const pushLin = (z0: number, z1: number, steps: number, skipFirst: boolean) => {
    for (let k = skipFirst ? 1 : 0; k <= steps; k++) {
      samples.push(lerp(z0, z1, k / steps));
    }
  };
  const pushArc = (centerZ: number, radius: number, steps: number) => {
    // Cosine spacing gives extra density at the steep vertical arch transitions!
    for (let k = 1; k <= steps; k++) {
      const theta = Math.PI - (k / steps) * Math.PI; // π -> 0 so z increases
      samples.push(centerZ + Math.cos(theta) * radius);
    }
  };

  const { sideStartZ, sideEndZ, rearAxleZ, frontAxleZ, archRadius } = CAR_DIMS;
  pushLin(sideStartZ, rearAxleZ - archRadius, 12, false);
  pushArc(rearAxleZ, archRadius, 36);
  pushLin(rearAxleZ + archRadius, frontAxleZ - archRadius, 28, true);
  pushArc(frontAxleZ, archRadius, 36);
  pushLin(frontAxleZ + archRadius, sideEndZ, 12, true);
  return samples;
}

/**
 * Builds the smooth compound-curved side flank skin (+1 right / -1 left) with
 * exact circular wheel arches, fender flares, tumblehome & shoulder crease.
 */
export function buildSideFlankGeometry(side: -1 | 1): THREE.BufferGeometry {
  const zList = buildArchDenseZSamples();
  const cols = zList.length - 1;
  const rows = 20;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const idx = Math.min(cols, Math.round(u * cols));
      const z = zList[idx];
      const y0 = sideFlankBottomY(z);
      const y1 = beltlineY(z);
      const y = lerp(y0, y1, v);
      const x = side * sideSurfaceX(z, y);
      return [x, y, z];
    },
    side === 1 // Right (+X) needs (a,c,b) so normal points +X outward
  );
}

/**
 * Builds a smooth rolled upper-shoulder deck bridge joining side beltline inward
 * into the hood seam / door sill / rear quarter deck so reflections roll continuously
 * over the fenders with zero knife-edge tops.
 */
export function buildShoulderDeckGeometry(side: -1 | 1): THREE.BufferGeometry {
  const cols = 72;
  const rows = 10;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const z = lerp(CAR_DIMS.sideStartZ, CAR_DIMS.sideEndZ, u);
      const outerY = beltlineY(z);
      const outerX = sideSurfaceX(z, outerY);
      const innerHalfW = z > 0.88
        ? lerp(0.715, 0.56, smoothstep(0.88, 2.02, z))
        : z < -1.25
          ? lerp(0.675, 0.58, smoothstep(-1.25, -2.06, z))
          : 0.725;
      const innerY = z > 0.88
        ? hoodSurfaceY(0.99, z) - 0.002
        : outerY + 0.036;

      // Smooth rounded fender shoulder arch across v
      const x = side * lerp(innerHalfW, outerX, v);
      const archLift = Math.sin(v * Math.PI) * 0.014;
      const pocketDrop = headlightPocketMask(x, z) * 0.085;
      const y = lerp(innerY, outerY, v * v) + archLift - pocketDrop;
      return [x, y, z];
    },
    side === -1
  );
}

/**
 * Builds the smooth inward-rolled circular wheel arch return lip & dark wheel well liner.
 */
export function buildWheelArchLipGeometry(
  side: -1 | 1,
  axleZ: number,
  depth = 0.17
): THREE.BufferGeometry {
  const cols = 38;
  const rows = 4;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const theta = Math.PI - u * Math.PI; // π (-Z rear) -> 0 (+Z front)
      const z = axleZ + Math.cos(theta) * CAR_DIMS.archRadius;
      const y = CAR_DIMS.axleY + Math.sin(theta) * CAR_DIMS.archRadius;
      const outerX = sideSurfaceX(z, y);
      const innerX = outerX - depth;
      const x = side * lerp(outerX, innerX, v);
      // Slight radial taper inward so arch lip softens cleanly
      const rShift = v * 0.008;
      return [
        x,
        y - Math.sin(theta) * rShift,
        z - Math.cos(theta) * rShift,
      ];
    },
    side === -1
  );
}

/**
 * Builds the smooth compound-curved front bonnet (hood) as a separate panel with
 * subtle center power-dome crown and slight forward nose roll.
 */
export function buildHoodGeometry(): THREE.BufferGeometry {
  const cols = 36;
  const rows = 32;
  const zRear = 0.88;
  const zFrontEdgeCenter = 2.13;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1; // -1..+1
      const ax = Math.abs(xNorm);
      // Front edge curves gracefully with nose planform
      const zFront = lerp(zFrontEdgeCenter, 1.98, Math.pow(ax, 2.0));
      const z = lerp(zRear, zFront, v);
      // Hood width tapers gracefully toward nose header
      const tLen = smoothstep(zRear, 2.06, z);
      const maxX = lerp(0.708, 0.54, tLen);
      const x = xNorm * maxX;
      // Subtle 3mm crown lift so hairline dark panel gap reads cleanly against fenders
      let y = hoodSurfaceY(xNorm, z) + 0.003;
      // Gentle rolled front lip diving into the grille header
      if (v > 0.88) {
        const lt = (v - 0.88) / 0.12;
        y -= lt * lt * 0.022;
      }
      // Depress outer front hood corners cleanly beneath headlight pocket
      y -= headlightPocketMask(x, z) * 0.078;
      return [x, y, z];
    },
    true // u=+X, v=+Z -> flip so normal points +Y upward!
  );
}

/**
 * Builds the smooth wraparound front bumper skin closing the nose from left flank
 * (+X/-X sideEndZ) across the rounded nose tip (z=2.24), with subtle sculpted contour
 * around the wide central cooling grille recess.
 */
export function buildFrontBumperGeometry(): THREE.BufferGeometry {
  const cols = 56;
  const rows = 20;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1; // -1..+1
      const ax = Math.abs(xNorm);
      const yTop = lerp(0.555, beltlineY(CAR_DIMS.sideEndZ), Math.pow(ax, 1.9));
      const yBot = lerp(0.160, rockerBottomY(CAR_DIMS.sideEndZ), Math.pow(ax, 1.8));
      const y = lerp(yBot, yTop, v);
      const sideW = sideSurfaceX(CAR_DIMS.sideEndZ, y);
      const x = xNorm * sideW;
      let z = frontCurveZ(xNorm, y);

      // Subtle sculpted forward lip framing lower chin spoiler
      if (v < 0.20) {
        z += (1 - v / 0.20) * 0.024 * (1 - ax * ax * 0.72);
      }

      // Smooth inward pocket recess where front cooling grille sits
      const grilleX = smoothstep(0.58, 0.42, ax);
      const grilleY = smoothstep(0.19, 0.25, y) * smoothstep(0.45, 0.39, y);
      z -= grilleX * grilleY * 0.068;

      // Subtle vertical bumper cheek air-curtain recesses on outer corners
      const cheekX = gauss(ax, 0.72, 0.08);
      const cheekY = smoothstep(0.20, 0.26, y) * smoothstep(0.42, 0.37, y);
      z -= cheekX * cheekY * 0.045;

      // Ensure corner edges match sideFlank seamlessly at ax=1
      const cornerBlend = smoothstep(0.84, 1.0, ax);
      z = lerp(z, frontCurveZ(xNorm, y), cornerBlend);

      return [x, y, z];
    },
    false // u=+X, v=+Y -> normal points +Z forward!
  );
}

/**
 * Smooth top bridge cap joining the front bumper top lip back cleanly into the
 * front fender corners and hood leading edge, with recessed headlight pockets.
 */
export function buildFrontNoseCapGeometry(): THREE.BufferGeometry {
  const cols = 52;
  const rows = 18;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      const yFront = lerp(0.555, beltlineY(CAR_DIMS.sideEndZ), Math.pow(ax, 1.9));
      const zFront = frontCurveZ(xNorm, yFront);
      const xFront = xNorm * sideSurfaceX(CAR_DIMS.sideEndZ, yFront);

      const zBack = lerp(1.94, 1.66, Math.pow(ax, 1.55));
      const yBack = lerp(hoodSurfaceY(xNorm, zBack), beltlineY(zBack), smoothstep(0.68, 1.0, ax));
      const xBack = xNorm * sideSurfaceX(zBack, yBack);

      const x = lerp(xBack, xFront, v);
      const z = lerp(zBack, zFront, v);
      const pocketDrop = headlightPocketMask(x, z) * 0.095;
      const y = lerp(yBack, yFront, v) + Math.sin(v * Math.PI) * 0.012 - pocketDrop;
      return [x, y, z];
    },
    true
  );
}

/**
 * Builds the smooth wraparound rear bumper fascia closing the tail smoothly.
 */
export function buildRearBumperGeometry(): THREE.BufferGeometry {
  const cols = 48;
  const rows = 20;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      const yTop = lerp(0.808, beltlineY(CAR_DIMS.sideStartZ), Math.pow(ax, 2.0));
      const yBot = lerp(0.215, rockerBottomY(CAR_DIMS.sideStartZ), Math.pow(ax, 1.9));
      const y = lerp(yBot, yTop, v);
      const sideW = sideSurfaceX(CAR_DIMS.sideStartZ, y);
      const x = xNorm * sideW;
      let z = rearCurveZ(xNorm, y);

      // Subtle recessed rear taillight trough band
      const trough = smoothstep(0.62, 0.655, y) * smoothstep(0.735, 0.70, y) * smoothstep(0.92, 0.78, ax);
      z += trough * 0.028;

      // Subtle lower diffuser undercut
      const diff = smoothstep(0.32, 0.25, y) * smoothstep(0.76, 0.60, ax);
      z += diff * 0.048;

      return [x, y, z];
    },
    true // flip so normal points -Z backward!
  );
}

/**
 * Builds the smooth rear deck/tailgate lid bridging the fastback glass base
 * seamlessly onto the rear bumper top edge (zero ducktail cavity!).
 */
export function buildRearDeckGeometry(): THREE.BufferGeometry {
  const cols = 34;
  const rows = 14;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      const yTopRear = lerp(0.808, beltlineY(CAR_DIMS.sideStartZ), Math.pow(ax, 2.0));
      const zRear = rearCurveZ(xNorm, yTopRear);
      const xRear = xNorm * sideSurfaceX(CAR_DIMS.sideStartZ, yTopRear);

      const zFront = -1.66;
      const xFront = xNorm * 0.68;
      const yFront = 0.838 + (1 - ax * ax) * 0.026;

      const x = lerp(xRear, xFront, v);
      const z = lerp(zRear, zFront, v);
      // Gentle integrated lip curvature without lifting a gap above the bumper edge
      const lip = Math.sin(v * Math.PI) * 0.014;
      const y = lerp(yTopRear, yFront, v) + lip;
      return [x, y, z];
    },
    true
  );
}

/**
 * Builds a smooth curved rear taillight fascia / LED bar hugging exact rearCurveZ().
 */
export function buildCurvedTailBandGeometry(
  halfXNorm: number,
  yCenter: number,
  halfHeight: number,
  zOutset: number,
  cols = 28
): THREE.BufferGeometry {
  return buildGridGeometry(
    cols,
    4,
    (u, v) => {
      const xNorm = lerp(-halfXNorm, halfXNorm, u);
      const y = lerp(yCenter - halfHeight, yCenter + halfHeight, v);
      const sideW = sideSurfaceX(CAR_DIMS.sideStartZ, y);
      const x = xNorm * sideW;
      // Match exact rear bumper surface minus trough offset + slight outset
      const ax = Math.abs(xNorm);
      const trough = smoothstep(0.62, 0.655, y) * smoothstep(0.735, 0.70, y) * smoothstep(0.92, 0.78, ax);
      const z = rearCurveZ(xNorm, y) + trough * 0.028 - zOutset;
      return [x, y, z];
    },
    true
  );
}

/**
 * Builds the smooth dark cowl trim strip closing the windshield-to-hood seam.
 */
export function buildWiperCowlGeometry(): THREE.BufferGeometry {
  const cols = 30;
  const rows = 4;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      const x = xNorm * lerp(0.74, 0.725, v);
      const z = lerp(0.96, 0.80, v) - ax * ax * 0.07;
      const y = lerp(hoodSurfaceY(xNorm, 0.90) - 0.014, beltlineY(0.84) + 0.025, v);
      return [x, y, z];
    },
    false
  );
}

/**
 * Builds a hairline curved vertical door shutline hugging sideSurfaceX(z, y).
 */
export function buildDoorShutlineGeometry(
  side: -1 | 1,
  zBottom: number,
  zTop: number
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const segs = 16;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = lerp(zBottom, zTop, t);
    const y = lerp(rockerBottomY(z) + 0.02, beltlineY(z) - 0.008, t);
    const x = side * (sideSurfaceX(z, y) + 0.003);
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 20, 0.0028, 6, false);
}

/**
 * Builds a curved sculpted clear polycarbonate headlight lens lying flush along
 * the exact undepressed fender contour over the recessed headlight pocket.
 */
export function buildHeadlightLensGeometry(side: -1 | 1, yOffset = 0, insetScale = 1): THREE.BufferGeometry {
  const cx = 0.62;
  const cz = 1.86;
  const angle = 0.42;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rx = 0.132 * insetScale;
  const rz = 0.228 * insetScale;

  const cols = 16;
  const rows = 20;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      // Polar-free elliptical mapping smoothly rounded around perimeter
      const lx = (u * 2 - 1) * rx;
      const maxLz = rz * Math.sqrt(Math.max(0.02, 1 - (lx / rx) * (lx / rx) * 0.96));
      const lz = (v * 2 - 1) * maxLz;

      const ax = cx + lx * ca - lz * sa;
      const z = cz + lx * sa + lz * ca;
      const x = side * ax;

      // Blend smoothly onto original undepressed shoulder/hood/nose contour!
      const xNorm = clamp(ax / Math.max(0.55, sideSurfaceX(z, 0.65)), 0, 1);
      const baseY = lerp(hoodSurfaceY(xNorm, z), beltlineY(z), smoothstep(0.76, 1.0, xNorm));
      const dome = Math.max(0, 1 - Math.hypot(lx / rx, lz / rz)) * 0.012;
      return [x, baseY + yOffset + dome, z];
    },
    side === 1 // check: u goes along localX, v along localZ -> handle both sides cleanly
  );
}

/**
 * Builds the smooth compound-curved roof panel & panoramic glass center.
 */
export function buildRoofPanelGeometry(inset = 0): THREE.BufferGeometry {
  const cols = 24;
  const rows = 20;
  const zRear = -0.82;
  const zFront = 0.26;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const z = lerp(zRear, zFront, v);
      const hw = Math.max(0.1, roofHalfWidth(z) - inset);
      const x = xNorm * hw;
      const cY = roofCenterY(z);
      const eY = roofEdgeY(z);
      const y = lerp(cY, eY, xNorm * xNorm);
      return [x, y, z];
    },
    true
  );
}

/**
 * Builds the smooth curved wraparound front windshield glass following exact
 * cowl base (z=0.92) up to roof header (z=0.26).
 */
export function buildWindshieldGeometry(): THREE.BufferGeometry {
  const cols = 28;
  const rows = 14;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      // Cowl curves slightly forward in center, A-pillars rake smoothly backward
      const zBase = lerp(0.95, 0.84, ax * ax);
      const zTop = lerp(0.28, 0.22, ax * ax);
      const z = lerp(zBase, zTop, v);
      const hwBase = 0.725;
      const hwTop = roofHalfWidth(0.26);
      const x = xNorm * lerp(hwBase, hwTop, v);
      const yBase = hoodSurfaceY(xNorm, 0.92) - 0.008;
      const yTop = lerp(roofCenterY(0.26), roofEdgeY(0.26), ax * ax) - 0.004;
      const y = lerp(yBase, yTop, v) + Math.sin(v * Math.PI) * 0.014;
      return [x, y, z];
    },
    false // v goes backward (-Z), u goes +X -> u×(-z) = +Y upward!
  );
}

/**
 * Builds the smooth compound-curved rear fastback hatch glass.
 */
export function buildRearGlassGeometry(): THREE.BufferGeometry {
  const cols = 24;
  const rows = 16;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const xNorm = u * 2 - 1;
      const ax = Math.abs(xNorm);
      const zTop = lerp(-0.80, -0.76, ax * ax);
      const zBot = lerp(-1.72, -1.62, ax * ax);
      const z = lerp(zBot, zTop, v);
      const hwBot = 0.61;
      const hwTop = roofHalfWidth(-0.82) - 0.02;
      const x = xNorm * lerp(hwBot, hwTop, v);
      const yBot = 0.848 + (1 - ax * ax) * 0.025;
      const yTop = lerp(roofCenterY(-0.82), roofEdgeY(-0.82), ax * ax) - 0.004;
      const y = lerp(yBot, yTop, v) + Math.sin(v * Math.PI) * 0.012;
      return [x, y, z];
    },
    true
  );
}

/**
 * Builds the smooth sculpted side Daylight Opening (DLO) greenhouse glass & surround
 * tapering cleanly from front A-pillar back to the teardrop C-pillar kink.
 */
export function buildSideWindowGeometry(side: -1 | 1, inset = 0): THREE.BufferGeometry {
  const cols = 28;
  const rows = 10;
  const zBack = -1.24;
  const zFront = 0.82;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const z = lerp(zBack, zFront, u);
      // Lower sill follows beltline cleanly
      const yBot = beltlineY(z) + 0.032 + inset * 0.4;
      // Upper DLO arch tapers smoothly down into front A-pillar & rear teardrop point
      let yTop = roofEdgeY(z) - 0.036 - inset * 0.6;
      // Teardrop pinch at rear corner & front A-pillar corner
      const rearPinch = smoothstep(-0.78, -1.24, z);
      const frontPinch = smoothstep(0.45, 0.82, z);
      yTop = Math.max(yBot + 0.015, yTop - rearPinch * 0.14 - frontPinch * 0.08);

      const y = lerp(yBot, yTop, v);
      const xBot = sideSurfaceX(z, yBot) - 0.145;
      const xTop = roofHalfWidth(z) - 0.008;
      // Smooth curved automotive tumblehome bulge outward slightly
      const x = side * (lerp(xBot, xTop, v) + Math.sin(v * Math.PI) * 0.022 + (inset === 0 ? 0.002 : -0.004));
      return [x, y, z];
    },
    side === 1
  );
}

/**
 * Builds the smooth painted A-pillar / roof rail / muscular C-pillar arch framing
 * the side window greenhouse cleanly.
 */
export function buildGreenhousePillarGeometry(side: -1 | 1): THREE.BufferGeometry {
  const cols = 38;
  const rows = 8;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      const z = lerp(-1.72, 0.94, u);
      const yRailOuter = roofEdgeY(z);
      const xRailOuter = roofHalfWidth(z);
      const yInner = yRailOuter + 0.008;
      const xInner = Math.max(0.1, xRailOuter - 0.085);

      const x = side * lerp(xInner, xRailOuter, v);
      const y = lerp(yInner, yRailOuter, v) + Math.sin(v * Math.PI) * 0.012;
      return [x, y, z];
    },
    side === -1
  );
}

/**
 * Builds a sleek, curved, swept-back C-pillar haunch fairing merging the rear roof
 * smoothly into the muscular rear quarter shoulder deck behind the side glass.
 */
export function buildCPillarSailGeometry(side: -1 | 1): THREE.BufferGeometry {
  const cols = 18;
  const rows = 12;

  return buildGridGeometry(
    cols,
    rows,
    (u, v) => {
      // Front edge follows the curved rear edge of the teardrop side window cleanly
      const zFrontEdge = lerp(-1.23, -0.78, Math.pow(v, 0.85));
      const zRearEdge = lerp(-1.74, -1.36, v);
      const z = lerp(zRearEdge, zFrontEdge, u);
      const yTop = roofEdgeY(z);
      const xTop = roofHalfWidth(z);
      const yBot = beltlineY(z) + 0.024;
      const xBot = sideSurfaceX(z, yBot) - 0.065;
      const y = lerp(yBot, yTop, v);
      const x = side * (lerp(xBot, xTop, v) + Math.sin(v * Math.PI) * 0.02);
      return [x, y, z];
    },
    side === 1
  );
}
