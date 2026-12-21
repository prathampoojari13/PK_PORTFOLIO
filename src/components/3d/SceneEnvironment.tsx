import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface SceneEnvironmentProps {
  zoneProgressRef: MutableRefObject<number>;
  tier: ViewportTier;
  reducedMotion: boolean;
}

const ZONE_FOG_COLORS = [
  new THREE.Color('#0c0e16'), // 0: Hero
  new THREE.Color('#0c111d'), // 1: Open Source Archive
  new THREE.Color('#14151B'), // 2: Projects Chamber
  new THREE.Color('#0b0c12'), // 3: Architectural Canyon
  new THREE.Color('#101119'), // 4: Resume Vault
  new THREE.Color('#180b12'), // 5: Contact Signal-Red Alley
];

const PORTAL_Z = [-8, -18, -28, -38, -48, -58, -68, -78, -88];

/**
 * Continuous 3D world atmosphere spanning z: +6 to z: -96:
 * - Zone-reactive fog color & density
 * - Architectural longitudinal floor rails
 * - Instanced structural portal frames along the camera flight path
 * - Device-scaled atmospheric depth motes
 */
export function SceneEnvironment({
  zoneProgressRef,
  tier,
  reducedMotion,
}: SceneEnvironmentProps) {
  const { scene } = useThree();
  const particlesRef = useRef<THREE.Points>(null);
  const portalsRef = useRef<THREE.InstancedMesh>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const tempColor = useRef(new THREE.Color());

  const particleCount = tier === 'mobile' ? 120 : tier === 'tablet' ? 260 : 480;

  const { particleGeo, railGeo, portalGeo, portalMat } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);

    const violet = new THREE.Color('#7865FF');
    const ice = new THREE.Color('#53B8FF');
    const signal = new THREE.Color('#FF303F');
    const soft = new THREE.Color('#F2F0F7');

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      const zVal = 6 - r3 * 102; // Spans z: +6 down to -96
      pos[i3] = (r1 - 0.5) * 20;
      pos[i3 + 1] = (r2 - 0.5) * 11;
      pos[i3 + 2] = zVal;

      const mixColor =
        zVal < -76 && i % 4 === 0
          ? signal
          : i % 5 === 0
            ? ice
            : i % 3 === 0
              ? violet
              : soft;
      col[i3] = mixColor.r;
      col[i3 + 1] = mixColor.g;
      col[i3 + 2] = mixColor.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    // Longitudinal floor guide rails extending through z: +6 to -96
    const points: THREE.Vector3[] = [];
    [-5.2, -2.4, 2.4, 5.2].forEach((x) => {
      points.push(new THREE.Vector3(x, -2.4, 6));
      points.push(new THREE.Vector3(x, -2.4, -96));
    });
    for (let z = 4; z >= -96; z -= 5) {
      points.push(new THREE.Vector3(-5.2, -2.4, z));
      points.push(new THREE.Vector3(5.2, -2.4, z));
    }
    const rGeo = new THREE.BufferGeometry().setFromPoints(points);

    // Architectural portal ribs (1 InstancedMesh draw call)
    const archGeo = new THREE.BoxGeometry(9.6, 5.4, 0.06);
    const archEdges = new THREE.EdgesGeometry(archGeo);
    archGeo.dispose();

    const archMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });

    return {
      particleGeo: pGeo,
      railGeo: rGeo,
      portalGeo: archEdges,
      portalMat: archMat,
    };
  }, [particleCount]);

  useEffect(() => {
    const mesh = portalsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const ice = new THREE.Color('#53B8FF');
    const violet = new THREE.Color('#7865FF');
    const signal = new THREE.Color('#FF303F');

    PORTAL_Z.forEach((z, idx) => {
      dummy.position.set(0, 0.3, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      const c = z <= -80 ? signal : idx % 2 === 0 ? ice : violet;
      mesh.setColorAt(idx, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      railGeo.dispose();
      portalGeo.dispose();
      portalMat.dispose();
    };
  }, [particleGeo, railGeo, portalGeo, portalMat]);

  useFrame((_, delta) => {
    if (!reducedMotion && particlesRef.current) {
      particlesRef.current.rotation.z += delta * 0.005;
    }

    // Smooth zone-based fog color interpolation
    if (fogRef.current) {
      const zp = THREE.MathUtils.clamp(zoneProgressRef.current, 0, ZONE_FOG_COLORS.length - 1);
      const idx = Math.floor(zp);
      const nextIdx = Math.min(ZONE_FOG_COLORS.length - 1, idx + 1);
      const frac = zp - idx;
      tempColor.current.lerpColors(ZONE_FOG_COLORS[idx], ZONE_FOG_COLORS[nextIdx], frac);
      fogRef.current.color.copy(tempColor.current);
      scene.background = tempColor.current;
    }
  });

  return (
    <>
      <color attach="background" args={['#08090D']} />
      <fogExp2 ref={fogRef} attach="fog" args={['#0c0e16', 0.036]} />

      <hemisphereLight args={['#14151B', '#08090D', 0.9]} />
      <ambientLight intensity={0.22} color="#14151B" />

      {/* Architectural spatial floor grid */}
      <lineSegments geometry={railGeo}>
        <lineBasicMaterial color="#7865FF" transparent opacity={0.11} />
      </lineSegments>

      {/* Instanced structural corridor arches */}
      <instancedMesh
        ref={portalsRef}
        args={[portalGeo, portalMat, PORTAL_Z.length]}
        frustumCulled={false}
      />

      {/* Atmospheric depth motes */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={tier === 'mobile' ? 0.036 : 0.028}
          vertexColors
          transparent
          opacity={0.48}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
