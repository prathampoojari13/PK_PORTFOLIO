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

const CITY_BLOCKS: Array<{ x: number; z: number; h: number }> = [
  { x: -0.72, z: -0.45, h: 0.38 },
  { x: -0.25, z: -0.52, h: 0.22 },
  { x: 0.28, z: -0.48, h: 0.45 },
  { x: 0.75, z: -0.42, h: 0.26 },
  { x: -0.68, z: 0.12, h: 0.28 },
  { x: 0.18, z: 0.05, h: 0.34 },
  { x: 0.72, z: 0.18, h: 0.2 },
  { x: -0.45, z: 0.52, h: 0.32 },
  { x: 0.45, z: 0.52, h: 0.4 },
];

/**
 * Three genuinely distinct 3D project environments along z: -33.5..-39.0:
 * A. NammaClean — Municipal urban grid, city blocks & dark-green/cyan route intelligence
 * B. NammaFix — Civic street intersection, radar rings & red/amber issue-report signals
 * C. MigrationGuard — Mechanical database schema vault, conduit pistons & GO/WARN/NO-GO gates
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
  const blocksMeshRef = useRef<THREE.InstancedMesh>(null);
  const conduitRef = useRef<THREE.Mesh>(null);

  const {
    routeGeo,
    blockGeo,
    blockMat,
    basePlateGeo,
    baseEdgeGeo,
    schemaPlateGeo,
    schemaEdgeGeo,
    crossStreetGeo,
  } = useMemo(() => {
    // A. NammaClean route spline
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.08, 0.56),
      new THREE.Vector3(-0.22, 0.14, -0.22),
      new THREE.Vector3(0.32, 0.1, 0.26),
      new THREE.Vector3(0.78, 0.16, -0.56),
    ]);
    const rGeo = new THREE.TubeGeometry(curve, tier === 'mobile' ? 20 : 42, 0.018, 8, false);

    // Instanced urban blocks for NammaClean
    const bGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
    const bMat = new THREE.MeshStandardMaterial({
      color: '#1b2422',
      metalness: 0.6,
      roughness: 0.35,
    });

    const plate = new THREE.BoxGeometry(2.1, 0.06, 1.6);
    const plateEdges = new THREE.EdgesGeometry(plate);

    const sPlate = new THREE.BoxGeometry(1.65, 0.05, 1.2);
    const sEdges = new THREE.EdgesGeometry(sPlate);

    // B. NammaFix civic street intersection lines
    const streetPts = [
      new THREE.Vector3(-1.05, 0.02, 0),
      new THREE.Vector3(1.05, 0.02, 0),
      new THREE.Vector3(0, 0.02, -1.05),
      new THREE.Vector3(0, 0.02, 1.05),
    ];
    const streetGeo = new THREE.BufferGeometry().setFromPoints(streetPts);

    return {
      routeGeo: rGeo,
      blockGeo: bGeo,
      blockMat: bMat,
      basePlateGeo: plate,
      baseEdgeGeo: plateEdges,
      schemaPlateGeo: sPlate,
      schemaEdgeGeo: sEdges,
      crossStreetGeo: streetGeo,
    };
  }, [tier]);

  // Populate NammaClean instanced urban blocks
  useEffect(() => {
    const mesh = blocksMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    CITY_BLOCKS.forEach((b, idx) => {
      dummy.position.set(b.x, b.h * 0.5 + 0.03, b.z);
      dummy.scale.set(1, b.h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      routeGeo.dispose();
      blockGeo.dispose();
      blockMat.dispose();
      basePlateGeo.dispose();
      baseEdgeGeo.dispose();
      schemaPlateGeo.dispose();
      schemaEdgeGeo.dispose();
      crossStreetGeo.dispose();
    };
  }, [
    routeGeo,
    blockGeo,
    blockMat,
    basePlateGeo,
    baseEdgeGeo,
    schemaPlateGeo,
    schemaEdgeGeo,
    crossStreetGeo,
  ]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 4.5);

    const animateChamber = (
      group: THREE.Group | null,
      id: ProjectId,
      baseY: number,
      phase: number
    ) => {
      if (!group) return;
      const isFocused = activeProjectId === id;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.72 + phase) * 0.06;
      const targetScale = isFocused ? 1.1 : activeProjectId === null ? 1.0 : 0.9;
      group.position.y = THREE.MathUtils.lerp(
        group.position.y,
        baseY + floatY + (isFocused ? 0.16 : 0),
        damping
      );
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, damping);
      group.scale.setScalar(nextScale);
      if (!reducedMotion) {
        group.rotation.y += delta * (isFocused ? 0.14 : 0.045);
      }
    };

    animateChamber(cleanRef.current, 'nammaclean', 0.0, 0);
    animateChamber(fixRef.current, 'nammafix', 0.22, 1.7);
    animateChamber(guardRef.current, 'migrationguard', 0.05, 3.2);

    if (conduitRef.current && !reducedMotion) {
      conduitRef.current.position.y = Math.sin(t * 1.6) * 0.24;
    }
  });

  return (
    <group>
      {/* Distinct per-chamber lighting */}
      <pointLight position={[-3.4, 2.2, -33.5]} intensity={11} distance={10} color="#28A97A" />
      <pointLight position={[0.0, 2.4, -36.0]} intensity={14} distance={12} color="#FF303F" />
      <pointLight position={[3.4, 2.2, -38.8]} intensity={14} distance={11} color="#7865FF" />

      {/* A. NammaClean — Municipal Urban Grid & Route Intelligence */}
      <group
        ref={cleanRef}
        position={[-2.6, 0.0, -33.6]}
        rotation={[0.2, 0.34, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('nammaclean');
        }}
      >
        <mesh geometry={basePlateGeo}>
          <meshPhysicalMaterial color="#101518" metalness={0.55} roughness={0.3} />
        </mesh>
        <lineSegments geometry={baseEdgeGeo}>
          <lineBasicMaterial
            color="#28A97A"
            transparent
            opacity={activeProjectId === 'nammaclean' ? 0.92 : 0.44}
          />
        </lineSegments>
        <instancedMesh
          ref={blocksMeshRef}
          args={[blockGeo, blockMat, CITY_BLOCKS.length]}
          frustumCulled={false}
        />
        <mesh geometry={routeGeo}>
          <meshBasicMaterial color="#3FD69B" transparent opacity={0.85} />
        </mesh>
        {[
          [-0.78, 0.22, 0.56],
          [-0.22, 0.28, -0.22],
          [0.32, 0.24, 0.26],
          [0.78, 0.3, -0.56],
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]}>
            <cylinderGeometry args={[0.032, 0.032, 0.24, 10]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#3FD69B' : '#53B8FF'} />
          </mesh>
        ))}
      </group>

      {/* B. NammaFix — Civic Street Chamber & Red/Amber Incident Signals */}
      <group
        ref={fixRef}
        position={[0.0, 0.22, -36.2]}
        rotation={[0.25, -0.16, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('nammafix');
        }}
      >
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[1.08, 1.12, 0.05, tier === 'mobile' ? 24 : 48]} />
          <meshPhysicalMaterial color="#14151B" metalness={0.58} roughness={0.25} />
        </mesh>
        <lineSegments geometry={crossStreetGeo}>
          <lineBasicMaterial color="#53B8FF" transparent opacity={0.55} />
        </lineSegments>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.59, 48]} />
          <meshBasicMaterial color="#FF303F" transparent opacity={0.62} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.96, 0.99, 48]} />
          <meshBasicMaterial color="#53B8FF" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Issue-report pins & floating report frame */}
        {[
          [-0.42, 0.34, 0.26, '#FF303F'],
          [0.44, 0.42, -0.22, '#F5B74F'],
          [0.06, 0.26, -0.52, '#53B8FF'],
        ].map(([bx, by, bz, col], idx) => (
          <group key={idx} position={[bx as number, (by as number) * 0.5, bz as number]}>
            <mesh>
              <cylinderGeometry args={[0.02, 0.02, by as number, 10]} />
              <meshBasicMaterial color={col as string} />
            </mesh>
            <mesh position={[0, (by as number) * 0.56, 0]}>
              <octahedronGeometry args={[0.068, 0]} />
              <meshBasicMaterial color={col as string} />
            </mesh>
          </group>
        ))}
      </group>

      {/* C. MigrationGuard — Mechanical Database Schema Vault */}
      <group
        ref={guardRef}
        position={[2.6, 0.05, -38.8]}
        rotation={[0.16, -0.34, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectProject('migrationguard');
        }}
      >
        {[-0.42, -0.14, 0.14, 0.42].map((layerY, idx) => (
          <group key={idx} position={[0, layerY, 0]}>
            <mesh geometry={schemaPlateGeo}>
              <meshPhysicalMaterial
                color="#14151B"
                metalness={0.5}
                roughness={0.2}
                transparent
                opacity={0.8}
              />
            </mesh>
            <lineSegments geometry={schemaEdgeGeo}>
              <lineBasicMaterial
                color={idx % 2 === 0 ? '#7865FF' : '#53B8FF'}
                transparent
                opacity={activeProjectId === 'migrationguard' ? 0.92 : 0.45}
              />
            </lineSegments>
          </group>
        ))}

        {/* Vertical data-flow conduit piston */}
        <mesh ref={conduitRef} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.95, 12]} />
          <meshBasicMaterial color="#53B8FF" transparent opacity={0.65} />
        </mesh>

        {/* GO / WARN / NO-GO validation gate prisms */}
        {[
          [-0.46, 0.62, '#3FD69B'],
          [0.0, 0.62, '#F5B74F'],
          [0.46, 0.62, '#FF303F'],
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
