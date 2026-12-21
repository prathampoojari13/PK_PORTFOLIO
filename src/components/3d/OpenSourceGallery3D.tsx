import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CONTRIBUTIONS } from '../../data/contributions';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface OpenSourceGallery3DProps {
  activeId: string;
  onSelect: (id: string) => void;
  tier: ViewportTier;
  reducedMotion: boolean;
}

interface SlotTransform {
  position: [number, number, number];
  rotationY: number;
}

const SLOT_TRANSFORMS: SlotTransform[] = [
  { position: [-2.05, 0.28, -15.4], rotationY: 0.36 },
  { position: [1.95, 0.08, -17.8], rotationY: -0.36 },
  { position: [-1.75, 0.32, -20.4], rotationY: 0.28 },
];

/**
 * Spatial digital repository archive at z: -15.4..-20.4 featuring
 * curved holographic screens, a central archive core column, and file-tree motifs.
 */
export function OpenSourceGallery3D({
  activeId,
  onSelect,
  tier,
  reducedMotion,
}: OpenSourceGallery3DProps) {
  const clusterRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const screenRefs = useRef<Array<THREE.Group | null>>([]);
  const { pointer } = useThree();

  const { curvedScreenGeo, screenEdgeGeo, spineGeo, coreGeo, coreEdgeGeo } = useMemo(() => {
    // Curved holographic display arc
    const arcGeo = new THREE.CylinderGeometry(
      1.65,
      1.65,
      2.2,
      tier === 'mobile' ? 14 : 24,
      1,
      true,
      -0.46,
      0.92
    );
    const arcEdges = new THREE.EdgesGeometry(arcGeo);

    // Central archive data core
    const cGeo = new THREE.OctahedronGeometry(0.65, 1);
    const cEdge = new THREE.EdgesGeometry(cGeo);

    // Data conduit connecting the archive screens
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.7, -12.8),
      new THREE.Vector3(-1.4, -0.3, -15.4),
      new THREE.Vector3(1.3, -0.4, -17.8),
      new THREE.Vector3(-1.2, -0.2, -20.4),
      new THREE.Vector3(0, -0.9, -23.5),
    ]);
    const sGeo = new THREE.TubeGeometry(curve, tier === 'mobile' ? 28 : 56, 0.014, 8, false);

    return {
      curvedScreenGeo: arcGeo,
      screenEdgeGeo: arcEdges,
      spineGeo: sGeo,
      coreGeo: cGeo,
      coreEdgeGeo: cEdge,
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      curvedScreenGeo.dispose();
      screenEdgeGeo.dispose();
      spineGeo.dispose();
      coreGeo.dispose();
      coreEdgeGeo.dispose();
    };
  }, [curvedScreenGeo, screenEdgeGeo, spineGeo, coreGeo, coreEdgeGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);

    if (clusterRef.current && tier === 'desktop' && !reducedMotion) {
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        pointer.x * 0.045,
        damping
      );
    }

    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y += delta * 0.28;
      coreRef.current.position.y = 0.2 + Math.sin(t * 0.9) * 0.08;
    }

    CONTRIBUTIONS.forEach((item, index) => {
      const group = screenRefs.current[index];
      const base = SLOT_TRANSFORMS[index % SLOT_TRANSFORMS.length];
      if (!group) return;

      const isActive = item.id === activeId;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.75 + index * 1.5) * 0.06;
      const targetY = base.position[1] + floatY + (isActive ? 0.16 : 0);
      const targetScale = isActive ? 1.07 : 0.93;
      const targetRotY = isActive ? base.rotationY * 0.55 : base.rotationY;

      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damping);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damping);
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, damping);
      group.scale.setScalar(nextScale);
    });
  });

  return (
    <group ref={clusterRef}>
      {/* Archive Lighting */}
      <pointLight position={[-3.4, 2.2, -16.0]} intensity={16} distance={14} color="#7865FF" />
      <pointLight position={[3.4, 1.5, -18.8]} intensity={15} distance={14} color="#53B8FF" />

      {/* Central Archive Core */}
      <group ref={coreRef} position={[0, 0.2, -17.8]}>
        <mesh geometry={coreGeo}>
          <meshPhysicalMaterial
            color="#14151B"
            metalness={0.75}
            roughness={0.22}
            transparent
            opacity={0.72}
          />
        </mesh>
        <lineSegments geometry={coreEdgeGeo}>
          <lineBasicMaterial color="#53B8FF" transparent opacity={0.55} />
        </lineSegments>
      </group>

      {/* Connected spline thread */}
      <mesh geometry={spineGeo}>
        <meshBasicMaterial color="#7865FF" transparent opacity={0.35} />
      </mesh>

      {CONTRIBUTIONS.map((item, index) => {
        const base = SLOT_TRANSFORMS[index % SLOT_TRANSFORMS.length];
        const isActive = item.id === activeId;
        const accentColor = isActive ? '#53B8FF' : '#7865FF';

        return (
          <group
            key={item.id}
            ref={(el) => {
              screenRefs.current[index] = el;
            }}
            position={base.position}
            rotation={[0, base.rotationY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item.id);
            }}
          >
            {/* Curved Holographic Screen Surface */}
            <mesh geometry={curvedScreenGeo} position={[0, 0, -1.4]}>
              <meshPhysicalMaterial
                color={isActive ? '#171a26' : '#14151B'}
                metalness={0.35}
                roughness={0.22}
                transparent
                opacity={isActive ? 0.82 : 0.58}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Curved Wireframe Frame */}
            <lineSegments geometry={screenEdgeGeo} position={[0, 0, -1.4]}>
              <lineBasicMaterial
                color={accentColor}
                transparent
                opacity={isActive ? 0.88 : 0.34}
              />
            </lineSegments>

            {/* File-tree / header telemetry bars */}
            {[0.72, 0.34, 0.08, -0.18].map((barY, bIdx) => (
              <mesh
                key={bIdx}
                position={[bIdx === 0 ? 0 : -0.18 + bIdx * 0.06, barY, 0.26]}
              >
                <planeGeometry args={[bIdx === 0 ? 1.15 : 0.72 - bIdx * 0.1, 0.022]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={isActive ? 0.85 : 0.32}
                />
              </mesh>
            ))}

            {/* Orbital anchor ring on desktop/tablet */}
            {tier !== 'mobile' && (
              <mesh position={[0, 0, -0.12]} rotation={[Math.PI / 2.2, 0.18, 0]}>
                <torusGeometry args={[1.32, 0.004, 8, 64]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={isActive ? 0.44 : 0.14}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
