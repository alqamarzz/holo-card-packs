import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ExperiencePhase, PackVariant } from '../data/cards';
import {
  getPackBodyGeometry,
  getPackTextureCached,
  getShadowTexture,
  getStarMascotGeometry,
} from '../utils/cache';
import { starMascotFragmentShader, starMascotVertexShader } from '../shaders/holoShaders';
import { MascotFace } from './MascotFace';
import { RainbowState } from './HolographicEffect';

export interface PackAnimState {
  scale: number;
  y: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  shake: number;
  tearStripProgress: number; // 0 = intact, 1 = curled/peeled away
  squint: boolean;
  opacity: number;
}

interface PackProps {
  variant: PackVariant;
  phase: ExperiencePhase;
  animRef: React.MutableRefObject<PackAnimState>;
  rainbowRef: React.MutableRefObject<RainbowState>;
  onOpen: (opts?: { startTearProgress?: number; skipTear?: boolean }) => void;
  responsiveScale: number;
}

const NO_RAYCAST = () => null;

export const Pack: React.FC<PackProps> = React.memo(({
  variant,
  phase,
  animRef,
  rainbowRef,
  onOpen,
  responsiveScale,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);
  const tearStripRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const [isDraggingTear, setIsDraggingTear] = useState(false);

  const draggingRef = useRef(false);
  const dragStartUvX = useRef(0);
  const dragMovedRef = useRef(false);

  const packGeo = useMemo(() => getPackBodyGeometry(), []);
  const starGeo = useMemo(() => getStarMascotGeometry(), []);
  const shadowTex = useMemo(() => getShadowTexture(), []);
  const frontTex = useMemo(() => getPackTextureCached(variant), [variant]);

  const tearStripGeo = useMemo(() => {
    return new THREE.PlaneGeometry(1.96, 0.24, 1, 1);
  }, []);

  useEffect(() => {
    if (phase !== 'idle') {
      setHovered(false);
      setIsDraggingTear(false);
      draggingRef.current = false;
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'idle') {
      document.body.style.cursor = isDraggingTear ? 'grabbing' : hovered ? 'pointer' : 'auto';
    }
    return () => {
      if (phase === 'idle') {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered, isDraggingTear, phase]);

  // Global pointer-up safety net so releasing drag outside the pack snaps cleanly back sealed
  useEffect(() => {
    const onWinUp = () => {
      if (!draggingRef.current || phase !== 'idle') return;
      draggingRef.current = false;
      setIsDraggingTear(false);
      const currentTear = animRef.current.tearStripProgress;

      if (!dragMovedRef.current) {
        // Clean single click -> run full left-to-right tear animation to 100%, then burst!
        onOpen({ startTearProgress: 0 });
      } else if (currentTear >= 0.9) {
        // Fully torn across -> burst open immediately with round card reveal!
        animRef.current.tearStripProgress = 1;
        rainbowRef.current.tearProgress = 1;
        onOpen({ startTearProgress: 1, skipTear: true });
      } else {
        // NOT fully torn yet -> pack stays sealed and smoothly re-seals!
        gsap.killTweensOf(animRef.current);
        gsap.killTweensOf(rainbowRef.current);
        gsap.to(animRef.current, {
          tearStripProgress: 0,
          shake: 0,
          scale: 1,
          duration: 0.36,
          ease: 'power2.out',
          onComplete: () => {
            animRef.current.squint = false;
          },
        });
        gsap.to(rainbowRef.current, {
          tearProgress: 0,
          fade: 0,
          duration: 0.32,
          ease: 'power2.out',
        });
      }
    };

    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
    return () => {
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
    };
  }, [phase, animRef, rainbowRef, onOpen]);

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const a = animRef.current;
    const dt = Math.min(delta, 0.05);

    if (a.opacity <= 0.01) {
      if (rootRef.current && rootRef.current.visible) {
        rootRef.current.visible = false;
      }
      if (shadowRef.current && shadowRef.current.visible) {
        shadowRef.current.visible = false;
      }
      return;
    }

    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = t;
      starMatRef.current.uniforms.uPointer.value.lerp(state.pointer, 0.12);
    }

    if (rootRef.current) {
      rootRef.current.visible = true;
      const shakeX = a.shake > 0 ? (Math.sin(t * 72) * 0.055 + Math.cos(t * 53) * 0.025) * a.shake : 0;
      const shakeZ = a.shake > 0 ? Math.sin(t * 64 + 1.2) * 0.04 * a.shake : 0;

      rootRef.current.position.x = shakeX;
      rootRef.current.position.y = a.y;
      rootRef.current.rotation.z = a.rotZ + shakeZ;

      const hoverScale = hovered && phase === 'idle' && !draggingRef.current ? 1.045 : 1.0;
      const targetScale = a.scale * responsiveScale * hoverScale;
      const currScale = rootRef.current.scale.x || targetScale;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(currScale, targetScale, 11, dt)
      );
    }

    if (floatRef.current) {
      const isIdle = phase === 'idle' && !draggingRef.current;
      const bob = isIdle ? Math.sin(t * 1.9) * 0.08 : 0;
      const targetRotY = isIdle ? state.pointer.x * 0.22 + Math.sin(t * 0.8) * 0.055 : a.rotY;
      const targetRotX = isIdle ? -state.pointer.y * 0.16 + Math.cos(t * 0.9) * 0.03 : a.rotX;
      floatRef.current.position.y = THREE.MathUtils.damp(floatRef.current.position.y, bob, 7.5, dt);
      floatRef.current.rotation.y = THREE.MathUtils.damp(floatRef.current.rotation.y, targetRotY, 7.5, dt);
      floatRef.current.rotation.x = THREE.MathUtils.damp(floatRef.current.rotation.x, targetRotX, 7.5, dt);
    }

    // Ultra-fast smooth peel-away transform for the top foil strip
    if (tearStripRef.current) {
      const p = THREE.MathUtils.clamp(a.tearStripProgress, 0, 1);
      const show = p > 0.005 && p < 0.995;
      tearStripRef.current.visible = show;
      if (show) {
        const ease = p * p;
        tearStripRef.current.position.set(
          ease * 1.85,
          1.19 + Math.sin(p * Math.PI * 0.82) * 0.36 - Math.max(0, p - 0.55) * 0.65,
          0.08 + p * 0.55
        );
        tearStripRef.current.rotation.set(
          -p * 0.8,
          p * 1.1,
          -p * 0.72
        );
        tearStripRef.current.scale.set(Math.max(0.15, 1 - p * 0.45), 1, 1);
      }
    }

    // Soft ambient shadow beneath pack reacts to height & opacity
    if (shadowRef.current) {
      shadowRef.current.visible = true;
      const bobShadow = phase === 'idle' ? 1 - Math.sin(t * 1.9) * 0.08 : 1;
      const visibleFade = a.y < -1.2 ? THREE.MathUtils.clamp(1 + (a.y + 1.2) * 0.42, 0, 1) : 1;
      shadowRef.current.scale.set(
        2.35 * responsiveScale * bobShadow * (hovered && phase === 'idle' ? 1.06 : 1),
        0.58 * responsiveScale * bobShadow,
        1
      );
      shadowRef.current.position.y = -1.78 * responsiveScale;
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.72 * a.opacity * visibleFade;
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'idle') return;
    e.stopPropagation();
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartUvX.current = e.uv ? e.uv.x : 0;
    setIsDraggingTear(true);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'idle' || !draggingRef.current || !e.uv) return;
    e.stopPropagation();
    const dx = e.uv.x - dragStartUvX.current;
    if (Math.abs(dx) > 0.03) {
      dragMovedRef.current = true;
      const p = THREE.MathUtils.clamp(dx / 0.72, 0, 1);
      animRef.current.tearStripProgress = p;
      animRef.current.shake = p * 0.85;
      animRef.current.scale = 1 + p * 0.08;
      animRef.current.squint = p > 0.05;
      rainbowRef.current.tearProgress = p;
      rainbowRef.current.burstProgress = 0;
      rainbowRef.current.fade = p > 0.01 ? 1 : 0;

      // Auto-burst the exact instant user tears all the way to 100%!
      if (p >= 0.98) {
        draggingRef.current = false;
        setIsDraggingTear(false);
        animRef.current.tearStripProgress = 1;
        rainbowRef.current.tearProgress = 1;
        onOpen({ startTearProgress: 1, skipTear: true });
      }
    }
  };

  return (
    <group>
      {/* STATIONARY invisible hit plane outside tilted group -> zero hover jitter + drag-to-tear! */}
      {phase === 'idle' && (
        <mesh
          position={[0, 0, 0.5]}
          scale={[responsiveScale, responsiveScale, 1]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
        >
          <planeGeometry args={[2.2, 2.92]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={rootRef} position={[0, 0, 0]}>
        <group ref={floatRef}>
          {/* Main Puffed Foil Packet Body */}
          <mesh geometry={packGeo} raycast={NO_RAYCAST}>
            <meshPhysicalMaterial
              map={frontTex}
              roughness={0.28}
              metalness={0.24}
              clearcoat={0.72}
              clearcoatRoughness={0.2}
              reflectivity={0.82}
            />
          </mesh>

          {/* Top Tear-Off Curling Foil Strip */}
          <mesh
            ref={tearStripRef}
            geometry={tearStripGeo}
            position={[0, 1.19, 0.08]}
            visible={false}
            raycast={NO_RAYCAST}
          >
            <meshStandardMaterial
              color={variant.crimpTint}
              roughness={0.24}
              metalness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Adorable Puffed Holographic 4-Pointed Diamond Sparkle Mascot */}
          <group position={[0, -0.14, 0.305]} scale={0.98} rotation={[0, 0, -0.06]}>
            <mesh geometry={starGeo} raycast={NO_RAYCAST}>
              <shaderMaterial
                ref={starMatRef}
                vertexShader={starMascotVertexShader}
                fragmentShader={starMascotFragmentShader}
                uniforms={starUniforms}
              />
            </mesh>

            {/* Cute Expressive Kawaii Face (squints "> <" while tearing!) */}
            <MascotFace
              position={[0, -0.02, 0.225]}
              scale={0.95}
              blushColor="#FF72A6"
              squint={phase === 'opening' || isDraggingTear}
              hovered={hovered}
              seed={1.5}
            />
          </group>
        </group>
      </group>

      {/* Soft Floating Ambient Shadow Underneath */}
      <mesh ref={shadowRef} position={[0, -1.78, -0.4]} raycast={NO_RAYCAST}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.72} depthWrite={false} />
      </mesh>
    </group>
  );
});
Pack.displayName = 'Pack';
