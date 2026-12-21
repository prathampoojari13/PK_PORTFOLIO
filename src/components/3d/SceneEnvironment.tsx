import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface SceneEnvironmentProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Continuous 3D world atmosphere:
 * - Obsidian (#08090D) base with midnight-purple (#151321) depth fog
 * - Subtle architectural horizon rails spanning Hero -> Open Source -> Projects -> Contact
 * - Restrained ambient dust motes scaled by device tier
 */
export function SceneEnvironment({ tier, reducedMotion }: SceneEnvironmentProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = tier === 'mobile' ? 70 : tier === 'tablet' ? 140 : 240;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);

    const violet = new THREE.Color('#7865FF');
    const ice = new THREE.Color('#53B8FF');
    const soft = new THREE.Color('#F2F0F7');

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Deterministic pseudo-random distribution along the Z corridor
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      pos[i3] = (r1 - 0.5) * 18;
      pos[i3 + 1] = (r2 - 0.5) * 10;
      pos[i3 + 2] = 6 - r3 * 42; // Spans z: +6 down to -36

      const mixColor = i % 5 === 0 ? ice : i % 3 === 0 ? violet : soft;
      col[i3] = mixColor.r;
      col[i3 + 1] = mixColor.g;
      col[i3 + 2] = mixColor.b;
    }

    return { positions: pos, colors: col };
  }, [particleCount]);

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  // Architectural floor guide rails extending through the continuous 3D world
  const railGeo = useMemo(() => {
    const points: THREE.Vector3[] = [];
    // Parallel longitudinal rails
    [-4.5, -2.2, 2.2, 4.5].forEach((x) => {
      points.push(new THREE.Vector3(x, -2.2, 6));
      points.push(new THREE.Vector3(x, -2.2, -36));
    });
    // Cross ribs every 4 units
    for (let z = 4; z >= -36; z -= 4) {
      points.push(new THREE.Vector3(-4.5, -2.2, z));
      points.push(new THREE.Vector3(4.5, -2.2, z));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      railGeo.dispose();
    };
  }, [particleGeo, railGeo]);

  useFrame((_, delta) => {
    if (reducedMotion || !particlesRef.current) return;
    particlesRef.current.rotation.z += delta * 0.008;
  });

  return (
    <>
      <color attach="background" args={['#08090D']} />
      <fogExp2 attach="fog" args={['#151321', 0.042]} />

      {/* Restrained atmospheric fill */}
      <hemisphereLight args={['#151321', '#08090D', 0.85]} />
      <ambientLight intensity={0.22} color="#151321" />

      {/* Architectural spatial grid floor */}
      <lineSegments geometry={railGeo}>
        <lineBasicMaterial color="#7865FF" transparent opacity={0.1} />
      </lineSegments>

      {/* Atmospheric depth motes */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={tier === 'mobile' ? 0.035 : 0.028}
          vertexColors
          transparent
          opacity={0.45}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
