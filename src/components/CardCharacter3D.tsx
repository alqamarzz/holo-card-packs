import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { CardId } from '../data/cards';
import { getNovaStarGeometry } from '../utils/cache';
import { MascotFace } from './MascotFace';

interface CardCharacter3DProps {
  id: CardId;
  hovered: boolean;
  seed: number;
}

/**
 * Real glossy 3D sculptural character rendered directly inside each card's art window!
 * Uses shared geometry caching and lightweight physical/standard materials for silky 60 FPS.
 */
export const CardCharacter3D: React.FC<CardCharacter3DProps> = React.memo(({ id, hovered, seed }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  // Only allocate/fetch the Nova star geometry for Nova card!
  const starGeo = useMemo(() => (id === 'nova' ? getNovaStarGeometry() : null), [id]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);

    const bobAmp = hovered ? 0.036 : 0.02;
    const targetY = 0.42 + Math.sin(t * 2.0 + seed) * bobAmp;
    const targetZ = hovered ? 0.21 : 0.16;
    const targetScale = hovered ? 1.06 : 1.0;

    g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 8.5, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, targetZ, 8.5, dt);
    const currS = g.scale.z || 1;
    const baseS = THREE.MathUtils.damp(currS, targetScale, 8.5, dt);
    g.scale.setScalar(baseS);

    if (id === 'cubit') {
      g.rotation.y = -0.34 + Math.sin(t * 1.4 + seed) * 0.1 + (hovered ? 0.14 : 0);
      g.rotation.x = 0.18 + Math.cos(t * 1.1 + seed) * 0.05;
      g.rotation.z = Math.sin(t * 0.9 + seed) * 0.04;
    } else if (id === 'nova') {
      g.rotation.z = Math.sin(t * 1.5 + seed) * 0.1 + (hovered ? 0.12 : 0);
      g.rotation.y = Math.sin(t * 1.2 + seed) * 0.16;
    } else if (id === 'ringo') {
      g.rotation.y = Math.sin(t * 1.0 + seed) * 0.08;
      g.rotation.z = Math.cos(t * 0.9 + seed) * 0.03;
      if (ringRef.current) {
        ringRef.current.rotation.x = Math.PI / 2 + Math.cos(t * 0.9 + seed) * 0.04;
        ringRef.current.rotation.z = Math.sin(t * 1.2 + seed) * 0.06;
      }
    } else if (id === 'blip') {
      const squash = 1 + Math.sin(t * 2.6 + seed) * (hovered ? 0.05 : 0.02);
      g.scale.set(baseS / Math.sqrt(squash), baseS * squash, baseS);
      g.rotation.y = Math.sin(t * 1.3 + seed) * 0.09;
    } else {
      g.rotation.y = Math.sin(t * 1.3 + seed) * 0.2 + (hovered ? 0.16 : 0);
      g.rotation.x = 0.08 + Math.cos(t * 1.1 + seed) * 0.08;
      g.rotation.z = Math.sin(t * 0.8 + seed) * 0.06;
    }
  });

  if (id === 'cubit') {
    return (
      <group ref={groupRef} position={[0, 0.42, 0.16]}>
        <RoundedBox args={[0.66, 0.66, 0.6]} radius={0.14} smoothness={4}>
          <meshStandardMaterial
            color="#CAFF4A"
            emissive="#66B81A"
            emissiveIntensity={0.14}
            roughness={0.2}
            metalness={0.08}
          />
        </RoundedBox>
        <MascotFace
          position={[0, -0.01, 0.308]}
          scale={0.86}
          blushColor="#9CF22C"
          hovered={hovered}
          hoverExpression="wink"
          seed={seed}
        />
      </group>
    );
  }

  if (id === 'nova' && starGeo) {
    return (
      <group ref={groupRef} position={[0, 0.42, 0.16]}>
        <mesh geometry={starGeo}>
          <meshStandardMaterial
            color="#FFD93B"
            emissive="#FF9900"
            emissiveIntensity={0.22}
            roughness={0.18}
            metalness={0.38}
          />
        </mesh>
        <MascotFace
          position={[0, -0.02, 0.182]}
          scale={0.78}
          blushColor="#FF6B9E"
          hovered={hovered}
          hoverExpression="happy"
          seed={seed}
        />
      </group>
    );
  }

  if (id === 'ringo') {
    return (
      <group ref={groupRef} position={[0, 0.42, 0.16]}>
        {/* Glossy Royal Blue Planet */}
        <mesh>
          <sphereGeometry args={[0.32, 24, 24]} />
          <meshStandardMaterial
            color="#4C6FFF"
            emissive="#1C34B5"
            emissiveIntensity={0.2}
            roughness={0.16}
            metalness={0.14}
          />
        </mesh>
        {/* Tilted Glowing Cyan-Lime Saturn Ring */}
        <group position={[0, -0.055, 0]} rotation={[0.26, 0, -0.2]}>
          <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} scale={[1.14, 0.96, 0.42]}>
            <torusGeometry args={[0.45, 0.054, 12, 42]} />
            <meshStandardMaterial
              color="#86FFE6"
              emissive="#32E8C8"
              emissiveIntensity={0.44}
              roughness={0.2}
              metalness={0.2}
            />
          </mesh>
        </group>
        <MascotFace
          position={[0, 0.075, 0.305]}
          scale={0.68}
          blushColor="#FF8AD4"
          hovered={hovered}
          hoverExpression="surprised"
          seed={seed}
        />
      </group>
    );
  }

  if (id === 'blip') {
    return (
      <group ref={groupRef} position={[0, 0.42, 0.16]}>
        {/* Glossy coral-red bubble character */}
        <mesh>
          <sphereGeometry args={[0.38, 28, 28]} />
          <meshStandardMaterial
            color="#FF625B"
            emissive="#C82828"
            emissiveIntensity={0.1}
            roughness={0.1}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[-0.17, 0.19, 0.29]} scale={[1.1, 0.7, 0.3]} rotation={[0, -0.3, 0.6]}>
          <sphereGeometry args={[0.068, 10, 10]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
        </mesh>
        <MascotFace
          position={[0, -0.02, 0.365]}
          scale={0.84}
          blushColor="#FF3D66"
          hovered={hovered}
          hoverExpression="giggle"
          seed={seed}
        />
      </group>
    );
  }

  // FACET — purple faceted crystal gem!
  return (
    <group ref={groupRef} position={[0, 0.42, 0.16]}>
      <mesh scale={[0.92, 1.06, 0.88]}>
        <icosahedronGeometry args={[0.39, 0]} />
        <meshStandardMaterial
          color="#A56BFF"
          emissive="#581ED4"
          emissiveIntensity={0.28}
          roughness={0.14}
          metalness={0.55}
          flatShading
        />
      </mesh>
      <mesh rotation={[0.5, 0.8, 0.2]} scale={1.14}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial
          color="#D5B3FF"
          transparent
          opacity={0.22}
          roughness={0.08}
          metalness={0.65}
          flatShading
        />
      </mesh>
      <MascotFace
        position={[0, 0.0, 0.35]}
        scale={0.76}
        blushColor="#E284FF"
        eyeColor="#1A0B3B"
        hovered={hovered}
        hoverExpression="smug"
        seed={seed}
      />
    </group>
  );
});
CardCharacter3D.displayName = 'CardCharacter3D';
