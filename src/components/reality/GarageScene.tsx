import { Suspense, useEffect, useRef } from 'react';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type {
  CameraPreset,
  ExhibitionZoneId,
  GarageLightingMood,
  SharedPortfolio,
} from '../../types/reality';
import { Porsche911Model } from './Automotive/Porsche911Model';
import { ShowroomHotspots } from './Exhibition/ShowroomHotspots';

interface GarageSceneProps {
  portfolio: SharedPortfolio;
  reducedMotion: boolean;
  resetSignal: number;
  activeSection: ExhibitionZoneId;
  panelOpen: boolean;
  panelWidthPx: number;
  onSelectSection: (section: Exclude<ExhibitionZoneId, 'overview'>) => void;
  onUserOrbit?: () => void;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [4.65, 1.68, 4.95], target: [0, 0.62, 0.05] },
  front: { pos: [0.0, 1.08, 5.25], target: [0, 0.56, 0.25] },
  side: { pos: [6.05, 1.18, 0.0], target: [0, 0.58, 0.0] },
  rear: { pos: [-3.75, 1.5, -4.6], target: [0, 0.62, -0.05] },
  top: { pos: [0.01, 7.6, 1.8], target: [0, 0.4, 0] },
  displays: { pos: [4.85, 2.05, 5.45], target: [0, 0.68, 0] },
};

const MOOD_PRESETS: Record<
  GarageLightingMood,
  {
    bg: string;
    fog: string;
    ambientIntensity: number;
    keyColor: string;
    keyIntensity: number;
    fillColor: string;
    fillIntensity: number;
    rearColor: string;
    rearIntensity: number;
    stripColor: string;
    envIntensity: number;
    sideStripColor: string;
  }
> = {
  midnight: {
    bg: '#090A0D',
    fog: '#090A0D',
    ambientIntensity: 0.24,
    keyColor: '#F3F5F8',
    keyIntensity: 2.3,
    fillColor: '#A9B6CC',
    fillIntensity: 0.72,
    rearColor: '#C5D0E0',
    rearIntensity: 0.68,
    stripColor: '#ECEFF5',
    envIntensity: 0.9,
    sideStripColor: '#B8C4D8',
  },
  studio: {
    bg: '#12151B',
    fog: '#12151B',
    ambientIntensity: 0.42,
    keyColor: '#FAFBFD',
    keyIntensity: 2.55,
    fillColor: '#D6DEE8',
    fillIntensity: 0.95,
    rearColor: '#E4EAF2',
    rearIntensity: 0.85,
    stripColor: '#F8F9FB',
    envIntensity: 1.08,
    sideStripColor: '#E4E8EE',
  },
  violet: {
    bg: '#0B0912',
    fog: '#0B0912',
    ambientIntensity: 0.28,
    keyColor: '#EEEAF7',
    keyIntensity: 2.15,
    fillColor: '#9B8AFF',
    fillIntensity: 0.85,
    rearColor: '#B9AEFF',
    rearIntensity: 0.72,
    stripColor: '#DCD6FF',
    envIntensity: 0.9,
    sideStripColor: '#8E7EE8',
  },
};

const PAVILION_COLUMNS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2 + Math.PI / 12;
  const radius = 13.6;
  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    rotY: -angle,
  };
});

export function GarageScene({
  portfolio,
  reducedMotion,
  resetSignal,
  activeSection,
  panelOpen,
  panelWidthPx,
  onSelectSection,
  onUserOrbit,
}: GarageSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const { reality, appearance } = portfolio;
  const mood = MOOD_PRESETS[reality.lightingMood];
  const accentColor = appearance.accentColor;

  // Keep Porsche visually centered in the unobstructed canvas left of the right-side panel
  // without altering the 3D orbit pivot or triggering camera jumps on tab changes.
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    if (panelWidthPx > 0 && size.width >= 768) {
      camera.setViewOffset(size.width, size.height, panelWidthPx / 2, 0, size.width, size.height);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, size.width, size.height, panelWidthPx]);

  // Gentle entrance glide + smooth camera preset transitions
  const transitioningRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.pos));
  const goalTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));
  const initialMountedRef = useRef(false);

  useEffect(() => {
    const base = CAMERA_PRESETS[reality.cameraPreset] ?? CAMERA_PRESETS.hero;

    const tVec = new THREE.Vector3(...base.target);
    const pVec = new THREE.Vector3(...base.pos);

    // Responsive distance scaling so portrait mobile/tablet and docked side panels never crop the Porsche
    const openW = size.width >= 768 && panelWidthPx > 0 ? Math.max(280, size.width - panelWidthPx) : size.width;
    const effectiveAspect = openW / Math.max(1, size.height);

    if (effectiveAspect < 1.2) {
      const distFactor = Math.min(2.1, 1.32 / Math.max(0.42, effectiveAspect));
      pVec.sub(tVec).multiplyScalar(distFactor).add(tVec);
    }

    goalPosRef.current.copy(pVec);
    goalTargetRef.current.copy(tVec);

    if (!initialMountedRef.current) {
      initialMountedRef.current = true;
      if (reducedMotion) {
        camera.position.copy(goalPosRef.current);
        if (controlsRef.current) {
          controlsRef.current.target.copy(goalTargetRef.current);
          controlsRef.current.update();
        }
        transitioningRef.current = false;
      } else {
        // Subtle cinematic entrance pull-in
        camera.position.copy(pVec).add(new THREE.Vector3(0.55, 0.3, 0.75));
        if (controlsRef.current) {
          controlsRef.current.target.copy(tVec);
          controlsRef.current.update();
        }
        transitioningRef.current = true;
      }
      return;
    }

    if (reducedMotion) {
      camera.position.copy(goalPosRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalTargetRef.current);
        controlsRef.current.update();
      }
      transitioningRef.current = false;
    } else {
      transitioningRef.current = true;
    }
  }, [reality.cameraPreset, resetSignal, reducedMotion, camera, size.width, size.height, panelWidthPx]);

  useFrame((_, delta) => {
    if (!transitioningRef.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 5.2);
    camera.position.lerp(goalPosRef.current, t);
    controlsRef.current.target.lerp(goalTargetRef.current, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPosRef.current) < 0.03 &&
      controlsRef.current.target.distanceTo(goalTargetRef.current) < 0.03
    ) {
      transitioningRef.current = false;
    }
  });

  return (
    <>
      <color attach="background" args={[mood.bg]} />
      <fog attach="fog" args={[mood.fog, 14, 32]} />

      {/* Restrained photographic studio softbox reflections — long clean highlights across paint & glass */}
      <Environment resolution={512} frames={1} environmentIntensity={mood.envIntensity}>
        {/* Main overhead linear softbox bank */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color={mood.stripColor}
          position={[0, 6.4, 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[11, 2.2, 1]}
        />
        {/* Secondary diagonal front key softbox */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#FFFFFF"
          position={[-4.2, 5.2, 2.8]}
          rotation={[Math.PI / 2.4, 0.35, 0]}
          scale={[8.5, 1.0, 1]}
        />
        {/* Long low side horizon strip (sculpts door waist & fender haunches) */}
        <Lightformer
          form="rect"
          intensity={1.35}
          color={mood.sideStripColor}
          position={[-6.8, 1.9, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[11, 0.85, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.45}
          color={mood.fillColor}
          position={[6.8, 2.2, 0.5]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[11, 0.9, 1]}
        />
        {/* Soft overhead front fill card for headlight lenses & windshield */}
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#F4F7FC"
          position={[0, 3.6, 6.5]}
          rotation={[0.35, Math.PI, 0]}
          scale={[9, 1.6, 1]}
        />
        {/* Subtle dark ground bounce card so lower sills retain contrast */}
        <Lightformer
          form="rect"
          intensity={0.22}
          color="#242830"
          position={[0, -2.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
        />
      </Environment>

      {/* Restrained key, front/side fill & subtle rear rim showroom lighting rig */}
      <ambientLight intensity={mood.ambientIntensity} color="#D8DDE6" />
      <directionalLight
        position={[4.6, 8.4, 5.2]}
        intensity={mood.keyIntensity}
        color={mood.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
      {/* Subtle front fill for grille & headlights */}
      <directionalLight
        position={[0.4, 2.8, 6.2]}
        intensity={mood.fillIntensity * 0.55}
        color={mood.fillColor}
      />
      {/* Side & rear rim separation light */}
      <directionalLight
        position={[-5.8, 3.6, -5.0]}
        intensity={mood.rearIntensity}
        color={mood.rearColor}
      />

      {/* Minimal satin architectural epoxy showroom floor (subtle natural sheen, not mirror-like) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshPhysicalMaterial
          color="#101217"
          roughness={0.28}
          metalness={0.22}
          clearcoat={0.42}
          clearcoatRoughness={0.36}
          envMapIntensity={0.72}
        />
      </mesh>

      {/* Circular 360° exhibition floor inlays */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[6.15, 6.22, 96]} />
        <meshStandardMaterial color="#252934" roughness={0.4} metalness={0.65} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[10.1, 10.22, 96]} />
        <meshStandardMaterial color="#20242E" roughness={0.45} metalness={0.55} />
      </mesh>

      {/* Center turntable plinth — refined brushed dark metal bezel (no neon glow) */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.15, 3.26, 0.06, 72]} />
          <meshPhysicalMaterial
            color="#15181F"
            roughness={0.24}
            metalness={0.36}
            clearcoat={0.35}
            clearcoatRoughness={0.32}
            envMapIntensity={0.85}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0615, 0]}>
          <ringGeometry args={[3.08, 3.16, 72]} />
          <meshStandardMaterial color="#343944" roughness={0.32} metalness={0.78} />
        </mesh>
      </group>

      {/* Actual Porsche 911 Carrera 4S GLB model resting flush on the turntable plinth */}
      <Suspense
        fallback={
          <Html center position={[0, 0.9, 0]}>
            <div className="whitespace-nowrap rounded-[8px] border border-line-strong bg-[#0B0C10]/90 px-3.5 py-2 font-mono text-[11px] text-ink-secondary backdrop-blur-md">
              Loading Porsche 911 Carrera 4S…
            </div>
          </Html>
        }
      >
        <Porsche911Model config={reality.car} position={[0, 0.06, 0]} />
      </Suspense>

      {/* Subtle interactive 3D spatial hotspots around the showroom */}
      <ShowroomHotspots
        activeSection={activeSection}
        panelOpen={panelOpen}
        accentColor={accentColor}
        reducedMotion={reducedMotion}
        onSelectSection={onSelectSection}
      />

      {/* Circular 360° architectural pavilion columns & overhead ring */}
      {PAVILION_COLUMNS.map((col, idx) => (
        <mesh
          key={`pcol-${idx}`}
          position={[col.x, 3.2, col.z]}
          rotation={[0, col.rotY, 0]}
          receiveShadow
        >
          <boxGeometry args={[0.32, 6.4, 0.42]} />
          <meshStandardMaterial color="#151820" roughness={0.5} metalness={0.52} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[13.55, 0.14, 12, 72]} />
        <meshStandardMaterial color="#1B1F29" roughness={0.42} metalness={0.62} />
      </mesh>
      <mesh position={[0, 5.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.45, 0.045, 10, 72]} />
        <meshBasicMaterial
          color={reality.lightingMood === 'violet' ? accentColor : '#303542'}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Large suspended showroom ceiling softbox banks */}
      {[-1.55, 1.55].map((z) => (
        <group key={`softbox-${z}`} position={[0, 5.15, z]}>
          {/* Dark anodized aluminum softbox housing */}
          <mesh>
            <boxGeometry args={[7.4, 0.12, 1.35]} />
            <meshStandardMaterial color="#16181F" roughness={0.42} metalness={0.55} />
          </mesh>
          {/* Diffused studio softbox panel */}
          <mesh position={[0, -0.065, 0]}>
            <boxGeometry args={[7.1, 0.015, 1.15]} />
            <meshBasicMaterial color={mood.stripColor} />
          </mesh>
        </group>
      ))}

      {/* Soft grounding contact shadows beneath car & pedestals */}
      <ContactShadows
        position={[0, 0.062, 0]}
        opacity={0.72}
        scale={10}
        blur={2.1}
        far={2.4}
        color="#030406"
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping={!reducedMotion}
        dampingFactor={0.055}
        enablePan={false}
        minDistance={3.2}
        maxDistance={18.5}
        minPolarAngle={0.18}
        maxPolarAngle={Math.PI / 2 - 0.03}
        autoRotate={reality.autoOrbit && !reducedMotion}
        autoRotateSpeed={0.55}
        onStart={() => {
          transitioningRef.current = false;
          onUserOrbit?.();
        }}
      />
    </>
  );
}
