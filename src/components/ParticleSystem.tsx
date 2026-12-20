import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSparkleGeometry } from '../utils/cache';

const CONFETTI_COUNT = 150;
const SPARKLE_COUNT = 44;

const CONFETTI_COLORS = [
  '#FACC15', // championship gold
  '#F59E0B', // amber foil
  '#38BDF8', // electric cyan
  '#818CF8', // ice indigo
  '#A855F7', // royal violet
  '#34D399', // chrome emerald
  '#F472B6', // neon magenta
  '#FFFFFF', // pure sparkle white
];

interface ConfettiPiece {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: THREE.Vector3;
  life: number;
  maxLife: number;
  phase: number;
  alive: boolean;
}

interface SparklePiece {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
  alive: boolean;
}

interface ParticleSystemProps {
  burstKey: number;
  clearKey: number;
  originY?: number;
}

/**
 * High-performance InstancedMesh confetti & rainbow sparkle burst system.
 * Sleeps with zero GPU uploads when all particles finish!
 */
export const ParticleSystem: React.FC<ParticleSystemProps> = React.memo(({
  burstKey,
  clearKey,
  originY = 0.85,
}) => {
  const confettiRef = useRef<THREE.InstancedMesh>(null);
  const sparklesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const activeConfettiRef = useRef(false);
  const activeSparklesRef = useRef(false);

  const confettiPieces = useRef<ConfettiPiece[]>([]);
  const sparklePieces = useRef<SparklePiece[]>([]);
  const sparkleGeo = useMemo(() => getSparkleGeometry(), []);

  // Initialize instance pools and color palettes once
  useEffect(() => {
    confettiPieces.current = Array.from({ length: CONFETTI_COUNT }, () => ({
      pos: new THREE.Vector3(0, -100, 0),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(),
      rotVel: new THREE.Vector3(),
      scale: new THREE.Vector3(1, 1, 1),
      life: 0,
      maxLife: 1,
      phase: Math.random() * Math.PI * 2,
      alive: false,
    }));

    sparklePieces.current = Array.from({ length: SPARKLE_COUNT }, () => ({
      pos: new THREE.Vector3(0, -100, 0),
      vel: new THREE.Vector3(),
      size: 1,
      life: 0,
      maxLife: 1,
      phase: Math.random() * Math.PI * 2,
      alive: false,
    }));

    const color = new THREE.Color();
    dummy.position.set(0, -100, 0);
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();

    if (confettiRef.current) {
      for (let i = 0; i < CONFETTI_COUNT; i++) {
        color.set(CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
        confettiRef.current.setColorAt(i, color);
        confettiRef.current.setMatrixAt(i, dummy.matrix);
      }
      confettiRef.current.instanceMatrix.needsUpdate = true;
      if (confettiRef.current.instanceColor) {
        confettiRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (sparklesRef.current) {
      for (let i = 0; i < SPARKLE_COUNT; i++) {
        color.set(CONFETTI_COLORS[(i * 2) % CONFETTI_COLORS.length]);
        sparklesRef.current.setColorAt(i, color);
        sparklesRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparklesRef.current.instanceMatrix.needsUpdate = true;
      if (sparklesRef.current.instanceColor) {
        sparklesRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [dummy]);

  // Smoothly accelerate leftover confetti fade when user clicks "Open another pack"
  useEffect(() => {
    if (clearKey === 0) return;
    confettiPieces.current.forEach((p) => {
      if (p.alive && p.life < p.maxLife * 0.72) {
        p.life = p.maxLife * 0.74;
        p.maxLife = p.life + 0.45;
      }
    });
    sparklePieces.current.forEach((s) => {
      if (s.alive) {
        s.maxLife = Math.min(s.maxLife, s.life + 0.25);
      }
    });
  }, [clearKey]);

  // Trigger dramatic upward rainbow eruption on every pack burst
  useEffect(() => {
    if (burstKey === 0) return;

    confettiPieces.current.forEach((p, idx) => {
      const spreadX = (Math.random() - 0.5) * 1.4;
      const angle = (Math.random() - 0.5) * Math.PI * 0.92;
      const speed = 3.2 + Math.random() * 5.8;
      p.pos.set(spreadX, originY + (Math.random() - 0.3) * 0.4, (Math.random() - 0.5) * 1.4);
      p.vel.set(
        Math.sin(angle) * speed * 1.25,
        Math.cos(angle) * speed * 0.95 + 1.8,
        (Math.random() - 0.5) * 2.5
      );
      p.rot.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      p.rotVel.set(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 9
      );
      const longStrip = idx % 3 === 0;
      p.scale.set(
        longStrip ? 0.065 + Math.random() * 0.04 : 0.075 + Math.random() * 0.055,
        longStrip ? 0.14 + Math.random() * 0.08 : 0.075 + Math.random() * 0.055,
        1
      );
      p.life = 0;
      p.maxLife = 2.6 + Math.random() * 2.2;
      p.phase = Math.random() * Math.PI * 2;
      p.alive = true;
    });

    sparklePieces.current.forEach((s) => {
      const angle = (Math.random() - 0.5) * Math.PI * 1.15;
      const speed = 1.6 + Math.random() * 4.2;
      s.pos.set((Math.random() - 0.5) * 1.3, originY + 0.15, (Math.random() - 0.5) * 1.4);
      s.vel.set(
        Math.sin(angle) * speed * 1.35,
        Math.abs(Math.cos(angle)) * speed + 0.9,
        (Math.random() - 0.5) * 1.4
      );
      s.size = 0.45 + Math.random() * 0.95;
      s.life = 0;
      s.maxLife = 1.2 + Math.random() * 1.4;
      s.phase = Math.random() * Math.PI * 2;
      s.alive = true;
    });

    activeConfettiRef.current = true;
    activeSparklesRef.current = true;
  }, [burstKey, originY]);

  useFrame((state, delta) => {
    // Sleep completely with ZERO GPU uploads when idle
    if (!activeConfettiRef.current && !activeSparklesRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (activeConfettiRef.current && confettiRef.current) {
      let aliveCount = 0;
      for (let i = 0; i < CONFETTI_COUNT; i++) {
        const p = confettiPieces.current[i];
        if (!p.alive) continue;

        p.life += dt;
        if (p.life >= p.maxLife) {
          p.alive = false;
          dummy.position.set(0, -100, 0);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          confettiRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }

        aliveCount++;
        p.vel.y -= 5.2 * dt;
        p.vel.multiplyScalar(1 - Math.min(0.95, 1.35 * dt));
        p.pos.x += (p.vel.x + Math.sin(t * 4.5 + p.phase) * 0.65) * dt;
        p.pos.y += p.vel.y * dt;
        p.pos.z += (p.vel.z + Math.cos(t * 3.8 + p.phase) * 0.35) * dt;

        p.rot.x += p.rotVel.x * dt;
        p.rot.y += p.rotVel.y * dt;
        p.rot.z += p.rotVel.z * dt;

        const fadeOut =
          p.life > p.maxLife * 0.68 ? 1 - (p.life - p.maxLife * 0.68) / (p.maxLife * 0.32) : 1;
        const popIn = Math.min(1, p.life * 10);
        const s = Math.max(0.0001, fadeOut * popIn);

        dummy.position.copy(p.pos);
        dummy.rotation.copy(p.rot);
        dummy.scale.set(p.scale.x * s, p.scale.y * s, 1);
        dummy.updateMatrix();
        confettiRef.current.setMatrixAt(i, dummy.matrix);
      }
      confettiRef.current.instanceMatrix.needsUpdate = true;
      if (aliveCount === 0) activeConfettiRef.current = false;
    }

    if (activeSparklesRef.current && sparklesRef.current) {
      let aliveCount = 0;
      for (let i = 0; i < SPARKLE_COUNT; i++) {
        const s = sparklePieces.current[i];
        if (!s.alive) continue;

        s.life += dt;
        if (s.life >= s.maxLife) {
          s.alive = false;
          dummy.position.set(0, -100, 0);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          sparklesRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }

        aliveCount++;
        s.vel.multiplyScalar(1 - Math.min(0.95, 1.9 * dt));
        s.pos.addScaledVector(s.vel, dt);
        s.pos.y += Math.sin(t * 2.5 + s.phase) * 0.12 * dt;

        const progress = s.life / s.maxLife;
        const twinkle = 0.72 + 0.28 * Math.sin(t * 18 + s.phase);
        const envelope = Math.sin(Math.min(1, progress) * Math.PI);
        const scaleVal = Math.max(0.0001, s.size * envelope * twinkle);

        dummy.position.copy(s.pos);
        dummy.rotation.set(0, 0, Math.sin(t * 2.5 + s.phase) * 0.35);
        dummy.scale.setScalar(scaleVal);
        dummy.updateMatrix();
        sparklesRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparklesRef.current.instanceMatrix.needsUpdate = true;
      if (aliveCount === 0) activeSparklesRef.current = false;
    }
  });

  return (
    <group renderOrder={4}>
      <instancedMesh ref={confettiRef} args={[undefined, undefined, CONFETTI_COUNT]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={sparklesRef} args={[sparkleGeo, undefined, SPARKLE_COUNT]} frustumCulled={false}>
        <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0.95} />
      </instancedMesh>
    </group>
  );
});
ParticleSystem.displayName = 'ParticleSystem';
