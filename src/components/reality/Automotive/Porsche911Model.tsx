import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { CarConfig, CarFinish, CarTyreFinish, CarWheelFinish } from '../../../types/reality';

/**
 * Local GLB path served from public/models/ (never fetched from external CDNs).
 * Note: Intentionally NOT preloaded at module top-level so Reality Mode and the
 * GLB asset remain strictly lazy-loaded on demand.
 *
 * Original model: "(FREE) Porsche 911 Carrera 4S" by Karol Miklas
 * Source: https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf
 * License: CC BY-SA 4.0 (http://creativecommons.org/licenses/by-sa/4.0/)
 */
export const PORSCHE_GLB_URL = '/models/porsche-911-carrera-4s.glb';

interface Porsche911ModelProps {
  config: CarConfig;
  position?: [number, number, number];
}

interface PaintMaterialProfile {
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
  coatOpacity: number;
  coatVisible: boolean;
  metallicFlake: number;
}

const FACTORY_PAINT_PROFILES: Record<string, Omit<PaintMaterialProfile, 'coatOpacity' | 'coatVisible'>> = {
  // GT Silver — fine metallic silver with crisp clearcoat
  '#aeb6bf': {
    metalness: 0.78,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.045,
    envMapIntensity: 1.35,
    metallicFlake: 0.075,
  },
  // Chalk — natural satin-like ceramic finish
  '#c9c6bb': {
    metalness: 0.14,
    roughness: 0.34,
    clearcoat: 0.52,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.98,
    metallicFlake: 0,
  },
  // Guards Red — deep glossy solid red with rich clearcoat
  '#871d2a': {
    metalness: 0.08,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.25,
    metallicFlake: 0,
  },
  // Gentian Blue — rich deep metallic blue with subtle reflections
  '#193653': {
    metalness: 0.68,
    roughness: 0.17,
    clearcoat: 1.0,
    clearcoatRoughness: 0.045,
    envMapIntensity: 1.32,
    metallicFlake: 0.07,
  },
  // Jet Black — deep black with controlled glossy reflections
  '#111316': {
    metalness: 0.38,
    roughness: 0.13,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.18,
    metallicFlake: 0.045,
  },
  // Graphite Grey — fine metallic slate grey
  '#45494d': {
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.28,
    metallicFlake: 0.075,
  },
  // Racing Yellow — solid high-gloss motorsport yellow
  '#d9b52b': {
    metalness: 0.1,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.18,
    metallicFlake: 0,
  },
  // Oak Green — heritage deep metallic green
  '#254a3c': {
    metalness: 0.62,
    roughness: 0.17,
    clearcoat: 1.0,
    clearcoatRoughness: 0.045,
    envMapIntensity: 1.28,
    metallicFlake: 0.065,
  },
};

function getPaintFinishProps(paintHex: string, finish: CarFinish): PaintMaterialProfile {
  const base = FACTORY_PAINT_PROFILES[paintHex.toLowerCase()] ?? {
    metalness: 0.58,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.22,
    metallicFlake: 0.05,
  };

  if (finish === 'matte') {
    return {
      metalness: Math.min(base.metalness, 0.32),
      roughness: 0.62,
      clearcoat: 0.08,
      clearcoatRoughness: 0.58,
      envMapIntensity: 0.68,
      coatOpacity: 0,
      coatVisible: false,
      metallicFlake: base.metallicFlake * 0.6,
    };
  }
  if (finish === 'satin') {
    return {
      metalness: base.metalness * 0.88,
      roughness: Math.max(base.roughness, 0.34),
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.92,
      coatOpacity: 0.06,
      coatVisible: true,
      metallicFlake: base.metallicFlake * 0.8,
    };
  }
  return {
    ...base,
    coatOpacity: base.clearcoat > 0.7 ? 0.12 : 0.05,
    coatVisible: base.clearcoat > 0.4,
  };
}

/**
 * Lightweight 128x128 metallic flake micro-normal map for metallic factory paints.
 */
function createMetallicFlakeNormalMap(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 7331;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = Math.max(0, Math.min(255, 128 + (rand() - 0.5) * 16));
    img.data[i + 1] = Math.max(0, Math.min(255, 128 + (rand() - 0.5) * 16));
    img.data[i + 2] = 252;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.needsUpdate = true;
  return tex;
}

function getWheelFinishProps(wheelFinish: CarWheelFinish) {
  if (wheelFinish === 'black') {
    return { color: '#14161A', metalness: 0.72, roughness: 0.16, envMapIntensity: 1.15 };
  }
  if (wheelFinish === 'gunmetal') {
    return { color: '#5C626C', metalness: 0.88, roughness: 0.28, envMapIntensity: 1.12 };
  }
  if (wheelFinish === 'titanium') {
    return { color: '#858B94', metalness: 0.92, roughness: 0.24, envMapIntensity: 1.18 };
  }
  // Platinum Silver (OEM default)
  return { color: '#C8CDD6', metalness: 0.94, roughness: 0.19, envMapIntensity: 1.24 };
}

function getTyreFinishProps(tyreFinish: CarTyreFinish) {
  if (tyreFinish === 'satin') {
    return { color: '#15171A', roughness: 0.72, metalness: 0.06, envMapIntensity: 0.65 };
  }
  // Natural matte-black rubber (default)
  return { color: '#191B1F', roughness: 0.9, metalness: 0.04, envMapIntensity: 0.42 };
}

interface MaterialRefs {
  paint: THREE.MeshPhysicalMaterial[];
  coat: THREE.MeshStandardMaterial[];
  wheels: THREE.MeshStandardMaterial[];
  tyres: THREE.MeshStandardMaterial[];
  calipers: THREE.MeshPhysicalMaterial[];
  lightsEmissive: THREE.MeshStandardMaterial[];
  disposables: THREE.Material[];
}

const TARGET_CAR_LENGTH = 4.52;

export function Porsche911Model({ config, position = [0, 0.06, 0] }: Porsche911ModelProps) {
  const { scene } = useGLTF(PORSCHE_GLB_URL);
  const flakeNormalMap = useMemo(() => createMetallicFlakeNormalMap(), []);

  useEffect(() => {
    return () => {
      flakeNormalMap.dispose();
    };
  }, [flakeNormalMap]);

  const { clonedScene, normTransform, matRefs } = useMemo(() => {
    const clone = scene.clone(true);
    const refs: MaterialRefs = {
      paint: [],
      coat: [],
      wheels: [],
      tyres: [],
      calipers: [],
      lightsEmissive: [],
      disposables: [],
    };

    const paintMatCache = new Map<string, THREE.MeshPhysicalMaterial>();
    const coatMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const wheelMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const wheelInnerMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const tyreMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const caliperMatCache = new Map<string, THREE.MeshPhysicalMaterial>();
    const emissiveMatCache = new Map<string, THREE.MeshStandardMaterial>();

    // Track visible vehicle meshes to compute accurate bounding box excluding baked shadow plane
    const vehicleMeshes: THREE.Mesh[] = [];

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      const meshName = child.name || '';
      const rawMat = child.material as THREE.Material & {
        name?: string;
        color?: THREE.Color;
        map?: THREE.Texture | null;
        normalMap?: THREE.Texture | null;
        roughnessMap?: THREE.Texture | null;
        metalnessMap?: THREE.Texture | null;
        emissiveMap?: THREE.Texture | null;
        emissive?: THREE.Color;
        roughness?: number;
        metalness?: number;
        opacity?: number;
        transparent?: boolean;
        side?: THREE.Side;
      };
      const matName = rawMat?.name || '';

      // 1. Hide Sketchfab baked floor shadow quad (`Plane_0` / material `Material`)
      //    so real dynamic garage shadows & ContactShadows ground the tyres cleanly.
      if (meshName === 'Plane_0' || matName === 'Material') {
        child.visible = false;
        return;
      }

      child.castShadow = true;
      child.receiveShadow = true;
      vehicleMeshes.push(child);

      // 2. Main vehicle body paint (`Plane.002_0..004_0`, `boot.001_0`, `boot.002_0`, `boot.005_0`, `boot.008_0`)
      if (matName === 'paint') {
        let pm = paintMatCache.get(matName);
        if (!pm) {
          pm = new THREE.MeshPhysicalMaterial({
            name: 'pc-porsche-paint',
            color: new THREE.Color(config.paint),
            metalness: 0.78,
            roughness: 0.16,
            clearcoat: 1.0,
            clearcoatRoughness: 0.045,
            normalMap: flakeNormalMap,
            normalScale: new THREE.Vector2(0.075, 0.075),
            roughnessMap: rawMat.roughnessMap ?? null,
            metalnessMap: rawMat.metalnessMap ?? null,
            side: THREE.DoubleSide,
            envMapIntensity: 1.35,
          });
          paintMatCache.set(matName, pm);
          refs.paint.push(pm);
          refs.disposables.push(pm);
        }
        child.material = pm;
        return;
      }

      // 3. Secondary clearcoat shell (`boot.011_0`, material `coat`)
      //    Original Sketchfab alpha (~0.46 dark grey) darkens bright Chalk/Pearl paints;
      //    keep subtle so clearcoat highlights stay authentic without muddying paint.
      if (matName === 'coat') {
        let cm = coatMatCache.get(matName);
        if (!cm) {
          cm = new THREE.MeshStandardMaterial({
            name: 'pc-porsche-coat',
            color: new THREE.Color('#E8ECF2'),
            roughness: 0.05,
            metalness: 0.1,
            transparent: true,
            opacity: 0.14,
            depthWrite: false,
            side: THREE.DoubleSide,
            envMapIntensity: 1.25,
          });
          coatMatCache.set(matName, cm);
          refs.coat.push(cm);
          refs.disposables.push(cm);
        }
        child.material = cm;
        child.castShadow = false;
        return;
      }

      // 4. Alloy wheels ONLY (`Cylinder.000_0` & `Cylinder.001_0` use `silver`)
      //    Keep chrome headlight reflectors & exhausts (`bumper_front.*`, `boot.009_0`) untouched!
      if (matName === 'silver' && (meshName.startsWith('Cylinder.000') || meshName.startsWith('Cylinder.001'))) {
        let wm = wheelMatCache.get('wheel-alloy');
        if (!wm) {
          wm = new THREE.MeshStandardMaterial({
            name: 'pc-porsche-wheel-alloy',
            color: new THREE.Color('#C8CDD6'),
            metalness: 0.94,
            roughness: 0.19,
            side: THREE.DoubleSide,
            envMapIntensity: 1.24,
          });
          wheelMatCache.set('wheel-alloy', wm);
          refs.wheels.push(wm);
          refs.disposables.push(wm);
        }
        child.material = wm;
        return;
      }

      // 4b. Brake rotor discs, hubs & inner wheel barrels (`Cylinder.000_1` & `Cylinder.001_1`)
      //     Give realistic metallic steel rotor & barrel finish instead of flat plastic.
      if (matName === 'plastic' && (meshName.startsWith('Cylinder.000') || meshName.startsWith('Cylinder.001'))) {
        let wim = wheelInnerMatCache.get('wheel-rotor-barrel');
        if (!wim) {
          wim = new THREE.MeshStandardMaterial({
            name: 'pc-porsche-rotor-barrel',
            color: new THREE.Color('#424750'),
            metalness: 0.72,
            roughness: 0.32,
            side: THREE.DoubleSide,
            envMapIntensity: 0.95,
          });
          wheelInnerMatCache.set('wheel-rotor-barrel', wim);
          refs.disposables.push(wim);
        }
        child.material = wim;
        return;
      }

      // 5. Brake calipers (`Cylinder.000_3` & `Cylinder.001_3`, material `Material.001`)
      if (matName === 'Material.001') {
        let bm = caliperMatCache.get(matName);
        if (!bm) {
          bm = new THREE.MeshPhysicalMaterial({
            name: 'pc-porsche-caliper',
            color: new THREE.Color(config.caliperColor),
            metalness: 0.42,
            roughness: 0.28,
            clearcoat: 0.78,
            clearcoatRoughness: 0.18,
            side: THREE.DoubleSide,
            envMapIntensity: 1.0,
          });
          caliperMatCache.set(matName, bm);
          refs.calipers.push(bm);
          refs.disposables.push(bm);
        }
        child.material = bm;
        return;
      }

      // 5b. Tyres (`Cylinder.000_2` & `Cylinder.001_2`, material `rubber`)
      if (matName === 'rubber') {
        let tm = tyreMatCache.get('tyre-rubber');
        if (!tm) {
          tm = (rawMat as THREE.MeshStandardMaterial).clone();
          tm.name = 'pc-porsche-tyre-rubber';
          tm.color = new THREE.Color('#191B1F');
          tm.roughness = 0.9;
          tm.metalness = 0.04;
          tm.envMapIntensity = 0.42;
          tyreMatCache.set('tyre-rubber', tm);
          refs.tyres.push(tm);
          refs.disposables.push(tm);
        }
        child.material = tm;
        return;
      }

      // 6. Emissive light strips (`tex_shiny` — headlights/taillights accents)
      if (matName === 'tex_shiny') {
        const key = rawMat.uuid;
        let em = emissiveMatCache.get(key);
        if (!em) {
          em = new THREE.MeshStandardMaterial({
            name: 'pc-porsche-emissive',
            map: rawMat.map ?? null,
            color: new THREE.Color('#FFFFFF'),
            roughness: 0.22,
            metalness: 0.15,
            transparent: true,
            opacity: 0.98,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveMap: rawMat.map ?? null,
            emissiveIntensity: config.headlightsOn ? 1.25 : 0.04,
            side: THREE.DoubleSide,
          });
          emissiveMatCache.set(key, em);
          refs.lightsEmissive.push(em);
          refs.disposables.push(em);
        }
        child.material = em;
        return;
      }

      // 7. Convert heavy multi-pass `KHR_materials_transmission` lens glass to crisp
      //    lightweight clearcoat glass so mobile GPUs maintain smooth framerates.
      if (matName === 'lights') {
        const lm = new THREE.MeshPhysicalMaterial({
          name: 'pc-porsche-light-lens',
          color: new THREE.Color('#E8EEF8'),
          transparent: true,
          opacity: 0.26,
          roughness: 0.03,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          reflectivity: 1.0,
          ior: 1.5,
          depthWrite: false,
          side: THREE.DoubleSide,
          envMapIntensity: 1.65,
        });
        child.material = lm;
        child.castShadow = false;
        refs.disposables.push(lm);
        return;
      }

      // 8. Enhance automotive window reflections while preserving original dark glass tint
      if (matName === 'window') {
        const winMat = (rawMat as THREE.MeshPhysicalMaterial).clone();
        winMat.envMapIntensity = 1.45;
        winMat.roughness = 0.08;
        winMat.clearcoat = 1.0;
        winMat.clearcoatRoughness = 0.03;
        child.material = winMat;
        refs.disposables.push(winMat);
        return;
      }

      // 9. Preserve & refine exterior details (`silver` chrome headlights/exhausts,
      //    `plastic` window trim & grilles, `glass`, `license`, `logo`).
      if (matName === 'silver') {
        const sm = (rawMat as THREE.MeshStandardMaterial).clone();
        sm.metalness = 0.96;
        sm.roughness = 0.15;
        sm.envMapIntensity = 1.38;
        child.material = sm;
        refs.disposables.push(sm);
      } else if (matName === 'plastic') {
        const plm = (rawMat as THREE.MeshStandardMaterial).clone();
        plm.roughness = 0.44;
        plm.metalness = 0.22;
        plm.envMapIntensity = 0.85;
        child.material = plm;
        refs.disposables.push(plm);
      }
    });

    // Compute exact world-space bounding box of visible car meshes (excluding shadow plane)
    clone.updateMatrixWorld(true);
    const bbox = new THREE.Box3();
    const tmpBox = new THREE.Box3();
    for (const m of vehicleMeshes) {
      tmpBox.setFromObject(m);
      bbox.union(tmpBox);
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);

    // Uniform scale so longest horizontal dimension matches real Porsche 911 Carrera 4S (~4.52m)
    const currentLen = Math.max(size.x, size.z, 0.001);
    const scale = TARGET_CAR_LENGTH / currentLen;

    // Center X/Z at 0 and seat exact tyre bottom flush at local Y = 0
    const offset: [number, number, number] = [
      -center.x * scale,
      -bbox.min.y * scale,
      -center.z * scale,
    ];

    return {
      clonedScene: clone,
      normTransform: { scale, offset },
      matRefs: refs,
    };
    // Intentionally clone & compute bounds once per GLTF scene instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // Dispose cloned materials cleanly on unmount
  useEffect(() => {
    return () => {
      matRefs.disposables.forEach((m) => m.dispose());
    };
  }, [matRefs]);

  // Reactive paint & per-paint factory PBR finish updates
  useEffect(() => {
    const props = getPaintFinishProps(config.paint, config.finish);
    matRefs.paint.forEach((m) => {
      m.color.set(config.paint);
      m.metalness = props.metalness;
      m.roughness = props.roughness;
      m.clearcoat = props.clearcoat;
      m.clearcoatRoughness = props.clearcoatRoughness;
      m.envMapIntensity = props.envMapIntensity;
      m.normalScale.set(props.metallicFlake, props.metallicFlake);
      m.needsUpdate = true;
    });
    matRefs.coat.forEach((m) => {
      m.opacity = props.coatOpacity;
      m.visible = props.coatVisible;
      m.needsUpdate = true;
    });
  }, [config.paint, config.finish, matRefs]);

  // Reactive OEM alloy wheel finish updates
  useEffect(() => {
    const wf = getWheelFinishProps(config.wheelFinish ?? 'silver');
    matRefs.wheels.forEach((m) => {
      m.color.set(wf.color);
      m.metalness = wf.metalness;
      m.roughness = wf.roughness;
      m.envMapIntensity = wf.envMapIntensity;
      m.needsUpdate = true;
    });
  }, [config.wheelFinish, matRefs]);

  // Reactive tyre rubber appearance updates
  useEffect(() => {
    const tf = getTyreFinishProps(config.tyreFinish ?? 'matte');
    matRefs.tyres.forEach((m) => {
      m.color.set(tf.color);
      m.roughness = tf.roughness;
      m.metalness = tf.metalness;
      m.envMapIntensity = tf.envMapIntensity;
      m.needsUpdate = true;
    });
  }, [config.tyreFinish, matRefs]);

  // Reactive brake caliper color updates
  useEffect(() => {
    matRefs.calipers.forEach((m) => {
      m.color.set(config.caliperColor);
      m.needsUpdate = true;
    });
  }, [config.caliperColor, matRefs]);

  // Reactive headlights/taillights accent intensity
  useEffect(() => {
    matRefs.lightsEmissive.forEach((m) => {
      m.emissiveIntensity = config.headlightsOn ? 1.25 : 0.04;
      m.needsUpdate = true;
    });
  }, [config.headlightsOn, matRefs]);

  return (
    <group position={position} name="porsche-911-carrera-4s-root">
      <primitive
        object={clonedScene}
        position={normTransform.offset}
        scale={normTransform.scale}
      />
    </group>
  );
}
