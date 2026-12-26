import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CarWheelStyle } from '../../../types/reality';
import type { AutomotiveTextures } from './carTextures';

interface CarWheelProps {
  position: [number, number, number];
  side: -1 | 1;
  isFront: boolean;
  wheelStyle: CarWheelStyle;
  caliperColor: string;
  textures: AutomotiveTextures;
}

/**
 * Shared procedural OEM wheel geometries (disposed cleanly by CarModel or hook).
 */
export function createWheelGeometries() {
  // 1. Realistic low-profile 20" performance tyre with rim-protector lip & rounded shoulder
  const tyrePts = [
    new THREE.Vector2(0.248, -0.128),
    new THREE.Vector2(0.256, -0.132),
    new THREE.Vector2(0.285, -0.137), // Sidewall slight outward bulge
    new THREE.Vector2(0.322, -0.134),
    new THREE.Vector2(0.340, -0.118), // Rounded shoulder
    new THREE.Vector2(0.345, -0.095),
    new THREE.Vector2(0.346, 0.0),
    new THREE.Vector2(0.345, 0.095),
    new THREE.Vector2(0.340, 0.118),
    new THREE.Vector2(0.322, 0.134),
    new THREE.Vector2(0.285, 0.137),
    new THREE.Vector2(0.256, 0.132),
    new THREE.Vector2(0.248, 0.128),
    new THREE.Vector2(0.242, 0.120),
    new THREE.Vector2(0.242, -0.120),
    new THREE.Vector2(0.248, -0.128),
  ];
  const tyreGeo = new THREE.LatheGeometry(tyrePts, 60);

  // 2. Stepped forged alloy outer rim barrel (real thickness, inner drop-center well, outer flange)
  const barrelPts = [
    new THREE.Vector2(0.228, -0.122), // Inner rim lip
    new THREE.Vector2(0.246, -0.122),
    new THREE.Vector2(0.246, -0.112),
    new THREE.Vector2(0.232, -0.096),
    new THREE.Vector2(0.226, 0.0), // Inner drop-center barrel
    new THREE.Vector2(0.228, 0.088),
    new THREE.Vector2(0.239, 0.105),
    new THREE.Vector2(0.249, 0.118), // Machined outer rim flange
    new THREE.Vector2(0.253, 0.126),
    new THREE.Vector2(0.246, 0.130),
    new THREE.Vector2(0.238, 0.122),
    new THREE.Vector2(0.226, 0.108),
    new THREE.Vector2(0.220, 0.090),
    new THREE.Vector2(0.219, -0.112),
    new THREE.Vector2(0.228, -0.122),
  ];
  const barrelGeo = new THREE.LatheGeometry(barrelPts, 56);

  // 3. Sculpted OEM twin-five-spoke pair (slightly curved tapered beveled spoke profile)
  const makeTwinSpokeGeo = (mirror: number) => {
    const s = new THREE.Shape();
    // Base root starting near center hub (x = radial dist? No, define in YZ wheel plane: y = radial, z = lateral)
    const r0 = 0.052;
    const r1 = 0.242;
    const m = mirror;
    s.moveTo(m * 0.011, r0);
    s.quadraticCurveTo(m * 0.019, 0.125, m * 0.044, r1);
    s.lineTo(m * 0.062, r1);
    s.quadraticCurveTo(m * 0.036, 0.128, m * 0.029, r0);
    s.closePath();

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.0025,
      bevelSegments: 2,
      curveSegments: 12,
    });
    g.translate(0, 0, -0.009);
    // Rotate so flat face faces outward along +X (with subtle concave dish)
    g.rotateY(Math.PI / 2);
    return g;
  };
  const twinSpokeL = makeTwinSpokeGeo(-1);
  const twinSpokeR = makeTwinSpokeGeo(1);

  // 4. Sculpted swept directional turbine spoke (for Turbine option)
  const turbineShape = new THREE.Shape();
  turbineShape.moveTo(-0.009, 0.054);
  turbineShape.quadraticCurveTo(0.016, 0.145, 0.042, 0.241);
  turbineShape.lineTo(0.024, 0.243);
  turbineShape.quadraticCurveTo(-0.002, 0.148, -0.024, 0.054);
  turbineShape.closePath();
  const turbineSpoke = new THREE.ExtrudeGeometry(turbineShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 12,
  });
  turbineSpoke.translate(0, 0, -0.008);
  turbineSpoke.rotateY(Math.PI / 2);

  // 5. Classic motorsport Y-mesh spoke arm (for Mesh option)
  const makeMeshSpoke = (dir: number) => {
    const s = new THREE.Shape();
    s.moveTo(dir * 0.003, 0.052);
    s.lineTo(dir * 0.012, 0.105);
    s.lineTo(dir * 0.048, 0.240);
    s.lineTo(dir * 0.036, 0.242);
    s.lineTo(dir * 0.001, 0.112);
    s.lineTo(dir * -0.006, 0.052);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    g.translate(0, 0, -0.007);
    g.rotateY(Math.PI / 2);
    return g;
  };
  const meshSpokeL = makeMeshSpoke(-1);
  const meshSpokeR = makeMeshSpoke(1);

  // 6. Curved multi-piston OEM brake caliper hugging rotor circumference
  const calShape = new THREE.Shape();
  const rInner = 0.142;
  const rOuter = 0.205;
  const a0 = -0.44;
  const a1 = 0.44;
  calShape.absarc(0, 0, rOuter, a0, a1, false);
  calShape.absarc(0, 0, rInner, a1, a0, true);
  calShape.closePath();
  const caliperGeo = new THREE.ExtrudeGeometry(calShape, {
    depth: 0.058,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 16,
  });
  caliperGeo.translate(0, 0, -0.029);
  caliperGeo.rotateY(Math.PI / 2);

  return {
    tyreGeo,
    barrelGeo,
    twinSpokeL,
    twinSpokeR,
    turbineSpoke,
    meshSpokeL,
    meshSpokeR,
    caliperGeo,
    dispose: () => {
      tyreGeo.dispose();
      barrelGeo.dispose();
      twinSpokeL.dispose();
      twinSpokeR.dispose();
      turbineSpoke.dispose();
      meshSpokeL.dispose();
      meshSpokeR.dispose();
      caliperGeo.dispose();
    },
  };
}

export type WheelGeometries = ReturnType<typeof createWheelGeometries>;

/**
 * Conventional OEM-style forged alloy wheel assembly with realistic tyre profile,
 * stepped machined rim barrel, concave twin-five spokes (or turbine / mesh),
 * cross-drilled ventilated brake rotor, lug bolts, and understated caliper.
 * Zero glowing rings or neon accents.
 */
export function CarWheel({
  position,
  side,
  isFront,
  wheelStyle,
  caliperColor,
  textures,
  sharedGeos,
}: CarWheelProps & { sharedGeos?: WheelGeometries }) {
  const localGeos = useMemo(() => (sharedGeos ? null : createWheelGeometries()), [sharedGeos]);
  const geos = sharedGeos ?? localGeos!;

  useEffect(() => {
    return () => {
      localGeos?.dispose();
    };
  }, [localGeos]);

  const widthScale = isFront ? 0.94 : 1.06;
  // Orient lathe outward flange toward car exterior (+X on right, -X on left)
  const rotZ = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const hubFaceX = side * 0.088 * widthScale;

  // Dual-tone OEM alloy palette: satin machined silver face + subtle gunmetal inner barrel
  const spokeFaceColor = wheelStyle === 'turbine' ? '#8E95A0' : '#C8CDD6';
  const barrelColor = '#464C56';
  const spokeAngles = useMemo(() => {
    const count = wheelStyle === 'turbine' ? 10 : wheelStyle === 'mesh' ? 7 : 5;
    return Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);
  }, [wheelStyle]);

  const lugAngles = useMemo(
    () => Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2 + Math.PI / 5),
    []
  );

  // Subtle concave inward dish angle on spokes (outer rim tips lean outward toward +X / -X)
  const dishTilt = side > 0 ? -0.14 : 0.14;

  return (
    <group position={position} name={isFront ? `wheel-front-${side}` : `wheel-rear-${side}`}>
      {/* Realistic low-profile rubber tyre */}
      <mesh
        geometry={geos.tyreGeo}
        rotation={[0, 0, rotZ]}
        scale={[1, widthScale, 1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#17191E"
          roughness={0.9}
          metalness={0.04}
          bumpMap={textures.tyreBump}
          bumpScale={0.004}
          roughnessMap={textures.tyreRoughness}
        />
      </mesh>

      {/* Stepped gunmetal forged rim barrel */}
      <mesh
        geometry={geos.barrelGeo}
        rotation={[0, 0, rotZ]}
        scale={[1, widthScale, 1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={barrelColor} roughness={0.28} metalness={0.9} />
      </mesh>

      {/* Machined satin silver outer rim flange lip */}
      <mesh
        position={[side * 0.128 * widthScale, 0, 0]}
        rotation={[0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
      >
        <ringGeometry args={[0.237, 0.253, 56]} />
        <meshStandardMaterial color="#D6DAE2" roughness={0.18} metalness={0.95} />
      </mesh>

      {/* Dark recessed inner wheel well shadow backing */}
      <mesh
        position={[-side * 0.088 * widthScale, 0, 0]}
        rotation={[0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
      >
        <circleGeometry args={[0.222, 32]} />
        <meshStandardMaterial color="#0A0B0E" roughness={0.92} metalness={0.12} />
      </mesh>

      {/* Cross-drilled ventilated steel brake rotor */}
      <mesh position={[side * 0.018 * widthScale, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.194, 0.194, 0.024, 48]} />
        <meshStandardMaterial color="#6D737D" roughness={0.34} metalness={0.88} />
      </mesh>
      <mesh
        position={[side * 0.031 * widthScale, 0, 0]}
        rotation={[0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
      >
        <circleGeometry args={[0.194, 48]} />
        <meshStandardMaterial
          map={textures.rotorMap}
          bumpMap={textures.rotorBump}
          bumpScale={0.002}
          roughness={0.32}
          metalness={0.9}
        />
      </mesh>

      {/* Curved understated OEM multi-piston brake caliper */}
      <mesh
        geometry={geos.caliperGeo}
        position={[side * 0.024 * widthScale, 0, 0]}
        rotation={[isFront ? 0.34 : Math.PI - 0.34, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color={caliperColor}
          roughness={0.3}
          metalness={0.5}
          clearcoat={0.65}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Sculpted forged alloy spokes */}
      <group position={[hubFaceX, 0, 0]}>
        {spokeAngles.map((angle, idx) => (
          <group key={idx} rotation={[angle, 0, 0]}>
            {wheelStyle === 'split5' && (
              <>
                <mesh
                  geometry={geos.twinSpokeL}
                  position={[side * 0.008, 0, 0]}
                  rotation={[0, 0, dishTilt]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial color={spokeFaceColor} roughness={0.2} metalness={0.94} />
                </mesh>
                <mesh
                  geometry={geos.twinSpokeR}
                  position={[side * 0.008, 0, 0]}
                  rotation={[0, 0, dishTilt]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial color={spokeFaceColor} roughness={0.2} metalness={0.94} />
                </mesh>
              </>
            )}

            {wheelStyle === 'turbine' && (
              <mesh
                geometry={geos.turbineSpoke}
                position={[side * 0.008, 0, 0]}
                rotation={[0, 0, dishTilt * 0.85]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={spokeFaceColor} roughness={0.24} metalness={0.92} />
              </mesh>
            )}

            {wheelStyle === 'mesh' && (
              <>
                <mesh
                  geometry={geos.meshSpokeL}
                  position={[side * 0.008, 0, 0]}
                  rotation={[0, 0, dishTilt * 0.9]}
                  castShadow
                >
                  <meshStandardMaterial color="#CFD4DD" roughness={0.2} metalness={0.95} />
                </mesh>
                <mesh
                  geometry={geos.meshSpokeR}
                  position={[side * 0.008, 0, 0]}
                  rotation={[0, 0, dishTilt * 0.9]}
                  castShadow
                >
                  <meshStandardMaterial color="#CFD4DD" roughness={0.2} metalness={0.95} />
                </mesh>
              </>
            )}
          </group>
        ))}

        {/* Clean machined center hub bowl (neutral OEM brushed aluminum, zero glow) */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.068, 0.072, 0.036, 36]} />
          <meshStandardMaterial color="#4A505A" roughness={0.28} metalness={0.88} />
        </mesh>
        {/* Brushed center cap disc */}
        <mesh
          position={[side * 0.019, 0, 0]}
          rotation={[0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <circleGeometry args={[0.028, 32]} />
          <meshStandardMaterial color="#23262C" roughness={0.26} metalness={0.78} />
        </mesh>
        <mesh
          position={[side * 0.0195, 0, 0]}
          rotation={[0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <ringGeometry args={[0.024, 0.028, 32]} />
          <meshStandardMaterial color="#C8CDD6" roughness={0.18} metalness={0.95} />
        </mesh>

        {/* Five recessed chrome hex lug bolts */}
        {lugAngles.map((a, idx) => (
          <mesh
            key={`lug-${idx}`}
            position={[side * 0.015, Math.cos(a) * 0.046, Math.sin(a) * 0.046]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.0065, 0.0065, 0.018, 6]} />
            <meshStandardMaterial color="#D8DCE4" roughness={0.16} metalness={0.96} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
