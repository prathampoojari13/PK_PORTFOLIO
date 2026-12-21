import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface ContactAlley3DProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Dramatic Signal-Red (#FF303F) & Electric-Blue (#53B8FF) closing alley (z: -87 to -94)
 * providing a deliberate, cinematic finale for the Contact section.
 */
export function ContactAlley3D({ tier, reducedMotion }: ContactAlley3DProps) {
  const portalRef = useRef<THREE.Mesh>(null);
  const beaconRefs = useRef<Array<THREE.Mesh | null>>([]);

  const { wallGeo, portalGeo, portalEdgeGeo, pathGeo } = useMemo(() => {
    const wGeo = new THREE.BoxGeometry(0.45, 4.4, 7.5);
    const pGeo = new THREE.BoxGeometry(2.8, 3.6, 0.08);
    const pEdge = new THREE.EdgesGeometry(pGeo);

    const pts = [
      new THREE.Vector3(-0.7, -2.35, -86.0),
      new THREE.Vector3(-0.7, -2.35, -93.5),
      new THREE.Vector3(0.7, -2.35, -86.0),
      new THREE.Vector3(0.7, -2.35, -93.5),
    ];
    const rGeo = new THREE.BufferGeometry().setFromPoints(pts);

    return { wallGeo: wGeo, portalGeo: pGeo, portalEdgeGeo: pEdge, pathGeo: rGeo };
  }, []);

  useEffect(() => {
    return () => {
      wallGeo.dispose();
      portalGeo.dispose();
      portalEdgeGeo.dispose();
      pathGeo.dispose();
    };
  }, [wallGeo, portalGeo, portalEdgeGeo, pathGeo]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (portalRef.current) {
      portalRef.current.rotation.z += delta * 0.06;
    }
    beaconRefs.current.forEach((b, idx) => {
      if (!b) return;
      b.position.y = 1.65 + Math.sin(t * 1.4 + idx * 1.2) * 0.05;
    });
  });

  return (
    <group>
      {/* Signal-Red & Cyan Alley Lighting */}
      <pointLight position={[0, 1.8, -91.2]} intensity={20} distance={15} color="#FF303F" />
      <pointLight position={[-2.4, 0.6, -89.0]} intensity={10} distance={11} color="#53B8FF" />
      <pointLight position={[2.4, 0.6, -89.0]} intensity={10} distance={11} color="#7865FF" />

      {/* Flanking Dark Alley Walls */}
      {[-3.1, 3.1].map((xPos, idx) => (
        <mesh key={idx} geometry={wallGeo} position={[xPos, -0.2, -90.0]}>
          <meshPhysicalMaterial color="#0e0f14" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* Illuminated Runway Path Lines */}
      <lineSegments geometry={pathGeo}>
        <lineBasicMaterial color="#FF303F" transparent opacity={0.55} />
      </lineSegments>

      {/* Hanging Alley Light Beacons */}
      {[-87.5, -90.0, -92.5].map((zPos, idx) => (
        <mesh
          key={zPos}
          ref={(el) => {
            beaconRefs.current[idx] = el;
          }}
          position={[idx % 2 === 0 ? -1.4 : 1.4, 1.65, zPos]}
        >
          <boxGeometry args={[0.14, 0.32, 0.14]} />
          <meshBasicMaterial color={idx === 1 ? '#53B8FF' : '#FF303F'} />
        </mesh>
      ))}

      {/* Terminal Portal Gate */}
      <group position={[0, -0.1, -93.5]}>
        <lineSegments geometry={portalEdgeGeo}>
          <lineBasicMaterial color="#FF303F" transparent opacity={0.82} />
        </lineSegments>
        {tier !== 'mobile' && (
          <mesh ref={portalRef}>
            <torusGeometry args={[1.45, 0.01, 8, 64]} />
            <meshBasicMaterial color="#53B8FF" transparent opacity={0.45} />
          </mesh>
        )}
      </group>
    </group>
  );
}
