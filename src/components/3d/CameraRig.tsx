import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface CameraRigProps {
  zoneProgressRef: MutableRefObject<number>;
  tier: ViewportTier;
  reducedMotion: boolean;
}

const MAX_ZONE = 5;

/**
 * Smooth spline-based camera trajectory spanning z = +5.4 (Hero) down to
 * z = -85 (Contact Alley), synchronized with actual DOM section offsets.
 * Zero per-frame allocations.
 */
export function CameraRig({ zoneProgressRef, tier, reducedMotion }: CameraRigProps) {
  const { camera, pointer } = useThree();

  const { posCurve, lookCurve } = useMemo(() => {
    const posPoints = [
      new THREE.Vector3(0.0, 0.35, 5.4),     // 0: Hero (VoxelBust)
      new THREE.Vector3(-0.7, 0.55, -9.5),   // 1: Open-Source Digital Archive
      new THREE.Vector3(0.55, 0.6, -26.5),   // 2: Projects Corridor
      new THREE.Vector3(-0.35, 0.75, -50.0), // 3: About / Architectural Canyon
      new THREE.Vector3(0.25, 0.5, -69.5),   // 4: Resume Vault
      new THREE.Vector3(0.0, 0.3, -84.0),    // 5: Contact Signal-Red Alley
    ];

    const lookPoints = [
      new THREE.Vector3(0.85, 0.15, 0.0),    // 0: Hero Bust
      new THREE.Vector3(0.0, 0.25, -17.5),   // 1: Open Source
      new THREE.Vector3(0.0, 0.15, -36.5),   // 2: Projects
      new THREE.Vector3(0.0, 0.2, -60.0),    // 3: Canyon
      new THREE.Vector3(0.0, 0.1, -78.0),    // 4: Vault
      new THREE.Vector3(0.0, 0.0, -92.5),    // 5: Contact Alley
    ];

    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, 'catmullrom', 0.45),
      lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.45),
    };
  }, []);

  // Pre-allocated scratch vectors (no GC pressure in useFrame)
  const targetPos = useRef(new THREE.Vector3(0, 0.35, 5.4));
  const targetLook = useRef(new THREE.Vector3(0.85, 0.15, 0));
  const currentLook = useRef(new THREE.Vector3(0.85, 0.15, 0));
  const prevX = useRef(0);

  useFrame((_, delta) => {
    const zNorm = THREE.MathUtils.clamp(zoneProgressRef.current / MAX_ZONE, 0, 1);

    posCurve.getPointAt(zNorm, targetPos.current);
    lookCurve.getPointAt(zNorm, targetLook.current);

    // Center hero framing on smaller viewports where text stacks vertically
    if (tier !== 'desktop' && zoneProgressRef.current < 0.7) {
      const heroBlend = 1 - THREE.MathUtils.clamp(zoneProgressRef.current / 0.7, 0, 1);
      targetPos.current.x *= 1 - heroBlend * 0.75;
      targetLook.current.x *= 1 - heroBlend * 0.75;
    }

    // Restrained pointer parallax on desktop only
    if (tier === 'desktop' && !reducedMotion) {
      targetPos.current.x += pointer.x * 0.22;
      targetPos.current.y += pointer.y * 0.14;
    }

    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 5.2);
    camera.position.lerp(targetPos.current, damping);
    currentLook.current.lerp(targetLook.current, damping);
    camera.lookAt(currentLook.current);

    // Subtle lateral banking on curve transitions (disabled under reducedMotion)
    if (!reducedMotion) {
      const dx = camera.position.x - prevX.current;
      prevX.current = camera.position.x;
      const targetRoll = THREE.MathUtils.clamp(-dx * 0.18, -0.035, 0.035);
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, targetRoll, damping);
    } else {
      camera.rotation.z = 0;
    }
  });

  return null;
}
