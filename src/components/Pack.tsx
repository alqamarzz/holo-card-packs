import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ExperiencePhase, PackVariant } from '../data/cards';
import {
  getPackBodyGeometry,
  getPackSplitGeometries,
  getPackTextureCached,
  getShadowTexture,
  getStarMascotGeometry,
} from '../utils/cache';
import {
  packTearSlitFragmentShader,
  packTearSlitVertexShader,
  packTopTearFragmentShader,
  packTopTearVertexShader,
  starMascotFragmentShader,
  starMascotVertexShader,
} from '../shaders/holoShaders';
import { MascotFace } from './MascotFace';
import { RainbowState } from './HolographicEffect';

export interface PackAnimState {
  scale: number;
  y: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  shake: number;
  tearStripProgress: number; // 0 = sealed, 1 = fully torn left-to-right
  stripFlyProgress: number;  // 0 = still attached/curled, 1 = whipped off upper-right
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
  const intactMeshRef = useRef<THREE.Mesh>(null);
  const bottomMeshRef = useRef<THREE.Mesh>(null);
  const stripRootRef = useRef<THREE.Group>(null);
  const stripFloatRef = useRef<THREE.Group>(null);
  const stripMeshRef = useRef<THREE.Mesh>(null);
  const slitMeshRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const stripMatRef = useRef<THREE.ShaderMaterial>(null);
  const slitMatRef = useRef<THREE.ShaderMaterial>(null);

  const [hovered, setHovered] = useState(false);
  const [isDraggingTear, setIsDraggingTear] = useState(false);

  const draggingRef = useRef(false);
  const dragStartUvX = useRef(0);
  const dragMovedRef = useRef(false);

  const intactGeo = useMemo(() => getPackBodyGeometry(), []);
  const { bottomGeo, topGeo, slitGeo } = useMemo(() => getPackSplitGeometries(), []);
  const starGeo = useMemo(() => getStarMascotGeometry(), []);
  const shadowTex = useMemo(() => getShadowTexture(), []);
  const frontTex = useMemo(() => getPackTextureCached(variant), [variant]);

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const stripUniforms = useMemo(
    () => ({
      uMap: { value: frontTex },
      uTearProgress: { value: 0 },
      uBurstProgress: { value: 0 },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const slitUniforms = useMemo(
    () => ({
      uTearProgress: { value: 0 },
      uTime: { value: 0 },
    }),
    []
  );

  // Swap pack texture seamlessly on replay without rebuilding shader program!
  useEffect(() => {
    stripUniforms.uMap.value = frontTex;
  }, [frontTex, stripUniforms]);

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

  // Global pointer-up safety net so releasing drag early re-seals the pack smoothly
  useEffect(() => {
    const onWinUp = () => {
      if (!draggingRef.current || phase !== 'idle') return;
      draggingRef.current = false;
      setIsDraggingTear(false);
      const currentTear = animRef.current.tearStripProgress;

      if (!dragMovedRef.current) {
        onOpen({ startTearProgress: 0 });
      } else if (currentTear >= 0.92) {
        animRef.current.tearStripProgress = 1;
        rainbowRef.current.tearProgress = 1;
        onOpen({ startTearProgress: 1, skipTear: true });
      } else {
        gsap.killTweensOf(animRef.current);
        gsap.killTweensOf(rainbowRef.current);
        gsap.to(animRef.current, {
          tearStripProgress: 0,
          stripFlyProgress: 0,
          shake: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power2.out',
          onComplete: () => {
            animRef.current.squint = false;
          },
        });
        gsap.to(rainbowRef.current, {
          tearProgress: 0,
          fade: 0,
          duration: 0.36,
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

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const a = animRef.current;
    const dt = Math.min(delta, 0.05);

    const showPack = a.opacity > 0.01;
    const isTearingOrTorn = a.tearStripProgress > 0.002 || a.stripFlyProgress > 0.002;
    const showDetachedStrip = (showPack && isTearingOrTorn) || (a.stripFlyProgress > 0.005 && a.stripFlyProgress < 0.99);

    if (rootRef.current) {
      rootRef.current.visible = showPack;
    }
    if (shadowRef.current) {
      shadowRef.current.visible = showPack;
    }
    // Factory-sealed intact mesh while untorn (ZERO seam line!); switch to split mesh only when tearing!
    if (intactMeshRef.current) {
      intactMeshRef.current.visible = showPack && !isTearingOrTorn;
    }
    if (bottomMeshRef.current) {
      bottomMeshRef.current.visible = showPack && isTearingOrTorn;
    }
    if (stripRootRef.current) {
      stripRootRef.current.visible = showDetachedStrip;
    }

    // Always keep strip & slit shader uniforms strictly in sync even when hidden
    if (stripMatRef.current) {
      stripMatRef.current.uniforms.uTearProgress.value = a.tearStripProgress;
      stripMatRef.current.uniforms.uBurstProgress.value = a.stripFlyProgress;
      stripMatRef.current.uniforms.uTime.value = t;
    }
    if (slitMatRef.current) {
      slitMatRef.current.uniforms.uTearProgress.value = a.tearStripProgress;
      slitMatRef.current.uniforms.uTime.value = t;
    }
    if (slitMeshRef.current) {
      slitMeshRef.current.visible = showPack && a.tearStripProgress > 0.01;
    }

    if (!showPack && !showDetachedStrip) return;

    const hoverScale = hovered && phase === 'idle' && !draggingRef.current ? 1.045 : 1.0;
    const targetScale = a.scale * responsiveScale * hoverScale;
    const shakeX = a.shake > 0 ? (Math.sin(t * 72) * 0.048 + Math.cos(t * 53) * 0.022) * a.shake : 0;
    const shakeZ = a.shake > 0 ? Math.sin(t * 64 + 1.2) * 0.036 * a.shake : 0;

    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = t;
      starMatRef.current.uniforms.uPointer.value.lerp(state.pointer, 0.12);
    }

    const isIdle = phase === 'idle' && !draggingRef.current;
    const bob = isIdle ? Math.sin(t * 1.9) * 0.08 : 0;
    const targetRotY = isIdle ? state.pointer.x * 0.22 + Math.sin(t * 0.8) * 0.055 : a.rotY;
    const targetRotX = isIdle ? -state.pointer.y * 0.16 + Math.cos(t * 0.9) * 0.03 : a.rotX;

    if (rootRef.current && showPack) {
      rootRef.current.position.x = shakeX;
      rootRef.current.position.y = a.y;
      rootRef.current.rotation.z = a.rotZ + shakeZ;
      const currScale = rootRef.current.scale.x || targetScale;
      rootRef.current.scale.setScalar(THREE.MathUtils.damp(currScale, targetScale, 11, dt));
    }

    if (floatRef.current && showPack) {
      floatRef.current.position.y = THREE.MathUtils.damp(floatRef.current.position.y, bob, 7.5, dt);
      floatRef.current.rotation.y = THREE.MathUtils.damp(floatRef.current.rotation.y, targetRotY, 7.5, dt);
      floatRef.current.rotation.x = THREE.MathUtils.damp(floatRef.current.rotation.x, targetRotX, 7.5, dt);
    }

    // Top foil strip tracks the sealed pack identically during idle & tear,
    // then detaches at y=0 and whips off upper-right while the bottom pouch drops away!
    if (stripRootRef.current && showDetachedStrip) {
      const detached = a.stripFlyProgress > 0.005;
      stripRootRef.current.position.x = detached ? 0 : shakeX;
      stripRootRef.current.position.y = detached ? 0 : a.y;
      stripRootRef.current.rotation.z = detached ? 0 : a.rotZ + shakeZ;
      const currS = stripRootRef.current.scale.x || targetScale;
      if (!detached) {
        stripRootRef.current.scale.setScalar(THREE.MathUtils.damp(currS, targetScale, 11, dt));
      }
    }

    if (stripFloatRef.current && showDetachedStrip && floatRef.current) {
      if (a.stripFlyProgress <= 0.005) {
        stripFloatRef.current.position.y = floatRef.current.position.y;
        stripFloatRef.current.rotation.y = floatRef.current.rotation.y;
        stripFloatRef.current.rotation.x = floatRef.current.rotation.x;
      }
    }

    // Update root/float scales cleanly for detached strip
    if (stripRootRef.current && showDetachedStrip && !isTearingOrTorn) {
      stripRootRef.current.scale.setScalar(targetScale);
    }

    if (shadowRef.current && showPack) {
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
    if (Math.abs(dx) > 0.025) {
      dragMovedRef.current = true;
      const p = THREE.MathUtils.clamp(dx / 0.76, 0, 1);
      animRef.current.tearStripProgress = p;
      animRef.current.shake = p * 0.72;
      animRef.current.scale = 1 + p * 0.075;
      animRef.current.squint = p > 0.03;
      rainbowRef.current.tearProgress = p;
      rainbowRef.current.burstProgress = 0;
      rainbowRef.current.fade = p > 0.01 ? 1 : 0;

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

      {/* MAIN POUCH (shows 100% seamless intact pack until tearing begins!) */}
      <group ref={rootRef} position={[0, 0, 0]}>
        <group ref={floatRef}>
          {/* 1) Factory-sealed intact mesh — zero seam line! */}
          <mesh ref={intactMeshRef} geometry={intactGeo} raycast={NO_RAYCAST}>
            <meshPhysicalMaterial
              map={frontTex}
              roughness={0.28}
              metalness={0.24}
              clearcoat={0.72}
              clearcoatRoughness={0.2}
              reflectivity={0.82}
            />
          </mesh>

          {/* 2) Split bottom pouch with real jagged top edge (active only while tearing/opening) */}
          <mesh ref={bottomMeshRef} geometry={bottomGeo} visible={false} raycast={NO_RAYCAST}>
            <meshPhysicalMaterial
              map={frontTex}
              roughness={0.28}
              metalness={0.24}
              clearcoat={0.72}
              clearcoatRoughness={0.2}
              reflectivity={0.82}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Bright white inner foil lip + glowing rainbow crack along jagged tear seam */}
          <mesh ref={slitMeshRef} geometry={slitGeo} visible={false} renderOrder={3} raycast={NO_RAYCAST}>
            <shaderMaterial
              ref={slitMatRef}
              vertexShader={packTearSlitVertexShader}
              fragmentShader={packTearSlitFragmentShader}
              uniforms={slitUniforms}
              transparent
              depthWrite={false}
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

      {/* DETACHABLE UPPER CRIMPED FOIL STRIP (independent root so it whips upper-right on burst!) */}
      <group ref={stripRootRef} position={[0, 0, 0]}>
        <group ref={stripFloatRef}>
          <mesh ref={stripMeshRef} geometry={topGeo} renderOrder={2} raycast={NO_RAYCAST}>
            <shaderMaterial
              ref={stripMatRef}
              vertexShader={packTopTearVertexShader}
              fragmentShader={packTopTearFragmentShader}
              uniforms={stripUniforms}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>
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
