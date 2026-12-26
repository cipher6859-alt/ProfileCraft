import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CarConfig, CarFinish } from '../../../types/reality';
import {
  beltlineY,
  buildCPillarSailGeometry,
  buildCurvedTailBandGeometry,
  buildDoorShutlineGeometry,
  buildFrontBumperGeometry,
  buildFrontNoseCapGeometry,
  buildGreenhousePillarGeometry,
  buildHeadlightLensGeometry,
  buildHoodGeometry,
  buildRearBumperGeometry,
  buildRearDeckGeometry,
  buildRearGlassGeometry,
  buildRoofPanelGeometry,
  buildShoulderDeckGeometry,
  buildSideFlankGeometry,
  buildSideWindowGeometry,
  buildWheelArchLipGeometry,
  buildWindshieldGeometry,
  buildWiperCowlGeometry,
  CAR_DIMS,
  frontCurveZ,
  hoodSurfaceY,
  rearCurveZ,
  sideSurfaceX,
} from './carGeometry';
import { createAutomotiveTextures } from './carTextures';
import { CarWheel, createWheelGeometries } from './CarWheel';

interface CarModelProps {
  config: CarConfig;
  position?: [number, number, number];
}

function getPaintProps(finish: CarFinish) {
  if (finish === 'matte') {
    return {
      metalness: 0.32,
      roughness: 0.56,
      clearcoat: 0.12,
      clearcoatRoughness: 0.52,
      envMapIntensity: 0.72,
    };
  }
  if (finish === 'satin') {
    return {
      metalness: 0.52,
      roughness: 0.32,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.95,
    };
  }
  // Premium automotive basecoat + high-gloss clearcoat
  return {
    metalness: 0.48,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.055,
    envMapIntensity: 1.25,
  };
}

/**
 * Recessed multi-element luxury automotive headlight assembly inspired by
 * modern grand-tourer optics: dark housing bucket, ribbed metallic reflector,
 * dual projector barrels with chrome shrouds, sweeping LED J-blade DRL ribbon,
 * and curved clear polycarbonate outer glass lens catching studio reflections.
 */
function HeadlightAssembly({
  side,
  on,
  textures,
}: {
  side: -1 | 1;
  on: boolean;
  textures: ReturnType<typeof createAutomotiveTextures>;
}) {
  const parts = useMemo(() => {
    // Dark recessed reflector bowl tucked inside carved fender pocket
    const housingGeo = buildHeadlightLensGeometry(side, -0.048, 0.98);
    // Subtle dark outer perimeter gasket hugging undepressed fender rim
    const gasketGeo = buildHeadlightLensGeometry(side, -0.004, 1.04);
    // Curved clear polycarbonate outer glass lens flush with original fender contour
    const lensGeo = buildHeadlightLensGeometry(side, 0.006, 1.0);

    // Compute exact surface position helper aligned with headlightPocketMask center
    const cx = 0.62;
    const cz = 1.86;
    const angle = 0.42;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const toWorld = (lx: number, lz: number, yOff: number) => {
      const ax = cx + lx * ca - lz * sa;
      const z = cz + lx * sa + lz * ca;
      const xNorm = Math.min(1, Math.max(0, ax / Math.max(0.55, sideSurfaceX(z, 0.65))));
      const baseY =
        hoodSurfaceY(xNorm, z) * (1 - Math.max(0, Math.min(1, (xNorm - 0.76) / 0.24))) +
        beltlineY(z) * Math.max(0, Math.min(1, (xNorm - 0.76) / 0.24));
      return new THREE.Vector3(side * ax, baseY + yOff, z);
    };

    // Crisp sweeping J-blade DRL ribbon hugging the inner/lower headlight contour
    const drlCurve = new THREE.CatmullRomCurve3([
      toWorld(-0.095, 0.13, -0.018),
      toWorld(-0.025, 0.185, -0.018),
      toWorld(0.055, 0.145, -0.016),
      toWorld(0.088, 0.015, -0.015),
      toWorld(0.075, -0.145, -0.014),
    ]);
    const drlGeo = new THREE.TubeGeometry(drlCurve, 28, 0.0075, 10, false);

    // Two internal projector barrel anchors following the exact headlight sweep
    const projA = toWorld(-0.022, 0.065, -0.018);
    const projB = toWorld(-0.012, -0.065, -0.015);

    return { housingGeo, gasketGeo, lensGeo, drlGeo, projA, projB };
  }, [side]);

  useEffect(() => {
    return () => {
      parts.housingGeo.dispose();
      parts.gasketGeo.dispose();
      parts.lensGeo.dispose();
      parts.drlGeo.dispose();
    };
  }, [parts]);

  return (
    <group name={`headlight-${side > 0 ? 'right' : 'left'}`}>
      {/* Dark recessed reflector bucket with micro-prism bump detail */}
      <mesh geometry={parts.housingGeo}>
        <meshStandardMaterial
          color="#13161D"
          roughness={0.28}
          metalness={0.85}
          bumpMap={textures.headlightReflectorBump}
          bumpScale={0.006}
        />
      </mesh>

      {/* Dual internal projector barrels with satin chrome shrouds & convex optical glass */}
      {[parts.projA, parts.projB].map((p, i) => (
        <group
          key={i}
          position={[p.x, p.y, p.z]}
          rotation={[0.32, side * 0.24, 0]}
        >
          {/* Dark matte shroud collar */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.042, 0.048, 24]} />
            <meshStandardMaterial color="#1B1F27" roughness={0.34} metalness={0.82} />
          </mesh>
          {/* Bright satin chrome projector bezel ring */}
          <mesh position={[0, 0, 0.025]}>
            <torusGeometry args={[0.031, 0.005, 12, 24]} />
            <meshStandardMaterial color="#E0E4EC" roughness={0.14} metalness={0.96} />
          </mesh>
          {/* Optical convex projector glass lens */}
          <mesh position={[0, 0, 0.02]} scale={[1, 1, 0.65]}>
            <sphereGeometry args={[0.027, 18, 14]} />
            <meshPhysicalMaterial
              color={on ? '#F0F6FF' : '#8C9AB2'}
              emissive={on ? '#DCEBFF' : '#000000'}
              emissiveIntensity={on ? 1.65 : 0}
              roughness={0.05}
              metalness={0.1}
              clearcoat={1}
              reflectivity={1}
            />
          </mesh>
        </group>
      ))}

      {/* Sweeping white LED J-blade DRL light guide */}
      <mesh geometry={parts.drlGeo}>
        <meshStandardMaterial
          color={on ? '#FAFBFD' : '#8A92A0'}
          emissive={on ? '#E6F0FF' : '#000000'}
          emissiveIntensity={on ? 1.9 : 0}
          roughness={0.16}
          metalness={0.15}
        />
      </mesh>

      {/* Subtle smoked rubber perimeter gasket seating flush into painted fender edge */}
      <mesh geometry={parts.gasketGeo}>
        <meshStandardMaterial
          color="#0F1116"
          roughness={0.4}
          metalness={0.25}
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Curved clear polycarbonate outer glass lens catching crisp studio reflections */}
      <mesh geometry={parts.lensGeo}>
        <meshPhysicalMaterial
          color="#EDF3FF"
          transparent
          opacity={0.26}
          roughness={0.025}
          metalness={0.08}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          reflectivity={1.0}
          ior={1.52}
          envMapIntensity={2.1}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Dark luxury interior silhouette visible subtly through the tinted automotive glass
 * so windows show real cabin depth instead of reading as flat black polygons.
 */
function CockpitInterior() {
  return (
    <group name="cockpit-interior">
      {/* Dark charcoal cabin floor tub */}
      <mesh position={[0, 0.36, -0.35]}>
        <boxGeometry args={[1.32, 0.32, 2.0]} />
        <meshStandardMaterial color="#111317" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Sculpted curved dashboard cowl */}
      <mesh position={[0, 0.78, 0.56]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[1.26, 0.22, 0.44]} />
        <meshStandardMaterial color="#181B21" roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Subtle instrument cluster hood (driver side) */}
      <mesh position={[-0.31, 0.88, 0.49]} rotation={[0.08, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.13, 0.18, 20]} />
        <meshStandardMaterial color="#14171D" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Center console tunnel */}
      <mesh position={[0, 0.62, -0.05]}>
        <boxGeometry args={[0.24, 0.28, 1.38]} />
        <meshStandardMaterial color="#16191F" roughness={0.84} metalness={0.06} />
      </mesh>

      {/* Steering wheel rim (left-hand drive) */}
      <group position={[-0.31, 0.84, 0.28]} rotation={[-0.34, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.145, 0.017, 12, 28]} />
          <meshStandardMaterial color="#1C1F25" roughness={0.68} metalness={0.15} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.026, 0.26, 0.016]} />
          <meshStandardMaterial color="#30343E" roughness={0.35} metalness={0.75} />
        </mesh>
      </group>

      {/* Dual sculpted sport bucket seats with headrests */}
      {[-0.32, 0.32].map((x) => (
        <group key={`seat-${x}`} position={[x, 0.68, -0.24]}>
          <mesh position={[0, -0.1, 0.16]}>
            <boxGeometry args={[0.42, 0.14, 0.44]} />
            <meshStandardMaterial color="#1B1E25" roughness={0.85} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.16, -0.08]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.38, 0.56, 0.14]} />
            <meshStandardMaterial color="#1D2028" roughness={0.84} metalness={0.04} />
          </mesh>
          {/* Integrated headrest */}
          <mesh position={[0, 0.44, -0.15]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[0.18, 0.18, 0.1]} />
            <meshStandardMaterial color="#20242D" roughness={0.82} metalness={0.04} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Refined real-world luxury grand-touring sports coupe built from continuous
 * compound-curved parametric lofted panels, shared analytical surface curves,
 * circular wheel-arch cutouts, OEM twin-five-spoke forged alloy wheels,
 * recessed multi-element headlights, reflective tinted automotive glass over
 * a darkened cockpit, and metallic flake clearcoat PBR paint.
 */
export function CarModel({ config, position = [0, 0.06, 0] }: CarModelProps) {
  const paintProps = getPaintProps(config.finish);

  const textures = useMemo(() => createAutomotiveTextures(), []);
  const wheelGeos = useMemo(() => createWheelGeometries(), []);

  const geos = useMemo(() => {
    const flankL = buildSideFlankGeometry(-1);
    const flankR = buildSideFlankGeometry(1);
    const shoulderL = buildShoulderDeckGeometry(-1);
    const shoulderR = buildShoulderDeckGeometry(1);
    const archFL = buildWheelArchLipGeometry(-1, CAR_DIMS.frontAxleZ);
    const archFR = buildWheelArchLipGeometry(1, CAR_DIMS.frontAxleZ);
    const archRL = buildWheelArchLipGeometry(-1, CAR_DIMS.rearAxleZ);
    const archRR = buildWheelArchLipGeometry(1, CAR_DIMS.rearAxleZ);
    const hood = buildHoodGeometry();
    const frontBumper = buildFrontBumperGeometry();
    const frontNoseCap = buildFrontNoseCapGeometry();
    const rearBumper = buildRearBumperGeometry();
    const rearDeck = buildRearDeckGeometry();
    const roofBase = buildRoofPanelGeometry(0);
    const roofGlass = buildRoofPanelGeometry(0.06);
    const windshield = buildWindshieldGeometry();
    const rearGlass = buildRearGlassGeometry();
    const sideGlassL = buildSideWindowGeometry(-1, 0);
    const sideGlassR = buildSideWindowGeometry(1, 0);
    const sideTrimL = buildSideWindowGeometry(-1, -0.016);
    const sideTrimR = buildSideWindowGeometry(1, -0.016);
    const railL = buildGreenhousePillarGeometry(-1);
    const railR = buildGreenhousePillarGeometry(1);
    const cPillarL = buildCPillarSailGeometry(-1);
    const cPillarR = buildCPillarSailGeometry(1);
    const wiperCowl = buildWiperCowlGeometry();
    const tailHousing = buildCurvedTailBandGeometry(0.82, 0.678, 0.042, 0.008, 32);
    const tailCenterStrip = buildCurvedTailBandGeometry(0.76, 0.678, 0.008, 0.015, 32);
    const seamFL = buildDoorShutlineGeometry(-1, 0.84, 0.82);
    const seamFR = buildDoorShutlineGeometry(1, 0.84, 0.82);
    const seamRL = buildDoorShutlineGeometry(-1, -0.60, -0.44);
    const seamRR = buildDoorShutlineGeometry(1, -0.60, -0.44);

    // Sleek rounded trapezoidal front bumper corner air-curtain intake
    const acShape = new THREE.Shape();
    acShape.moveTo(-0.068, -0.072);
    acShape.quadraticCurveTo(-0.088, 0.0, -0.062, 0.076);
    acShape.lineTo(0.056, 0.068);
    acShape.quadraticCurveTo(0.082, 0.0, 0.062, -0.066);
    acShape.closePath();
    const airCurtainGeo = new THREE.ExtrudeGeometry(acShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 12,
    });
    airCurtainGeo.translate(0, 0, -0.016);

    // Sculpted curved front lip chin spoiler
    const lipShape = new THREE.Shape();
    lipShape.moveTo(-0.78, 1.98);
    lipShape.quadraticCurveTo(-0.74, 2.20, -0.45, 2.26);
    lipShape.quadraticCurveTo(0, 2.30, 0.45, 2.26);
    lipShape.quadraticCurveTo(0.74, 2.20, 0.78, 1.98);
    lipShape.lineTo(0.68, 1.92);
    lipShape.lineTo(-0.68, 1.92);
    lipShape.closePath();
    const frontLip = new THREE.ExtrudeGeometry(lipShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 24,
    });
    frontLip.rotateX(Math.PI / 2);

    // Hexagonal-oval front cooling grille silhouette
    const grilleShape = new THREE.Shape();
    grilleShape.moveTo(-0.36, -0.095);
    grilleShape.quadraticCurveTo(-0.46, -0.09, -0.47, 0.01);
    grilleShape.quadraticCurveTo(-0.46, 0.105, -0.34, 0.112);
    grilleShape.quadraticCurveTo(0, 0.125, 0.34, 0.112);
    grilleShape.quadraticCurveTo(0.46, 0.105, 0.47, 0.01);
    grilleShape.quadraticCurveTo(0.46, -0.09, 0.36, -0.095);
    grilleShape.closePath();
    const grilleGeo = new THREE.ExtrudeGeometry(grilleShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 20,
    });
    grilleGeo.translate(0, 0, -0.02);

    // Sleek beveled aero wing mirror cap
    const mirrorShape = new THREE.Shape();
    mirrorShape.moveTo(-0.088, -0.028);
    mirrorShape.quadraticCurveTo(-0.098, 0.036, -0.01, 0.045);
    mirrorShape.quadraticCurveTo(0.08, 0.038, 0.092, -0.014);
    mirrorShape.quadraticCurveTo(0.06, -0.038, -0.088, -0.028);
    mirrorShape.closePath();
    const mirrorGeo = new THREE.ExtrudeGeometry(mirrorShape, {
      depth: 0.092,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.01,
      bevelSegments: 4,
      curveSegments: 16,
    });
    mirrorGeo.translate(0, 0, -0.046);

    return {
      flankL,
      flankR,
      shoulderL,
      shoulderR,
      archFL,
      archFR,
      archRL,
      archRR,
      hood,
      frontBumper,
      frontNoseCap,
      rearBumper,
      rearDeck,
      roofBase,
      roofGlass,
      windshield,
      rearGlass,
      sideGlassL,
      sideGlassR,
      sideTrimL,
      sideTrimR,
      railL,
      railR,
      cPillarL,
      cPillarR,
      wiperCowl,
      tailHousing,
      tailCenterStrip,
      seamFL,
      seamFR,
      seamRL,
      seamRR,
      airCurtainGeo,
      frontLip,
      grilleGeo,
      mirrorGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.dispose();
      wheelGeos.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [textures, wheelGeos, geos]);

  const paintMaterialProps = {
    color: config.paint,
    normalMap: textures.paintFlakeNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    ...paintProps,
  };

  const automotiveGlassMaterial = (
    <meshPhysicalMaterial
      color="#152024"
      transparent
      opacity={0.76}
      roughness={0.04}
      metalness={0.14}
      clearcoat={1.0}
      clearcoatRoughness={0.02}
      reflectivity={1.0}
      ior={1.52}
      envMapIntensity={1.65}
    />
  );

  const glossBlackTrim = (
    <meshPhysicalMaterial
      color="#0E1014"
      roughness={0.14}
      metalness={0.45}
      clearcoat={0.95}
      clearcoatRoughness={0.08}
      envMapIntensity={1.15}
    />
  );

  const wheelPositions: Array<{ pos: [number, number, number]; side: -1 | 1; isFront: boolean }> = [
    { pos: [-CAR_DIMS.frontWheelX, CAR_DIMS.axleY, CAR_DIMS.frontAxleZ], side: -1, isFront: true },
    { pos: [CAR_DIMS.frontWheelX, CAR_DIMS.axleY, CAR_DIMS.frontAxleZ], side: 1, isFront: true },
    { pos: [-CAR_DIMS.rearWheelX, CAR_DIMS.axleY, CAR_DIMS.rearAxleZ], side: -1, isFront: false },
    { pos: [CAR_DIMS.rearWheelX, CAR_DIMS.axleY, CAR_DIMS.rearAxleZ], side: 1, isFront: false },
  ];

  // Computed exact anchor coordinates from shared analytic curves
  const mirrorY = beltlineY(0.56) + 0.055;
  const mirrorX = sideSurfaceX(0.56, beltlineY(0.56)) + 0.05;
  const handleY = beltlineY(-0.24) - 0.145;
  const handleX = sideSurfaceX(-0.24, handleY) + 0.004;
  const gillZ = 0.72;
  const gillY = 0.56;
  const gillX = sideSurfaceX(gillZ, gillY) + 0.003;

  return (
    <group position={position} name="sports-car-root">
      {/* === 1. DARK RECESSED CHASSIS TUB & UNDERBODY === */}
      <mesh position={[0, 0.27, -0.02]} receiveShadow castShadow>
        <boxGeometry args={[1.38, 0.24, 3.86]} />
        <meshStandardMaterial color="#0A0B0E" roughness={0.9} metalness={0.12} />
      </mesh>
      {/* Inner wheel-well dark liners blocking light leaks */}
      {[CAR_DIMS.frontAxleZ, CAR_DIMS.rearAxleZ].map((az) =>
        [-0.70, 0.70].map((wx) => (
          <mesh key={`liner-${az}-${wx}`} position={[wx, CAR_DIMS.axleY + 0.01, az]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.378, 0.378, 0.32, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#08090C" roughness={0.95} metalness={0.05} side={THREE.BackSide} />
          </mesh>
        ))
      )}

      {/* === 2. CONTINUOUS LOFTED AUTOMOTIVE BODY PANELS === */}
      <mesh geometry={geos.flankL} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.flankR} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.shoulderL} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.shoulderR} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>

      {/* Inward-rolled circular wheel arch lips */}
      {[geos.archFL, geos.archFR, geos.archRL, geos.archRR].map((archGeo, idx) => (
        <mesh key={`arch-${idx}`} geometry={archGeo} receiveShadow>
          <meshPhysicalMaterial {...paintMaterialProps} />
        </mesh>
      ))}

      {/* Separate sculpted front bonnet (hood) panel */}
      <mesh geometry={geos.hood} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>

      {/* Wraparound sculpted front bumper & upper nose bridge */}
      <mesh geometry={geos.frontBumper} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.frontNoseCap} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>

      {/* Wraparound sculpted rear bumper & rear deck tailgate */}
      <mesh geometry={geos.rearBumper} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.rearDeck} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>

      {/* Painted roof side rails & muscular swept C-pillar sails */}
      <mesh geometry={geos.roofBase} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.railL} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.railR} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.cPillarL} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>
      <mesh geometry={geos.cPillarR} castShadow receiveShadow>
        <meshPhysicalMaterial {...paintMaterialProps} />
      </mesh>

      {/* Gloss black panoramic roof glass panel inset cleanly inside roof rails */}
      <mesh geometry={geos.roofGlass} position={[0, 0.004, 0]}>
        {glossBlackTrim}
      </mesh>

      {/* === 3. DARK INTERIOR COCKPIT & AUTOMOTIVE GLASSHOUSE === */}
      <CockpitInterior />

      {/* Gloss-black window surround trim slightly proud/behind glass */}
      <mesh geometry={geos.sideTrimL}>{glossBlackTrim}</mesh>
      <mesh geometry={geos.sideTrimR}>{glossBlackTrim}</mesh>

      {/* Dark windshield wiper cowl sealing hood rear edge cleanly to windshield & A-pillars */}
      <mesh geometry={geos.wiperCowl}>
        <meshStandardMaterial color="#101216" roughness={0.62} metalness={0.25} />
      </mesh>

      {/* Curved tinted automotive glass catching realistic studio reflections */}
      <mesh geometry={geos.windshield}>{automotiveGlassMaterial}</mesh>
      <mesh geometry={geos.rearGlass}>{automotiveGlassMaterial}</mesh>
      <mesh geometry={geos.sideGlassL}>{automotiveGlassMaterial}</mesh>
      <mesh geometry={geos.sideGlassR}>{automotiveGlassMaterial}</mesh>

      {/* Subtle gloss-black B-pillar divider behind side glass */}
      {[-0.648, 0.648].map((x) => (
        <mesh key={`bpillar-${x}`} position={[x, 1.03, -0.22]} rotation={[0.04, 0, x > 0 ? 0.34 : -0.34]}>
          <boxGeometry args={[0.024, 0.38, 0.085]} />
          {glossBlackTrim}
        </mesh>
      ))}

      {/* === 4. SUBTLE BONNET EXTRACTOR VENTS === */}
      {[-0.27, 0.27].map((x) => {
        const vz = 1.46;
        const vy = hoodSurfaceY(x / 0.62, vz) + 0.006;
        return (
          <group key={`bvent-${x}`} position={[x, vy, vz]} rotation={[0.14, x > 0 ? 0.1 : -0.1, 0]}>
            <mesh>
              <boxGeometry args={[0.135, 0.008, 0.28]} />
              <meshStandardMaterial color="#111318" roughness={0.55} metalness={0.35} />
            </mesh>
            {[-0.08, -0.025, 0.03, 0.085].map((dz) => (
              <mesh key={dz} position={[0, 0.005, dz]}>
                <boxGeometry args={[0.118, 0.004, 0.016]} />
                <meshStandardMaterial color="#2C3038" roughness={0.32} metalness={0.78} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* === 5. FRONT GRILLE, SIDE AIR CURTAINS & LOWER CHIN LIP === */}
      {/* Integrated lower front chin lip */}
      <mesh geometry={geos.frontLip} position={[0, 0.162, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#14161B" roughness={0.42} metalness={0.38} />
      </mesh>

      {/* Recessed hexagonal-oval honeycomb front grille tucked cleanly inside nose opening */}
      <group position={[0, 0.325, frontCurveZ(0, 0.325) - 0.044]}>
        {/* Satin gunmetal perimeter surround */}
        <mesh geometry={geos.grilleGeo} scale={[1.02, 1.05, 0.72]}>
          <meshStandardMaterial color="#2D313A" roughness={0.28} metalness={0.82} />
        </mesh>
        {/* Hexagonal honeycomb mesh face */}
        <mesh geometry={geos.grilleGeo} position={[0, 0, 0.006]} scale={[0.97, 0.97, 0.65]}>
          <meshStandardMaterial
            map={textures.grilleMap}
            bumpMap={textures.grilleBump}
            bumpScale={0.008}
            roughness={0.52}
            metalness={0.48}
          />
        </mesh>
        {/* Gloss horizontal crash bar across center of grille */}
        <mesh position={[0, 0.012, 0.022]}>
          <boxGeometry args={[0.84, 0.038, 0.018]} />
          {glossBlackTrim}
        </mesh>
        {/* Subtle neutral brushed silver horizontal accent strip */}
        <mesh position={[0, 0.012, 0.032]}>
          <boxGeometry args={[0.78, 0.007, 0.005]} />
          <meshStandardMaterial color="#B8BEC9" roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* Sculpted rounded outer front bumper air-curtain intakes */}
      {[-0.635, 0.635].map((x) => {
        const iz = frontCurveZ(0.73, 0.32) - 0.036;
        return (
          <group key={`ac-${x}`} position={[x, 0.312, iz]} rotation={[0, x > 0 ? 0.42 : -0.42, 0]}>
            <mesh geometry={geos.airCurtainGeo} scale={[x > 0 ? 1 : -1, 1, 1]}>
              <meshStandardMaterial
                map={textures.grilleMap}
                bumpMap={textures.grilleBump}
                bumpScale={0.006}
                roughness={0.58}
                metalness={0.42}
              />
            </mesh>
            {/* Subtle sculpted dark vertical splitter blade */}
            <mesh position={[x > 0 ? -0.024 : 0.024, 0, 0.016]} rotation={[0, 0, x > 0 ? -0.08 : 0.08]}>
              <boxGeometry args={[0.016, 0.128, 0.016]} />
              <meshStandardMaterial color="#252932" roughness={0.38} metalness={0.55} />
            </mesh>
          </group>
        );
      })}

      {/* === 6. RECESSED MULTI-ELEMENT HEADLIGHTS === */}
      <HeadlightAssembly side={-1} on={config.headlightsOn} textures={textures} />
      <HeadlightAssembly side={1} on={config.headlightsOn} textures={textures} />

      {/* === 7. SIDE GILLS, ROCKER SKIRTS, MIRRORS & DOOR HANDLES === */}
      {/* Front fender horizontal side air gills with satin chrome fin (luxury GT cue) */}
      {[-1, 1].map((s) => (
        <group key={`gill-${s}`} position={[s * gillX, gillY, gillZ]}>
          <mesh>
            <boxGeometry args={[0.016, 0.058, 0.24]} />
            <meshStandardMaterial color="#101216" roughness={0.62} metalness={0.35} />
          </mesh>
          <mesh position={[s * 0.009, 0.004, 0.01]}>
            <boxGeometry args={[0.008, 0.012, 0.22]} />
            <meshStandardMaterial color="#C0C5CF" roughness={0.2} metalness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Lower dark satin rocker sill blades running cleanly between wheel arches */}
      {[-0.868, 0.868].map((x) => (
        <mesh key={`rocker-${x}`} position={[x, 0.146, -0.01]} castShadow>
          <boxGeometry args={[0.085, 0.032, 1.82]} />
          <meshStandardMaterial color="#15171D" roughness={0.44} metalness={0.35} />
        </mesh>
      ))}

      {/* Curved hairline door shutlines hugging sideSurfaceX() from rocker to beltline */}
      {[geos.seamFL, geos.seamFR, geos.seamRL, geos.seamRR].map((seamGeo, idx) => (
        <mesh key={`seam-${idx}`} geometry={seamGeo}>
          <meshStandardMaterial color="#0A0B0E" roughness={0.85} metalness={0.08} />
        </mesh>
      ))}

      {/* Flush sculpted body-color door handles */}
      {[-1, 1].map((s) => (
        <group key={`handle-${s}`} position={[s * handleX, handleY, -0.24]}>
          <mesh>
            <boxGeometry args={[0.012, 0.026, 0.165]} />
            <meshStandardMaterial color="#0F1115" roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh position={[s * 0.006, 0, 0]}>
            <boxGeometry args={[0.012, 0.018, 0.145]} />
            <meshPhysicalMaterial {...paintMaterialProps} />
          </mesh>
        </group>
      ))}

      {/* Sleek beveled aero side mirrors */}
      {[-1, 1].map((s) => (
        <group key={`mirror-${s}`} position={[s * mirrorX, mirrorY, 0.54]}>
          {/* Dark gloss lower stalk */}
          <mesh position={[s * -0.075, -0.036, 0.01]} rotation={[0, 0, s * 0.42]}>
            <boxGeometry args={[0.14, 0.026, 0.056]} />
            {glossBlackTrim}
          </mesh>
          {/* Painted upper sculpted mirror cap */}
          <mesh geometry={geos.mirrorGeo} scale={[s, 1, 1]} castShadow>
            <meshPhysicalMaterial {...paintMaterialProps} />
          </mesh>
          {/* Rear-facing real reflective mirror glass */}
          <mesh position={[0, 0, -0.062]}>
            <planeGeometry args={[0.135, 0.055]} />
            <meshStandardMaterial color="#DCE4F0" roughness={0.04} metalness={0.96} />
          </mesh>
        </group>
      ))}

      {/* === 8. CURVED REAR TAILLIGHTS, DIFFUSER & EXHAUSTS (ZERO UNDERGLOW!) === */}
      {/* Dark smoked full-width curved tail fascia housing hugging exact rearCurveZ() */}
      <mesh geometry={geos.tailHousing}>
        <meshPhysicalMaterial
          color="#110E12"
          roughness={0.08}
          metalness={0.35}
          clearcoat={1}
          clearcoatRoughness={0.03}
        />
      </mesh>
      {/* Continuous curved crimson LED tail signature following exact tail contour */}
      <mesh geometry={geos.tailCenterStrip}>
        <meshStandardMaterial
          color={config.headlightsOn ? '#D92638' : '#42161C'}
          emissive={config.headlightsOn ? '#E02038' : '#000000'}
          emissiveIntensity={config.headlightsOn ? 1.35 : 0}
          roughness={0.18}
        />
      </mesh>

      {/* Understated sculpted rear diffuser valance + quad brushed stainless exhaust tips */}
      <group position={[0, 0.255, rearCurveZ(0, 0.255) + 0.075]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.48, 0.145, 0.18]} />
          <meshStandardMaterial color="#14161B" roughness={0.46} metalness={0.38} />
        </mesh>
        {[-0.42, -0.14, 0.14, 0.42].map((x) => (
          <mesh key={`dfin-${x}`} position={[x, -0.01, -0.092]}>
            <boxGeometry args={[0.02, 0.125, 0.09]} />
            <meshStandardMaterial color="#1E2129" roughness={0.38} metalness={0.55} />
          </mesh>
        ))}
        {[-0.58, -0.47, 0.47, 0.58].map((x) => (
          <group key={`ex-${x}`} position={[x, 0.018, -0.096]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.036, 0.036, 0.09, 24, 1, true]} />
              <meshStandardMaterial color="#C0C5CF" roughness={0.18} metalness={0.96} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.03, 20]} />
              <meshStandardMaterial color="#0A0B0E" roughness={0.9} metalness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Optional sculpted rear aero wing (off by default for clean luxury GT silhouette) */}
      {config.spoiler && (
        <group position={[0, 0.94, -1.94]}>
          {[-0.40, 0.40].map((x) => (
            <mesh key={`pylon-${x}`} position={[x, -0.08, 0.04]} rotation={[0.26, 0, 0]} castShadow>
              <boxGeometry args={[0.032, 0.18, 0.11]} />
              <meshStandardMaterial color="#181A20" roughness={0.36} metalness={0.62} />
            </mesh>
          ))}
          <mesh rotation={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[1.48, 0.024, 0.21]} />
            <meshPhysicalMaterial {...paintMaterialProps} />
          </mesh>
          {[-0.75, 0.75].map((x) => (
            <mesh key={`endplate-${x}`} position={[x, -0.008, 0]}>
              <boxGeometry args={[0.016, 0.088, 0.24]} />
              <meshStandardMaterial color="#1B1D24" roughness={0.32} metalness={0.58} />
            </mesh>
          ))}
        </group>
      )}

      {/* === 9. FOUR OEM FORGED ALLOY WHEELS === */}
      {wheelPositions.map((w, idx) => (
        <CarWheel
          key={idx}
          position={w.pos}
          side={w.side}
          isFront={w.isFront}
          wheelStyle={config.wheelStyle}
          caliperColor={config.caliperColor}
          textures={textures}
          sharedGeos={wheelGeos}
        />
      ))}
    </group>
  );
}
