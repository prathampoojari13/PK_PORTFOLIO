import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface CameraRigProps {
  scrollProgressRef: MutableRefObject<number>;
  tier: ViewportTier;
  reducedMotion: boolean;
}

interface CameraKeyframe {
  t: number;
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
}

const KEYFRAMES: CameraKeyframe[] = [
  // Hero — framing the faceless bust on the right (desktop)
  { t: 0.0, pos: new THREE.Vector3(0.0, 0.35, 5.4), lookAt: new THREE.Vector3(0.85, 0.15, 0.0) },
  // Transition into Open-Source Spatial Gallery (Stage 4 centerpiece)
  { t: 0.24, pos: new THREE.Vector3(-0.6, 0.55, -3.5), lookAt: new THREE.Vector3(0.0, 0.2, -10.5) },
  // Deep Open-Source corridor
  { t: 0.45, pos: new THREE.Vector3(0.5, 0.4, -10.5), lookAt: new THREE.Vector3(0.0, 0.1, -18.0) },
  // Projects chamber (Stage 5: NammaClean, NammaFix, MigrationGuard)
  { t: 0.72, pos: new THREE.Vector3(-0.4, 0.5, -18.5), lookAt: new THREE.Vector3(0.0, 0.0, -25.5) },
  // About / Resume / Contact overlook
  { t: 1.0, pos: new THREE.Vector3(0.0, 0.75, -26.0), lookAt: new THREE.Vector3(0.0, -0.1, -33.0) },
];

function sampleCamera(t: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const a = KEYFRAMES[i];
    const b = KEYFRAMES[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const localT = (clamped - a.t) / (b.t - a.t);
      const smooth = localT * localT * (3 - 2 * localT);
      outPos.lerpVectors(a.pos, b.pos, smooth);
      outLook.lerpVectors(a.lookAt, b.lookAt, smooth);
      return;
    }
  }
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  outPos.copy(last.pos);
  outLook.copy(last.lookAt);
}

/**
 * Smoothly interpolates the Three.js camera along the continuous 3D world
 * based on normalized scroll progress, with subtle desktop pointer drift.
 */
export function CameraRig({ scrollProgressRef, tier, reducedMotion }: CameraRigProps) {
  const { camera, pointer } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.35, 5.4));
  const targetLook = useRef(new THREE.Vector3(0.85, 0.15, 0));
  const currentLook = useRef(new THREE.Vector3(0.85, 0.15, 0));

  useFrame((_, delta) => {
    sampleCamera(scrollProgressRef.current, targetPos.current, targetLook.current);

    // Center hero framing on smaller viewports where text stacks vertically
    if (tier !== 'desktop' && scrollProgressRef.current < 0.2) {
      targetPos.current.x *= 0.25;
      targetLook.current.x *= 0.25;
    }

    // Subtle pointer parallax on desktop only
    if (tier === 'desktop' && !reducedMotion) {
      targetPos.current.x += pointer.x * 0.22;
      targetPos.current.y += pointer.y * 0.14;
    }

    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 5.5);
    camera.position.lerp(targetPos.current, damping);
    currentLook.current.lerp(targetLook.current, damping);
    camera.lookAt(currentLook.current);
  });

  return null;
}
