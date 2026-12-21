import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface VoxelBustProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

interface VoxelColumn {
  x: number;
  y: number;
  baseDepth: number;
  edgeFactor: number;
  phase: number;
}

/**
 * Evaluates a signed anatomical bust silhouette and depth profile
 * in normalized coordinates: x in [-1.2, 1.2], y in [-1.05, 1.0].
 */
function evaluateBust(x: number, y: number): { inside: boolean; depth: number; edge: number } {
  const absX = Math.abs(x);
  let halfWidth = 0;
  let maxDepth = 0;

  if (y < -0.42) {
    // Shoulders & upper torso
    const t = THREE.MathUtils.clamp((y + 1.05) / 0.63, 0, 1);
    halfWidth = THREE.MathUtils.lerp(1.12, 0.42, Math.pow(t, 1.65));
    maxDepth = THREE.MathUtils.lerp(0.68, 0.44, t);
  } else if (y < -0.1) {
    // Neck column
    const t = (y + 0.42) / 0.32;
    halfWidth = THREE.MathUtils.lerp(0.32, 0.25, Math.sin(t * Math.PI * 0.5));
    maxDepth = 0.42;
  } else if (y < 0.56) {
    // Jawline, cheekbones & faceless visor plane
    const t = (y + 0.1) / 0.66;
    halfWidth = THREE.MathUtils.lerp(0.28, 0.46, Math.sin(t * Math.PI * 0.62));
    // Subtle brow ridge around t = 0.78
    const brow = Math.exp(-Math.pow((t - 0.78) * 6, 2)) * 0.08;
    maxDepth = THREE.MathUtils.lerp(0.46, 0.64, Math.sin(t * Math.PI * 0.75)) + brow;
  } else {
    // Cranial dome
    const t = THREE.MathUtils.clamp((y - 0.56) / 0.42, 0, 1);
    const dome = Math.sqrt(Math.max(0, 1 - t * t));
    halfWidth = 0.45 * dome;
    maxDepth = 0.62 * dome;
  }

  if (absX > halfWidth || halfWidth <= 0.02) {
    return { inside: false, depth: 0, edge: 0 };
  }

  const normR = absX / halfWidth;
  const profileCurve = Math.sqrt(Math.max(0.04, 1 - normR * normR));
  const depth = Math.max(0.14, maxDepth * profileCurve);
  return { inside: true, depth, edge: normR };
}

/**
 * Original procedural voxel-column & point-cloud faceless human bust
 * rendered in a single InstancedMesh draw call, framed by a CRT wireframe cage.
 */
export function VoxelBust({ tier, reducedMotion }: VoxelBustProps) {
  const groupRef = useRef<THREE.Group>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const cageMatRef = useRef<THREE.LineBasicMaterial>(null);
  const reticleRef = useRef<THREE.Mesh>(null);
  const { pointer } = useThree();

  const cols = tier === 'mobile' ? 24 : 36;
  const rows = tier === 'mobile' ? 34 : 48;
  const cellW = 2.3 / cols;
  const cellH = 2.08 / rows;

  const { columns, voxelGeo, voxelMat, pointGeo, pointMat, cageGeo } = useMemo(() => {
    const list: VoxelColumn[] = [];
    for (let r = 0; r < rows; r++) {
      const y = -1.04 + (r + 0.5) * cellH;
      for (let c = 0; c < cols; c++) {
        const x = -1.15 + (c + 0.5) * cellW;
        const res = evaluateBust(x, y);
        if (res.inside) {
          list.push({
            x,
            y,
            baseDepth: res.depth,
            edgeFactor: res.edge,
            phase: (r * 0.27 + c * 0.41) % (Math.PI * 2),
          });
        }
      }
    }

    const vGeo = new THREE.BoxGeometry(cellW * 0.78, cellH * 0.78, 1);
    const vMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      metalness: 0.72,
      roughness: 0.28,
    });

    // Point-cloud telemetry aura around the bust
    const pCount = tier === 'mobile' ? 220 : 560;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const ice = new THREE.Color('#53B8FF');
    const violet = new THREE.Color('#7865FF');
    const red = new THREE.Color('#FF303F');

    let placed = 0;
    let seed = 1;
    while (placed < pCount && seed < pCount * 12) {
      seed++;
      const rx = ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(seed * 78.233) * 43758.5453) % 1 + 1) % 1;
      const rz = ((Math.sin(seed * 39.425) * 43758.5453) % 1 + 1) % 1;
      const px = (rx - 0.5) * 2.5;
      const py = -1.05 + ry * 2.15;
      const check = evaluateBust(px * 0.92, py);
      if (check.inside || Math.abs(px) < 1.2) {
        const i3 = placed * 3;
        pPos[i3] = px * 1.08;
        pPos[i3 + 1] = py;
        pPos[i3 + 2] = (rz - 0.5) * 1.35;
        const cPick = placed % 19 === 0 ? red : placed % 2 === 0 ? ice : violet;
        pCol[i3] = cPick.r;
        pCol[i3 + 1] = cPick.g;
        pCol[i3 + 2] = cPick.b;
        placed++;
      }
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: tier === 'mobile' ? 0.032 : 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });

    // CRT wireframe backdrop grid
    const gridPts: THREE.Vector3[] = [];
    const gxMin = -2.2;
    const gxMax = 2.2;
    const gyMin = -1.5;
    const gyMax = 1.5;
    for (let x = gxMin; x <= gxMax + 0.01; x += 0.44) {
      gridPts.push(new THREE.Vector3(x, gyMin, -1.25));
      gridPts.push(new THREE.Vector3(x, gyMax, -1.25));
    }
    for (let y = gyMin; y <= gyMax + 0.01; y += 0.3) {
      gridPts.push(new THREE.Vector3(gxMin, y, -1.25));
      gridPts.push(new THREE.Vector3(gxMax, y, -1.25));
    }
    const cGeo = new THREE.BufferGeometry().setFromPoints(gridPts);

    return {
      columns: list,
      voxelGeo: vGeo,
      voxelMat: vMat,
      pointGeo: pGeo,
      pointMat: pMat,
      cageGeo: cGeo,
    };
  }, [cols, rows, cellW, cellH, tier]);

  // Initialize static instance transforms and per-column palette
  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const charcoal = new THREE.Color('#14151B');
    const obsidian = new THREE.Color('#232636');
    const ice = new THREE.Color('#53B8FF');
    const violet = new THREE.Color('#7865FF');
    const signal = new THREE.Color('#FF303F');
    const tempColor = new THREE.Color();

    columns.forEach((col, i) => {
      dummy.position.set(col.x, col.y, 0);
      dummy.scale.set(1, 1, col.baseDepth);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (i % 43 === 0 && col.edgeFactor > 0.68) {
        tempColor.copy(signal);
      } else if (col.x > 0.12 && col.edgeFactor > 0.55) {
        tempColor.copy(obsidian).lerp(ice, (col.edgeFactor - 0.5) * 1.45);
      } else if (col.x < -0.12 && col.edgeFactor > 0.55) {
        tempColor.copy(obsidian).lerp(violet, (col.edgeFactor - 0.5) * 1.45);
      } else {
        tempColor.copy(charcoal).lerp(obsidian, 1 - col.edgeFactor * 0.5);
      }
      mesh.setColorAt(i, tempColor);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [columns]);

  useEffect(() => {
    return () => {
      voxelGeo.dispose();
      voxelMat.dispose();
      pointGeo.dispose();
      pointMat.dispose();
      cageGeo.dispose();
    };
  }, [voxelGeo, voxelMat, pointGeo, pointMat, cageGeo]);

  const dummyRef = useRef(new THREE.Object3D());

  useFrame((state, delta) => {
    const group = groupRef.current;
    const mesh = instancedRef.current;
    if (!group || !mesh) return;

    const baseRotY = -0.32;
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      group.position.y = -0.08 + Math.sin(t * 0.85) * 0.04;

      // Subtle CRT column pulse on edge silhouettes (desktop/tablet only to save mobile GPU/CPU)
      if (tier !== 'mobile') {
        const dummy = dummyRef.current;
        for (let i = 0; i < columns.length; i++) {
          const col = columns[i];
          if (col.edgeFactor > 0.72) {
            const wave = Math.sin(t * 2.1 + col.phase) * 0.075;
            dummy.position.set(col.x, col.y, wave * 0.4);
            dummy.scale.set(1, 1, Math.max(0.1, col.baseDepth + wave));
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
          }
        }
        mesh.instanceMatrix.needsUpdate = true;
      }

      if (tier === 'desktop') {
        const targetY = baseRotY + pointer.x * 0.24;
        const targetX = pointer.y * -0.1;
        group.rotation.y = THREE.MathUtils.lerp(
          group.rotation.y,
          targetY,
          1 - Math.exp(-delta * 4)
        );
        group.rotation.x = THREE.MathUtils.lerp(
          group.rotation.x,
          targetX,
          1 - Math.exp(-delta * 4)
        );
      } else {
        group.rotation.y = baseRotY + Math.sin(t * 0.35) * 0.08;
      }

      if (pointsRef.current) {
        pointsRef.current.rotation.y = Math.sin(t * 0.22) * 0.06;
      }

      if (cageMatRef.current) {
        // Restrained CRT feed flicker
        cageMatRef.current.opacity = 0.16 + Math.sin(t * 7.5) * 0.025;
      }

      if (reticleRef.current) {
        reticleRef.current.rotation.z += delta * 0.15;
      }
    } else {
      group.rotation.y = baseRotY;
      group.rotation.x = 0;
    }
  });

  const xPos = tier === 'desktop' ? 1.55 : 0.0;
  const scale = tier === 'mobile' ? 0.85 : 1.08;

  return (
    <group position={[xPos, -0.08, 0]} scale={scale} ref={groupRef}>
      {/* Dramatic Hero Lighting */}
      <spotLight position={[-3.2, 3.6, 4.4]} angle={0.5} penumbra={0.8} intensity={32} color="#F2F0F7" />
      <pointLight position={[2.6, 0.8, 1.4]} intensity={20} distance={9} color="#53B8FF" />
      <pointLight position={[-2.6, 1.2, -1.6]} intensity={22} distance={9} color="#7865FF" />
      <pointLight position={[0.0, -1.6, -1.2]} intensity={6} distance={6} color="#FF303F" />

      {/* Instanced Voxel-Column Bust */}
      <instancedMesh
        ref={instancedRef}
        args={[voxelGeo, voxelMat, columns.length]}
        frustumCulled={false}
      />

      {/* Point-Cloud Fragment Aura */}
      <points ref={pointsRef} geometry={pointGeo} material={pointMat} />

      {/* CRT Wireframe Backdrop Grid */}
      <lineSegments geometry={cageGeo}>
        <lineBasicMaterial ref={cageMatRef} color="#53B8FF" transparent opacity={0.18} />
      </lineSegments>

      {/* Cranial Targeting Reticle */}
      <mesh ref={reticleRef} position={[0, 0.44, -0.2]} rotation={[0.15, 0, 0]}>
        <ringGeometry args={[1.18, 1.2, 64]} />
        <meshBasicMaterial color="#7865FF" transparent opacity={0.38} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
