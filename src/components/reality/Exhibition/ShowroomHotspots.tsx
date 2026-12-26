import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitionZoneId } from '../../../types/reality';

interface HotspotDef {
  id: Exclude<ExhibitionZoneId, 'overview'>;
  index: string;
  label: string;
  position: [number, number, number];
  stemHeight: number;
}

const SHOWROOM_HOTSPOTS: readonly HotspotDef[] = [
  { id: 'about', index: '01', label: 'About', position: [-2.35, 0, 2.48], stemHeight: 0.62 },
  { id: 'skills', index: '02', label: 'Skills', position: [2.68, 0, 2.08], stemHeight: 0.66 },
  { id: 'github', index: '03', label: 'GitHub', position: [2.25, 0, -2.58], stemHeight: 1.05 },
  { id: 'projects', index: '04', label: 'Projects', position: [-2.55, 0, -2.32], stemHeight: 1.15 },
];

interface SingleHotspotProps {
  def: HotspotDef;
  active: boolean;
  accentColor: string;
  reducedMotion: boolean;
  onSelect: (id: Exclude<ExhibitionZoneId, 'overview'>) => void;
  onHoverChange: (hovered: boolean) => void;
}

function SingleHotspot({
  def,
  active,
  accentColor,
  reducedMotion,
  onSelect,
  onHoverChange,
}: SingleHotspotProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const floorRingRef = useRef<THREE.Mesh | null>(null);

  const highlighted = active || hovered;

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    if (reducedMotion) {
      ringRef.current.scale.setScalar(highlighted ? 1.15 : 1);
      return;
    }
    const t = clock.getElapsedTime();
    const pulse = active ? 1.08 + Math.sin(t * 2.4) * 0.08 : hovered ? 1.16 : 1 + Math.sin(t * 1.4 + def.position[0]) * 0.04;
    ringRef.current.scale.setScalar(pulse);
    if (floorRingRef.current) {
      const fPulse = highlighted ? 1.06 + Math.sin(t * 2.2) * 0.04 : 1;
      floorRingRef.current.scale.setScalar(fPulse);
    }
  });

  const handleEnter = () => {
    setHovered(true);
    onHoverChange(true);
  };

  const handleLeave = () => {
    setHovered(false);
    onHoverChange(false);
  };

  return (
    <group position={def.position} name={`hotspot-${def.id}`}>
      {/* Subtle architectural floor anchor disc & ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[0.095, 32]} />
        <meshStandardMaterial color="#181C24" roughness={0.42} metalness={0.75} />
      </mesh>
      <mesh
        ref={floorRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, 0]}
      >
        <ringGeometry args={[0.105, 0.132, 36]} />
        <meshBasicMaterial
          color={highlighted ? accentColor : '#4B5263'}
          transparent
          opacity={highlighted ? 0.72 : 0.35}
        />
      </mesh>

      {/* Slender brushed-titanium vertical stem */}
      <mesh position={[0, def.stemHeight / 2, 0]}>
        <cylinderGeometry args={[0.007, 0.009, def.stemHeight, 12]} />
        <meshStandardMaterial
          color={highlighted ? '#9BA3B4' : '#3E4452'}
          roughness={0.32}
          metalness={0.86}
        />
      </mesh>

      {/* Interactive precision node head + generous invisible hit sphere */}
      <group position={[0, def.stemHeight, 0]}>
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            handleEnter();
          }}
          onPointerOut={handleLeave}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(def.id);
          }}
        >
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.036, 18, 14]} />
          <meshPhysicalMaterial
            color={highlighted ? accentColor : '#C7CCD8'}
            emissive={highlighted ? accentColor : '#000000'}
            emissiveIntensity={highlighted ? 0.55 : 0}
            roughness={0.22}
            metalness={0.55}
            clearcoat={0.9}
          />
        </mesh>

        {/* Precision horizontal halo ring */}
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.068, 0.084, 32]} />
          <meshBasicMaterial
            color={highlighted ? accentColor : '#8A92A6'}
            transparent
            opacity={highlighted ? 0.85 : 0.38}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Subtle spatial micro-label (stays strictly behind screen-space panels via zIndexRange) */}
        <Html
          position={[0, 0.19, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={() => onSelect(def.id)}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            aria-label={`Open ${def.label} section`}
            aria-pressed={active}
            className="group flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border px-2 py-0.5 font-mono text-[10px] tracking-[0.04em] backdrop-blur-md transition-all duration-150"
            style={{
              backgroundColor: active ? 'rgba(17, 19, 25, 0.92)' : 'rgba(11, 12, 16, 0.72)',
              borderColor: active
                ? accentColor
                : hovered
                  ? 'rgba(243, 244, 248, 0.28)'
                  : 'rgba(255, 255, 255, 0.1)',
              color: active ? '#F3F4F8' : hovered ? '#F3F4F8' : '#A5AAC0',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full transition-colors"
              style={{ backgroundColor: highlighted ? accentColor : '#6B7285' }}
            />
            <span className="text-[9px] text-[#7D8398]">{def.index}</span>
            <span className="font-sans text-[10.5px] font-medium">{def.label}</span>
          </button>
        </Html>
      </group>
    </group>
  );
}

interface ShowroomHotspotsProps {
  activeSection: ExhibitionZoneId;
  panelOpen: boolean;
  accentColor: string;
  reducedMotion: boolean;
  onSelectSection: (section: Exclude<ExhibitionZoneId, 'overview'>) => void;
}

/**
 * Refined architectural 3D hotspots around the Porsche 911 showroom turntable.
 * Replaces giant wall billboards so the vehicle stays the unmistakable hero
 * while visitors can jump straight to any editorial portfolio section.
 */
export function ShowroomHotspots({
  activeSection,
  panelOpen,
  accentColor,
  reducedMotion,
  onSelectSection,
}: ShowroomHotspotsProps) {
  const [hoverCount, setHoverCount] = useState(0);

  useEffect(() => {
    document.body.style.cursor = hoverCount > 0 ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoverCount]);

  const handleHoverChange = (hovered: boolean) => {
    setHoverCount((c) => Math.max(0, c + (hovered ? 1 : -1)));
  };

  return (
    <group name="showroom-spatial-hotspots">
      {SHOWROOM_HOTSPOTS.map((def) => (
        <SingleHotspot
          key={def.id}
          def={def}
          active={panelOpen && activeSection === def.id}
          accentColor={accentColor}
          reducedMotion={reducedMotion}
          onSelect={onSelectSection}
          onHoverChange={handleHoverChange}
        />
      ))}
    </group>
  );
}
