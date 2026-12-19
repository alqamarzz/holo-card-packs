import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import gsap from 'gsap';
import { CardData, ExperiencePhase, PackVariant } from '../data/cards';
import { Pack, PackAnimState } from './Pack';
import { HolographicEffect, RainbowState } from './HolographicEffect';
import { ParticleSystem } from './ParticleSystem';
import { CardCollection } from './CardCollection';
import { CardSlotAnim } from './CollectibleCard';
import { prewarmTextures } from '../utils/cache';
import {
  computeCardLayouts,
  createPackOpeningTimeline,
  createResetTimeline,
} from './PackOpeningAnimation';

interface SceneProps {
  variant: PackVariant;
  cards: CardData[];
  phase: ExperiencePhase;
  setPhase: (phase: ExperiencePhase) => void;
  resetSignal: number;
  onSwapPack: () => void;
}

export const Scene: React.FC<SceneProps> = ({
  variant,
  cards,
  phase,
  setPhase,
  resetSignal,
  onSwapPack,
}) => {
  const { viewport, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const [burstKey, setBurstKey] = useState(0);
  const [clearKey, setClearKey] = useState(0);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const prevResetSignal = useRef(0);
  const phaseRef = useRef<ExperiencePhase>(phase);
  phaseRef.current = phase;

  // Gently pre-warm cached pack & card textures during browser idle time
  useEffect(() => {
    prewarmTextures();
  }, []);

  const layout = useMemo(
    () => computeCardLayouts(aspect, viewport.width, viewport.height),
    [aspect, viewport.width, viewport.height]
  );

  const packAnimRef = useRef<PackAnimState>({
    scale: 1,
    y: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    shake: 0,
    tearStripProgress: 0,
    stripFlyProgress: 0,
    squint: false,
    opacity: 1,
  });

  const rainbowAnimRef = useRef<RainbowState>({
    tearProgress: 0,
    burstProgress: 0,
    fade: 0,
  });

  const slot0 = useRef<CardSlotAnim>({ x: 0, y: -0.2, z: -0.78, rotX: 0, rotY: Math.PI, rotZ: 0, scale: 0.4, opacity: 0 });
  const slot1 = useRef<CardSlotAnim>({ x: 0, y: -0.2, z: -0.78, rotX: 0, rotY: Math.PI, rotZ: 0, scale: 0.4, opacity: 0 });
  const slot2 = useRef<CardSlotAnim>({ x: 0, y: -0.2, z: -0.78, rotX: 0, rotY: Math.PI, rotZ: 0, scale: 0.4, opacity: 0 });
  const slot3 = useRef<CardSlotAnim>({ x: 0, y: -0.2, z: -0.78, rotX: 0, rotY: Math.PI, rotZ: 0, scale: 0.4, opacity: 0 });
  const slot4 = useRef<CardSlotAnim>({ x: 0, y: -0.2, z: -0.78, rotX: 0, rotY: Math.PI, rotZ: 0, scale: 0.4, opacity: 0 });
  const slotsRef = useRef([slot0, slot1, slot2, slot3, slot4]);

  // Smoothly reposition cards if window resizes while revealed
  useEffect(() => {
    if (phase === 'revealed') {
      slotsRef.current.forEach((slotRef, i) => {
        const target = layout.layouts[i];
        gsap.to(slotRef.current, {
          x: target.x,
          y: target.y,
          z: target.z,
          rotZ: target.rotZ,
          duration: 0.3,
          ease: 'power2.out',
        });
      });
    }
  }, [layout, phase]);

  // Clean up any running GSAP timeline on unmount
  useEffect(() => {
    return () => {
      activeTlRef.current?.kill();
    };
  }, []);

  // Trigger reset animation when user clicks "Open another pack"
  useEffect(() => {
    if (resetSignal === prevResetSignal.current) return;
    prevResetSignal.current = resetSignal;
    activeTlRef.current?.kill();
    activeTlRef.current = createResetTimeline({
      packRef: packAnimRef.current,
      rainbowRef: rainbowAnimRef.current,
      cardSlots: slotsRef.current.map((s) => s.current),
      setPhase,
      onSwapPack,
      onClearParticles: () => setClearKey((k) => k + 1),
    });
  }, [resetSignal, setPhase, onSwapPack]);

  const handleOpenPack = useCallback((opts?: { startTearProgress?: number; skipTear?: boolean }) => {
    if (phaseRef.current !== 'idle') return;
    activeTlRef.current?.kill();
    activeTlRef.current = createPackOpeningTimeline({
      packRef: packAnimRef.current,
      rainbowRef: rainbowAnimRef.current,
      cardSlots: slotsRef.current.map((s) => s.current),
      layouts: layout.layouts,
      setPhase,
      triggerBurst: () => setBurstKey((k) => k + 1),
      startTearProgress: opts?.startTearProgress ?? 0,
      skipTear: opts?.skipTear ?? false,
    });
  }, [layout.layouts, setPhase]);

  // Compute pixel-accurate rainbow origin right along the pack's top tear line
  const fanDepthRatio = 11.2 / 9.0;
  const fanViewH = viewport.height * fanDepthRatio;
  const fanViewW = viewport.width * fanDepthRatio;
  const tearWorldY = 1.12 * layout.packScale;
  const originY = 0.5 + (tearWorldY * fanDepthRatio) / Math.max(0.1, fanViewH);
  const packHalfWidth = (0.97 * layout.packScale * fanDepthRatio) / Math.max(0.1, fanViewW);

  return (
    <>
      {/* Clean bright studio lighting tuned for warm cream background & glossy collectibles */}
      <ambientLight intensity={0.86} color="#FFFDF8" />
      <directionalLight position={[4.5, 6.5, 7]} intensity={1.38} color="#FFFFFF" />
      <directionalLight position={[-5, 2.5, 5]} intensity={0.72} color="#FFEFF8" />
      <directionalLight position={[0, -4, 4]} intensity={0.46} color="#E6F3FF" />

      {/* Crisp lightweight procedural studio reflections */}
      <Environment resolution={128} frames={1} environmentIntensity={0.6}>
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#FFFFFF"
          position={[0, 5, 4]}
          rotation={[Math.PI / 4, 0, 0]}
          scale={[12, 4, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.7}
          color="#FFE3F2"
          position={[-6, 1, 3]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={5}
        />
        <Lightformer
          form="circle"
          intensity={1.7}
          color="#D8F6FF"
          position={[6, 2, 3]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={5}
        />
        <Lightformer
          form="ring"
          intensity={1.0}
          color="#FFF7D6"
          position={[0, -4, 5]}
          rotation={[-Math.PI / 2.5, 0, 0]}
          scale={8}
        />
      </Environment>

      {/* Wavy Rainbow Holographic Ribbon Fan behind pack */}
      <HolographicEffect
        animRef={rainbowAnimRef}
        originY={originY}
        packHalfWidth={packHalfWidth}
      />

      {/* Physical 3D Collectible Foil Pack */}
      <Pack
        variant={variant}
        phase={phase}
        animRef={packAnimRef}
        rainbowRef={rainbowAnimRef}
        onOpen={handleOpenPack}
        responsiveScale={layout.packScale}
      />

      {/* 5 Unique 3D Collectible Cards */}
      <CardCollection
        cards={cards}
        phase={phase}
        slotsRef={slotsRef}
        baseScale={layout.cardScale}
      />

      {/* Confetti & Glowing Sparkle Burst */}
      <ParticleSystem
        burstKey={burstKey}
        clearKey={clearKey}
        originY={1.08 * layout.packScale}
      />
    </>
  );
};
