import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectShowcase } from '../../data/projects';
import type { ViewportTier } from '../../hooks/useViewportTier';

export type ProjectId = ProjectShowcase['id'];

interface ProjectsShowcase3DProps {
  activeProjectId: ProjectId | null;
  onSelectProject: (id: ProjectId) => void;
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Three distinct architectural 3D installations inside the shared Canvas
 * (z: -20.8 to -24.8) for NammaClean, NammaFix, and MigrationGuard.
 */
export function ProjectsShowcase3D({
  activeProjectId,
  onSelectProject,
  tier,
  reducedMotion,
}: ProjectsShowcase3DProps) {
  const cleanRef = useRef<THREE.Group>(null);
  const fixRef = useRef<THREE.Group>(null);
  const guardRef = useRef<THREE.Group>(null);

  // NammaClean: Civic route spline
  const routeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 0.05, 0.55),
      new THREE.Vector3(-0.2, 0.12, -0.25),
      new THREE.Vector3(0.35, 0.08, 0.25),
      new THREE.Vector3(0.75, 0.15, -0.55),
    ]);
    return new THREE.TubeGeometry(curve, tier === 'mobile' ? 20 : 40, 0.018, 8, false);
  }, [tier]);

  // Shared architectural frame edges
  const basePlateGeo = useMemo(() => new THREE.BoxGeometry(1.9, 0.06, 1.5), []);
  const baseEdgeGeo = useMemo(() => new THREE.EdgesGeometry(basePlateGeo), [basePlateGeo]);
  const schemaPlateGeo = useMemo(() => new THREE.BoxGeometry(1.55, 0.05, 1.15), []);
  const schemaEdgeGeo = useMemo(() => new THREE.EdgesGeometry(schemaPlateGeo), [schemaPlateGeo]);

  useEffect(() => {
    return () => {
      routeGeo.dispose();
      basePlateGeo.dispose();
      baseEdgeGeo.dispose();
      schemaPlateGeo.dispose();
      schemaEdgeGeo.dispose();
    };
  }, [routeGeo, basePlateGeo, baseEdgeGeo, schemaPlateGeo, schemaEdgeGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 4.5);

    const animateGroup = (
      group: THREE.Group | null,
      id: ProjectId,
      baseY: number,
      phase: number
    ) => {
      if (!group) return;
      const isFocused = activeProjectId === id;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.75 + phase) * 0.06;
      const targetScale = isFocused ? 1.12 : activeProjectId === null ? 1.0 : 0.9;
      group.position.y = THREE.MathUtils.lerp(
        group.position.y,
        baseY + floatY + (isFocused ? 0.18 : 0),
        damping
      );
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, damping);
      group.scale.setScalar(nextScale);
      if (!reducedMotion) {
        group.rotation.y += delta * (isFocused ? 0.16 : 0.05);
      }
    };

    animateGroup(cleanRef.current, 'nammaclean', 0.05, 0);
    animateGroup(fixRef.current, 'nammafix', 0.2, 1.7);
    animateGroup(guardRef.current, 'migrationguard', 0.05, 3.2);
  });

  return (
    <group>
      {/* Chamber ambient & accent lights */}
      <pointLight position={[-3.2, 2.0, -20.5]} intensity={10} distance={10} color="#3FD69B" />
      <pointLight position={[0.0, 2.4, -22.5]} intensity={14} distance={12} color="#53B8FF" />
      <pointLight position={[3.2, 2.0, -24.5]} intensity={12} distance={11} color="#7865FF" />

      {/* 1. NammaClean — Civic Operations Route Grid */}
      <group
        ref={cleanRef}
        position={[-2.4, 0.05, -20.8]}
        rotation={[0.18, 0.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('nammaclean');
        }}
      >
        <mesh geometry={basePlateGeo}>
          <meshPhysicalMaterial color="#10151c" metalness={0.5} roughness={0.3} />
        </mesh>
        <lineSegments geometry={baseEdgeGeo}>
          <lineBasicMaterial
            color="#3FD69B"
            transparent
            opacity={activeProjectId === 'nammaclean' ? 0.9 : 0.38}
          />
        </lineSegments>
        <mesh geometry={routeGeo}>
          <meshBasicMaterial color="#3FD69B" transparent opacity={0.78} />
        </mesh>
        {/* Collection point pylons */}
        {[
          [-0.75, 0.18, 0.55],
          [-0.2, 0.24, -0.25],
          [0.35, 0.2, 0.25],
          [0.75, 0.28, -0.55],
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]}>
            <cylinderGeometry args={[0.035, 0.035, 0.24, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#3FD69B' : '#53B8FF'} />
          </mesh>
        ))}
      </group>

      {/* 2. NammaFix — Spatial Civic Map & Reporting Signal Towers */}
      <group
        ref={fixRef}
        position={[0.0, 0.2, -22.8]}
        rotation={[0.24, -0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('nammafix');
        }}
      >
        {/* Concentric civic ward rings */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.58, 48]} />
          <meshBasicMaterial color="#53B8FF" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 0.95, 48]} />
          <meshBasicMaterial color="#7865FF" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.98, 1.02, 0.05, tier === 'mobile' ? 24 : 48]} />
          <meshPhysicalMaterial color="#151321" metalness={0.55} roughness={0.25} />
        </mesh>
        {/* Signal reporting beacons */}
        {[
          [-0.38, 0.28, 0.28, '#53B8FF'],
          [0.42, 0.36, -0.18, '#7865FF'],
          [0.05, 0.22, -0.48, '#53B8FF'],
        ].map(([bx, by, bz, col], idx) => (
          <group key={idx} position={[bx as number, (by as number) * 0.5, bz as number]}>
            <mesh>
              <cylinderGeometry args={[0.022, 0.022, by as number, 10]} />
              <meshBasicMaterial color={col as string} />
            </mesh>
            <mesh position={[0, (by as number) * 0.55, 0]}>
              <octahedronGeometry args={[0.06, 0]} />
              <meshBasicMaterial color={col as string} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. MigrationGuard — Layered Schema & GO/WARN/NO-GO Decision Chamber */}
      <group
        ref={guardRef}
        position={[2.4, 0.05, -24.8]}
        rotation={[0.16, -0.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('migrationguard');
        }}
      >
        {[-0.36, 0.0, 0.36].map((layerY, idx) => (
          <group key={idx} position={[0, layerY, 0]}>
            <mesh geometry={schemaPlateGeo}>
              <meshPhysicalMaterial
                color="#151321"
                metalness={0.45}
                roughness={0.2}
                transparent
                opacity={0.78}
              />
            </mesh>
            <lineSegments geometry={schemaEdgeGeo}>
              <lineBasicMaterial
                color={idx === 1 ? '#53B8FF' : '#7865FF'}
                transparent
                opacity={activeProjectId === 'migrationguard' ? 0.9 : 0.45}
              />
            </lineSegments>
          </group>
        ))}
        {/* GO / WARN / NO-GO status prisms */}
        {[
          [-0.42, 0.55, '#3FD69B'],
          [0.0, 0.55, '#F5B74F'],
          [0.42, 0.55, '#FF6B7A'],
        ].map(([sx, sy, scol], idx) => (
          <mesh key={idx} position={[sx as number, sy as number, 0.28]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshBasicMaterial color={scol as string} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
