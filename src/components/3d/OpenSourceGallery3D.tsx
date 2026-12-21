import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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
  { position: [-1.75, 0.25, -15.5], rotationY: 0.24 },
  { position: [1.65, 0.05, -18.0], rotationY: -0.26 },
  { position: [-1.45, 0.3, -20.5], rotationY: 0.2 },
];

/**
 * Spatial 3D archive of open-source contributions placed along the
 * Open-Source corridor (z: -8.8 to -13.6) of the continuous 3D world.
 */
export function OpenSourceGallery3D({
  activeId,
  onSelect,
  tier,
  reducedMotion,
}: OpenSourceGallery3DProps) {
  const monolithRefs = useRef<Array<THREE.Group | null>>([]);

  // Shared slab geometry + crisp architectural edge wireframe
  const { slabGeo, edgeGeo, spineGeo } = useMemo(() => {
    const slab = new THREE.BoxGeometry(1.75, 2.35, 0.08);
    const edges = new THREE.EdgesGeometry(slab);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.6, -13.0),
      new THREE.Vector3(-1.3, -0.3, -15.5),
      new THREE.Vector3(1.2, -0.45, -18.0),
      new THREE.Vector3(-1.1, -0.2, -20.5),
      new THREE.Vector3(0, -0.8, -23.5),
    ]);
    const spine = new THREE.TubeGeometry(curve, tier === 'mobile' ? 28 : 56, 0.014, 8, false);

    return { slabGeo: slab, edgeGeo: edges, spineGeo: spine };
  }, [tier]);

  useEffect(() => {
    return () => {
      slabGeo.dispose();
      edgeGeo.dispose();
      spineGeo.dispose();
    };
  }, [slabGeo, edgeGeo, spineGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);

    CONTRIBUTIONS.forEach((item, index) => {
      const group = monolithRefs.current[index];
      const base = SLOT_TRANSFORMS[index % SLOT_TRANSFORMS.length];
      if (!group) return;

      const isActive = item.id === activeId;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.8 + index * 1.4) * 0.07;
      const targetY = base.position[1] + floatY + (isActive ? 0.16 : 0);
      const targetScale = isActive ? 1.07 : 0.94;
      const targetRotY = isActive ? base.rotationY * 0.45 : base.rotationY;

      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damping);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damping);
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, damping);
      group.scale.setScalar(nextScale);
    });
  });

  return (
    <group>
      {/* Corridor rim lighting */}
      <pointLight position={[-3.2, 2.2, -16.2]} intensity={14} distance={14} color="#7865FF" />
      <pointLight position={[3.2, 1.4, -19.0]} intensity={12} distance={14} color="#53B8FF" />

      {/* Connected spline thread linking the archive monoliths */}
      <mesh geometry={spineGeo}>
        <meshBasicMaterial color="#7865FF" transparent opacity={0.32} />
      </mesh>

      {CONTRIBUTIONS.map((item, index) => {
        const base = SLOT_TRANSFORMS[index % SLOT_TRANSFORMS.length];
        const isActive = item.id === activeId;
        const accentColor = isActive ? '#53B8FF' : '#7865FF';

        return (
          <group
            key={item.id}
            ref={(el) => {
              monolithRefs.current[index] = el;
            }}
            position={base.position}
            rotation={[0, base.rotationY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item.id);
            }}
          >
            {/* Translucent midnight-purple architectural slab */}
            <mesh geometry={slabGeo}>
              <meshPhysicalMaterial
                color={isActive ? '#1b1830' : '#151321'}
                metalness={0.45}
                roughness={0.22}
                transparent
                opacity={isActive ? 0.88 : 0.66}
                clearcoat={0.5}
              />
            </mesh>

            {/* Crisp wireframe edge frame */}
            <lineSegments geometry={edgeGeo}>
              <lineBasicMaterial
                color={accentColor}
                transparent
                opacity={isActive ? 0.92 : 0.34}
              />
            </lineSegments>

            {/* Inner architectural header bar inside the 3D monolith */}
            <mesh position={[0, 0.78, 0.05]}>
              <planeGeometry args={[1.35, 0.025]} />
              <meshBasicMaterial color={accentColor} transparent opacity={isActive ? 0.85 : 0.35} />
            </mesh>

            {/* Orbital anchor ring on desktop/tablet */}
            {tier !== 'mobile' && (
              <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2.2, 0.2, 0]}>
                <torusGeometry args={[1.28, 0.004, 8, 64]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={isActive ? 0.42 : 0.14}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
