import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface ResumeVault3DProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Holographic Dossier Vault (z: -77.5) with vault ring geometry
 * and a physical-document-inspired dossier frame.
 */
export function ResumeVault3D({ tier, reducedMotion }: ResumeVault3DProps) {
  const dossierRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const { docGeo, docEdgeGeo } = useMemo(() => {
    const dGeo = new THREE.BoxGeometry(1.45, 1.95, 0.04);
    const dEdge = new THREE.EdgesGeometry(dGeo);
    return { docGeo: dGeo, docEdgeGeo: dEdge };
  }, []);

  useEffect(() => {
    return () => {
      docGeo.dispose();
      docEdgeGeo.dispose();
    };
  }, [docGeo, docEdgeGeo]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (dossierRef.current) {
      dossierRef.current.position.y = 0.1 + Math.sin(t * 0.85) * 0.07;
      dossierRef.current.rotation.y = Math.sin(t * 0.4) * 0.16;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.08;
    }
  });

  const segments = tier === 'mobile' ? 36 : 72;

  return (
    <group position={[0, 0.1, -77.5]}>
      <pointLight position={[0, 2.2, 2.5]} intensity={12} distance={12} color="#53B8FF" />
      <pointLight position={[-2.4, -1.0, 1.2]} intensity={9} distance={10} color="#7865FF" />

      {/* Vault Ring Frame */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2.25, 0.015, 10, segments]} />
        <meshBasicMaterial color="#53B8FF" transparent opacity={0.38} />
      </mesh>

      {/* Dossier Silhouette */}
      <group ref={dossierRef}>
        <mesh geometry={docGeo}>
          <meshPhysicalMaterial
            color="#14151B"
            metalness={0.4}
            roughness={0.28}
            transparent
            opacity={0.78}
          />
        </mesh>
        <lineSegments geometry={docEdgeGeo}>
          <lineBasicMaterial color="#53B8FF" transparent opacity={0.72} />
        </lineSegments>

        {/* Document line motifs */}
        {[0.58, 0.25, 0.02, -0.22, -0.45].map((ly, idx) => (
          <mesh key={idx} position={[idx === 0 ? 0 : -0.1, ly, 0.03]}>
            <planeGeometry args={[idx === 0 ? 1.05 : 0.85 - idx * 0.06, 0.024]} />
            <meshBasicMaterial
              color={idx === 0 ? '#7865FF' : '#53B8FF'}
              transparent
              opacity={0.62}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
