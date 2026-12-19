import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CardData, ExperiencePhase } from '../data/cards';
import {
  getCardBackTextureCached,
  getCardBodyGeometry,
  getCardFaceGeometry,
  getCardFrontTextureCached,
  getShadowTexture,
} from '../utils/cache';
import { cardHoloFragmentShader, cardHoloVertexShader } from '../shaders/holoShaders';
import { CardCharacter3D } from './CardCharacter3D';
import { soundEngine } from '../utils/sound';

export interface CardSlotAnim {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  opacity: number;
}

interface CollectibleCardProps {
  card: CardData;
  index: number;
  phase: ExperiencePhase;
  slotRef: React.MutableRefObject<CardSlotAnim>;
  baseScale: number;
  onSelect?: (card: CardData) => void;
}

const CARD_W = 1.62;
const CARD_H = 2.26;
const NO_RAYCAST = () => null;

export const CollectibleCard: React.FC<CollectibleCardProps> = React.memo(({
  card,
  index,
  phase,
  slotRef,
  baseScale,
  onSelect,
}) => {
  const outerRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);
  const hitRef = useRef<THREE.Mesh>(null);
  const holoMatRef = useRef<THREE.ShaderMaterial>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);
  const isHoveredRef = useRef(false);
  const targetPointer = useRef(new THREE.Vector2(0, 0));
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const idlePointerScratch = useRef(new THREE.Vector2(0, 0));
  const hoverSmooth = useRef(0);

  // Shared cached geometries & textures (zero rebuilds on shuffle or pack reopen!)
  const bodyGeo = useMemo(() => getCardBodyGeometry(), []);
  const faceGeo = useMemo(() => getCardFaceGeometry(), []);
  const frontTex = useMemo(() => getCardFrontTextureCached(card), [card]);
  const backTex = useMemo(() => getCardBackTextureCached(), []);
  const shadowTex = useMemo(() => getShadowTexture(), []);

  // Reset hover cleanly when cards aren't interactive
  useEffect(() => {
    if (phase !== 'revealed') {
      isHoveredRef.current = false;
      setHovered(false);
      targetPointer.current.set(0, 0);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'revealed' && hovered) {
      document.body.style.cursor = 'pointer';
    } else if (phase === 'revealed') {
      document.body.style.cursor = 'auto';
    }
  }, [hovered, phase]);

  // Create uniforms once and mutate values in place
  const holoUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTint: { value: new THREE.Color(card.holoTint) },
      uSeed: { value: index * 1.37 + 0.5 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    holoUniforms.uTint.value.set(card.holoTint);
    holoUniforms.uSeed.value = index * 1.37 + 0.5;
  }, [card.holoTint, index, holoUniforms]);

  useFrame((state, delta) => {
    const slot = slotRef.current;
    const isVisible = slot.opacity > 0.01 && slot.scale > 0.005;
    const interactive = phase === 'revealed';

    // Sync stationary invisible hit plane STRICTLY to slot rest coordinates
    // (NEVER scales, tilts, lifts, or pops forward -> ZERO raycast hover shiver!)
    if (hitRef.current) {
      hitRef.current.visible = interactive && isVisible;
      if (hitRef.current.visible) {
        hitRef.current.position.set(slot.x, slot.y, slot.z + 0.08);
        hitRef.current.scale.set(CARD_W * baseScale, CARD_H * baseScale, 1);
      }
    }

    if (!isVisible) {
      if (outerRef.current && outerRef.current.visible) {
        outerRef.current.visible = false;
      }
      if (shadowRef.current && shadowRef.current.visible) {
        shadowRef.current.visible = false;
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Frame-rate independent exponential damping for silky motion at 60/120/144Hz
    const targetHover = interactive && isHoveredRef.current ? 1 : 0;
    hoverSmooth.current = THREE.MathUtils.damp(hoverSmooth.current, targetHover, 9.5, dt);

    // Smoothly filter cursor coordinates before feeding tilt & foil sheen
    const ptrTargetX = interactive && isHoveredRef.current ? targetPointer.current.x : 0;
    const ptrTargetY = interactive && isHoveredRef.current ? targetPointer.current.y : 0;
    smoothPointer.current.x = THREE.MathUtils.damp(smoothPointer.current.x, ptrTargetX, 10.5, dt);
    smoothPointer.current.y = THREE.MathUtils.damp(smoothPointer.current.y, ptrTargetY, 10.5, dt);

    const h = hoverSmooth.current;

    if (outerRef.current) {
      outerRef.current.visible = true;
      // Gentle calm idle bob that subtly calms while hovered so pointer stays poised
      const floatY = interactive ? Math.sin(t * 1.5 + index * 1.15) * 0.042 * (1 - h * 0.5) : 0;
      const forwardBoost = h * 0.48;
      const liftY = h * 0.055;
      outerRef.current.position.set(slot.x, slot.y + floatY + liftY, slot.z + forwardBoost);
      const scaleVal = slot.scale * baseScale * (1 + h * 0.095);
      outerRef.current.scale.setScalar(Math.max(0.0001, scaleVal));
    }

    if (tiltRef.current) {
      const idleRotX = interactive ? Math.cos(t * 1.1 + index * 0.9) * 0.018 * (1 - h) : 0;
      const idleRotY = interactive ? Math.sin(t * 1.0 + index * 1.3) * 0.032 * (1 - h) : 0;
      const idleRotZ = interactive ? Math.sin(t * 0.8 + index * 1.4) * 0.012 * (1 - h * 0.85) : 0;

      // Refined, luxurious trading-card tilt range matching reference video
      const pointerTiltY = smoothPointer.current.x * 0.28 * h;
      const pointerTiltX = -smoothPointer.current.y * 0.22 * h;

      const targetX = slot.rotX + idleRotX + pointerTiltX;
      const targetY = slot.rotY + idleRotY + pointerTiltY;
      const targetZ = slot.rotZ * (1 - h * 0.72) + idleRotZ;

      tiltRef.current.rotation.x = THREE.MathUtils.damp(tiltRef.current.rotation.x, targetX, 11, dt);
      tiltRef.current.rotation.y = THREE.MathUtils.damp(tiltRef.current.rotation.y, targetY, 11, dt);
      tiltRef.current.rotation.z = THREE.MathUtils.damp(tiltRef.current.rotation.z, targetZ, 9.5, dt);
    }

    if (holoMatRef.current) {
      holoMatRef.current.uniforms.uTime.value = t;
      holoMatRef.current.uniforms.uHover.value = h;
      if (h > 0.02) {
        holoMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      } else {
        idlePointerScratch.current.set(
          Math.sin(t * 0.55 + index) * 0.24,
          Math.cos(t * 0.48 + index) * 0.18
        );
        holoMatRef.current.uniforms.uPointer.value.x = THREE.MathUtils.damp(
          holoMatRef.current.uniforms.uPointer.value.x,
          idlePointerScratch.current.x,
          5,
          dt
        );
        holoMatRef.current.uniforms.uPointer.value.y = THREE.MathUtils.damp(
          holoMatRef.current.uniforms.uPointer.value.y,
          idlePointerScratch.current.y,
          5,
          dt
        );
      }
    }

    if (shadowRef.current) {
      const shadowVis = slot.opacity > 0.08 && (phase === 'revealed' || phase === 'opening');
      shadowRef.current.visible = shadowVis;
      if (shadowVis) {
        shadowRef.current.position.set(slot.x, slot.y - 1.36 * baseScale, slot.z - 0.32);
        const sScale = (1.68 + h * 0.22) * baseScale * slot.scale;
        shadowRef.current.scale.set(sScale, sScale * 0.24, 1);
        const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (0.46 + h * 0.14) * slot.opacity;
      }
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'revealed') return;
    e.stopPropagation();
    if (e.uv) {
      // Strictly clamped flat plane UVs — completely immune to 3D mascots & bevels!
      targetPointer.current.set(
        THREE.MathUtils.clamp((e.uv.x - 0.5) * 2, -1, 1),
        THREE.MathUtils.clamp((e.uv.y - 0.5) * 2, -1, 1)
      );
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'revealed') return;
    e.stopPropagation();
    if (!isHoveredRef.current) {
      isHoveredRef.current = true;
      setHovered(true);
      soundEngine.playHoverCard();
    }
    if (e.uv) {
      targetPointer.current.set(
        THREE.MathUtils.clamp((e.uv.x - 0.5) * 2, -1, 1),
        THREE.MathUtils.clamp((e.uv.y - 0.5) * 2, -1, 1)
      );
    }
  };

  const handlePointerOut = () => {
    isHoveredRef.current = false;
    setHovered(false);
    targetPointer.current.set(0, 0);
  };

  return (
    <group>
      {/* STATIONARY invisible flat hit plane: eliminates 100% of hover shivering & UV jumps */}
      <mesh
        ref={hitRef}
        visible={false}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerMove={handlePointerMove}
        onClick={(e) => {
          if (phase === 'revealed' && onSelect) {
            e.stopPropagation();
            onSelect(card);
          }
        }}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Moving visual card group (no raycast overhead or feedback loop!) */}
      <group ref={outerRef} visible={false}>
        <group ref={tiltRef}>
          {/* Lightweight Rounded Thick Card Core */}
          <mesh geometry={bodyGeo} raycast={NO_RAYCAST}>
            <meshStandardMaterial
              color={card.edgeColor}
              roughness={0.32}
              metalness={0.18}
            />
          </mesh>

          {/* Front Printed Art & Typography Plane */}
          <mesh geometry={faceGeo} position={[0, 0, 0.025]} raycast={NO_RAYCAST}>
            <meshStandardMaterial
              map={frontTex}
              roughness={0.22}
              metalness={0.08}
            />
          </mesh>

          {/* Live 3D Glossy Character Mascot inside the Card Art Window */}
          <CardCharacter3D id={card.id} hovered={hovered && phase === 'revealed'} seed={index * 1.3} />

          {/* Moving Holographic Rainbow Foil Sheen Overlay */}
          <mesh geometry={faceGeo} position={[0, 0, 0.032]} renderOrder={2} raycast={NO_RAYCAST}>
            <shaderMaterial
              ref={holoMatRef}
              vertexShader={cardHoloVertexShader}
              fragmentShader={cardHoloFragmentShader}
              uniforms={holoUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Back Printed Foil Design (visible during 3D burst flips!) */}
          <mesh geometry={faceGeo} position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]} raycast={NO_RAYCAST}>
            <meshStandardMaterial
              map={backTex}
              roughness={0.26}
              metalness={0.32}
            />
          </mesh>
        </group>
      </group>

      {/* Soft Floating Ambient Shadow Underneath Card */}
      <mesh ref={shadowRef} visible={false} raycast={NO_RAYCAST}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.46} depthWrite={false} />
      </mesh>
    </group>
  );
});
CollectibleCard.displayName = 'CollectibleCard';
