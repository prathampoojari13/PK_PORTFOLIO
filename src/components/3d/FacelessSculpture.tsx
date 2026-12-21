import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ViewportTier } from '../../hooks/useViewportTier';

interface FacelessSculptureProps {
  tier: ViewportTier;
  reducedMotion: boolean;
}

/**
 * Procedural, original faceless 3D human bust constructed via sculpted
 * LatheGeometry vertex deformation, layered architectural contour lattice,
 * and precision orbital rings.
 */
export function FacelessSculpture({ tier, reducedMotion }: FacelessSculptureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const { pointer } = useThree();

  const radialSegments = tier === 'mobile' ? 40 : 68;

  // 1. Sculpted anatomical bust geometry (shoulders -> neck -> jawline -> cranium)
  const bustGeometry = useMemo(() => {
    const profilePoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.35), // Base center
      new THREE.Vector2(1.08, -1.35), // Torso base
      new THREE.Vector2(1.14, -1.05), // Lower chest / shoulder span
      new THREE.Vector2(1.02, -0.78), // Clavicle / upper shoulder
      new THREE.Vector2(0.56, -0.58), // Trapezius slope
      new THREE.Vector2(0.32, -0.42), // Neck base
      new THREE.Vector2(0.28, -0.15), // Neck column
      new THREE.Vector2(0.31, 0.04), // Chin / jaw transition
      new THREE.Vector2(0.45, 0.24), // Jawline / cheekbones
      new THREE.Vector2(0.49, 0.52), // Temple / brow level
      new THREE.Vector2(0.46, 0.78), // Upper cranium
      new THREE.Vector2(0.31, 0.98), // Crown curve
      new THREE.Vector2(0.0, 1.06), // Apex
    ];

    const curve = new THREE.SplineCurve(profilePoints);
    const sampled = curve.getPoints(54);
    const geo = new THREE.LatheGeometry(sampled, radialSegments);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Torso & shoulders: wider laterally (X), shallower front-to-back (Z)
      if (y < -0.45) {
        const torsoFactor = THREE.MathUtils.clamp((-0.45 - y) / 0.9, 0, 1);
        x *= 1 + torsoFactor * 0.26;
        z *= 1 - torsoFactor * 0.44;
      }

      // Cranium & faceless visor plane: elongated head depth + sleek planar face
      if (y > 0.02) {
        const headFactor = THREE.MathUtils.clamp((y - 0.02) / 0.95, 0, 1);
        x *= 0.86;
        z *= 1.06;

        // Subtle forward chin & brow projection, flattened faceless mask plane
        if (z > 0) {
          const faceMask = THREE.MathUtils.smoothstep(y, 0.08, 0.72);
          // Crisp architectural facet along the front face
          z = THREE.MathUtils.lerp(z, Math.min(z, 0.34 + 0.08 * Math.sin(headFactor * Math.PI)), faceMask * 0.78);
        } else {
          // Occipital curve at the back of the skull
          z *= 1.08;
        }
      }

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }, [radialSegments]);

  const obsidianMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#0c0d14'),
        metalness: 0.88,
        roughness: 0.26,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
        reflectivity: 0.9,
      }),
    []
  );

  const latticeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#7865FF'),
        wireframe: true,
        transparent: true,
        opacity: 0.09,
      }),
    []
  );

  useEffect(() => {
    return () => {
      bustGeometry.dispose();
      obsidianMaterial.dispose();
      latticeMaterial.dispose();
    };
  }, [bustGeometry, obsidianMaterial, latticeMaterial]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const baseRotY = -0.34;
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      // Subtle breathing/levitation cadence
      groupRef.current.position.y = -0.15 + Math.sin(t * 0.9) * 0.04;

      if (tier === 'desktop') {
        const targetY = baseRotY + pointer.x * 0.22;
        const targetX = pointer.y * -0.1;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          targetY,
          1 - Math.exp(-delta * 4)
        );
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          targetX,
          1 - Math.exp(-delta * 4)
        );
      } else {
        groupRef.current.rotation.y = baseRotY + Math.sin(t * 0.35) * 0.08;
      }

      if (ringARef.current) {
        ringARef.current.rotation.z += delta * 0.14;
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.z -= delta * 0.1;
      }
    } else {
      groupRef.current.rotation.y = baseRotY;
      groupRef.current.rotation.x = 0;
    }
  });

  // Position to the right on desktop so editorial typography has clean negative space on the left
  const xPos = tier === 'desktop' ? 1.55 : 0.0;
  const scale = tier === 'mobile' ? 0.84 : 1.05;

  return (
    <group position={[xPos, -0.15, 0]} scale={scale} ref={groupRef}>
      {/* Sculptural Lighting Rig */}
      <spotLight
        position={[-3.2, 3.8, 4.2]}
        angle={0.48}
        penumbra={0.85}
        intensity={26}
        color="#F2F0F7"
      />
      {/* Violet rim light carving the left silhouette */}
      <pointLight position={[-2.8, 1.4, -2.4]} intensity={18} distance={9} color="#7865FF" />
      {/* Ice-blue rim light highlighting the right edge & visor */}
      <pointLight position={[2.6, 0.4, -1.8]} intensity={16} distance={8} color="#53B8FF" />
      {/* Subtle under-chin bounce */}
      <pointLight position={[0.4, -1.4, 2.2]} intensity={3.5} distance={6} color="#53B8FF" />

      {/* Main Obsidian Faceless Bust */}
      <mesh geometry={bustGeometry} material={obsidianMaterial} castShadow receiveShadow />

      {/* Architectural Contour Lattice */}
      {tier !== 'mobile' && (
        <mesh geometry={bustGeometry} material={latticeMaterial} scale={1.014} />
      )}

      {/* Precision Orbital Rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.35, 0.25, 0]} position={[0, 0.48, 0]}>
        <torusGeometry args={[1.05, 0.006, 12, 96]} />
        <meshBasicMaterial color="#7865FF" transparent opacity={0.48} />
      </mesh>

      <mesh ref={ringBRef} rotation={[Math.PI / 1.85, -0.32, 0]} position={[0, -0.35, 0]}>
        <torusGeometry args={[1.45, 0.005, 12, 96]} />
        <meshBasicMaterial color="#53B8FF" transparent opacity={0.34} />
      </mesh>

      {/* Grounding Architectural Plinth */}
      <mesh position={[0, -1.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.18, 64]} />
        <meshBasicMaterial color="#53B8FF" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
