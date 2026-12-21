import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface OverlookHorizon3DProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Calm architectural horizon at the far end of the continuous 3D corridor (z: -32)
 * grounding the About, Skills, Resume, and Contact sections.
 */
export function OverlookHorizon3D({ tier, reducedMotion }: OverlookHorizon3DProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const pillarGeo = useMemo(() => new THREE.BoxGeometry(0.18, 2.4, 0.18), []);

  useEffect(() => {
    return () => {
      pillarGeo.dispose();
    };
  }, [pillarGeo]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.04;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.06;
    }
  });

  const segments = tier === 'mobile' ? 40 : 80;

  return (
    <group position={[0, -0.2, -91.5]}>
      <pointLight position={[0, 2.5, 2.0]} intensity={12} distance={14} color="#FF303F" />
      <pointLight position={[0, -1.2, 1.5]} intensity={8} distance={12} color="#53B8FF" />

      {/* Outer orbital horizon ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[3.2, 0.01, 10, segments]} />
        <meshBasicMaterial color="#7865FF" transparent opacity={0.35} />
      </mesh>

      {/* Inner ice-blue compass ring */}
      <mesh ref={innerRingRef} rotation={[Math.PI / 2.6, 0.18, 0]}>
        <torusGeometry args={[2.1, 0.008, 10, segments]} />
        <meshBasicMaterial color="#53B8FF" transparent opacity={0.42} />
      </mesh>

      {/* Symmetrical obsidian anchor pylons */}
      {[-3.4, 3.4].map((xPos, idx) => (
        <mesh key={idx} geometry={pillarGeo} position={[xPos, -0.6, -1.2]}>
          <meshPhysicalMaterial color="#151321" metalness={0.7} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}
