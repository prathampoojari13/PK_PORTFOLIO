import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface AboutSkills3DProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

const CANYON_PILLARS: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }> = [
  { x: -3.6, y: -0.2, z: -56.5, sx: 0.7, sy: 3.6, sz: 0.9 },
  { x: -4.1, y: 0.4, z: -59.5, sx: 0.9, sy: 4.4, sz: 1.1 },
  { x: -3.4, y: -0.4, z: -62.5, sx: 0.65, sy: 3.2, sz: 0.85 },
  { x: 3.6, y: -0.1, z: -57.0, sx: 0.75, sy: 3.8, sz: 0.9 },
  { x: 4.0, y: 0.3, z: -60.2, sx: 0.85, sy: 4.2, sz: 1.1 },
  { x: 3.5, y: -0.3, z: -63.0, sx: 0.7, sy: 3.4, sz: 0.85 },
];

/**
 * Spatial Identity Chamber & Architectural Canyon (z: -56 to -63)
 * framing the About & Verified Skills section.
 */
export function AboutSkills3D({ tier, reducedMotion }: AboutSkills3DProps) {
  const pillarsRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Group>(null);

  const { pillarGeo, pillarMat, nodeGeo, nodeEdgeGeo } = useMemo(() => {
    const pGeo = new THREE.BoxGeometry(1, 1, 1);
    const pMat = new THREE.MeshStandardMaterial({
      color: '#14151B',
      metalness: 0.65,
      roughness: 0.32,
    });
    const nGeo = new THREE.BoxGeometry(1.1, 1.1, 1.1);
    const nEdges = new THREE.EdgesGeometry(nGeo);
    return { pillarGeo: pGeo, pillarMat: pMat, nodeGeo: nGeo, nodeEdgeGeo: nEdges };
  }, []);

  useEffect(() => {
    const mesh = pillarsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    CANYON_PILLARS.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      pillarGeo.dispose();
      pillarMat.dispose();
      nodeGeo.dispose();
      nodeEdgeGeo.dispose();
    };
  }, [pillarGeo, pillarMat, nodeGeo, nodeEdgeGeo]);

  useFrame((state, delta) => {
    if (reducedMotion || !coreRef.current) return;
    const t = state.clock.getElapsedTime();
    coreRef.current.rotation.y += delta * 0.14;
    coreRef.current.position.y = 0.25 + Math.sin(t * 0.8) * 0.08;
  });

  return (
    <group>
      <pointLight position={[-3.2, 2.0, -58.5]} intensity={14} distance={14} color="#53B8FF" />
      <pointLight position={[3.2, 1.8, -61.0]} intensity={14} distance={14} color="#7865FF" />

      {/* Instanced charcoal canyon monoliths */}
      <instancedMesh
        ref={pillarsRef}
        args={[pillarGeo, pillarMat, CANYON_PILLARS.length]}
        frustumCulled={false}
      />

      {/* Modular system architecture cluster */}
      <group ref={coreRef} position={[0, 0.25, -59.5]}>
        <mesh geometry={nodeGeo}>
          <meshPhysicalMaterial
            color="#14151B"
            metalness={0.55}
            roughness={0.25}
            transparent
            opacity={0.76}
          />
        </mesh>
        <lineSegments geometry={nodeEdgeGeo}>
          <lineBasicMaterial color="#53B8FF" transparent opacity={0.62} />
        </lineSegments>

        {tier !== 'mobile' && (
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <torusGeometry args={[1.65, 0.008, 8, 64]} />
            <meshBasicMaterial color="#7865FF" transparent opacity={0.42} />
          </mesh>
        )}
      </group>
    </group>
  );
}
