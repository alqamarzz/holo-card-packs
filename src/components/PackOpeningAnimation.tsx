import gsap from 'gsap';
import { PackAnimState } from './Pack';
import { RainbowState } from './HolographicEffect';
import { CardSlotAnim } from './CollectibleCard';
import { ExperiencePhase } from '../data/cards';
import { soundEngine } from '../utils/sound';

export interface CardTargetLayout {
  x: number;
  y: number;
  z: number;
  rotZ: number;
}

export function computeCardLayouts(aspect: number, viewWidth: number, viewHeight: number): {
  layouts: CardTargetLayout[];
  cardScale: number;
  packScale: number;
} {
  // Desktop wide row: 5 cards across in one bold, balanced horizontal row
  if (aspect >= 1.15) {
    const targetTotalWidth = Math.min(viewWidth * 0.88, 10.6);
    const cardScale = Math.min(1.08, Math.max(0.58, targetTotalWidth / 9.25));
    const step = 1.84 * cardScale;
    const layouts: CardTargetLayout[] = Array.from({ length: 5 }, (_, i) => {
      const offset = i - 2;
      const yArc = -Math.abs(offset) * 0.025;
      const rotZ = -offset * 0.015;
      return {
        x: offset * step,
        y: yArc + 0.14,
        z: 0,
        rotZ,
      };
    });
    const packScale = Math.min(1.08, Math.max(0.76, viewHeight / 5.7));
    return { layouts, cardScale, packScale };
  }

  // Tablet intermediate: slightly tighter horizontal row
  if (aspect >= 0.78) {
    const targetTotalWidth = viewWidth * 0.9;
    const cardScale = Math.min(0.68, targetTotalWidth / 9.1);
    const step = 1.8 * cardScale;
    const layouts: CardTargetLayout[] = Array.from({ length: 5 }, (_, i) => {
      const offset = i - 2;
      return {
        x: offset * step,
        y: 0.18 - Math.abs(offset) * 0.02,
        z: 0,
        rotZ: -offset * 0.015,
      };
    });
    const packScale = Math.min(0.92, viewWidth / 3.8);
    return { layouts, cardScale, packScale };
  }

  // Mobile portrait: balanced 3 top + 2 bottom showcase grid with generous breathing room
  const maxRowW = viewWidth * 0.92;
  const cardScale = Math.min(0.62, Math.max(0.4, maxRowW / 5.6));
  const colStep = 1.82 * cardScale;
  const rowGap = 2.74 * cardScale;
  const layouts: CardTargetLayout[] = [
    { x: -colStep, y: rowGap * 0.54 + 0.28, z: 0, rotZ: 0.02 },
    { x: 0, y: rowGap * 0.57 + 0.28, z: 0.02, rotZ: 0 },
    { x: colStep, y: rowGap * 0.54 + 0.28, z: 0, rotZ: -0.02 },
    { x: -colStep * 0.55, y: -rowGap * 0.52 + 0.28, z: 0.04, rotZ: 0.015 },
    { x: colStep * 0.55, y: -rowGap * 0.52 + 0.28, z: 0.04, rotZ: -0.015 },
  ];
  const packScale = Math.min(0.95, viewWidth / 3.25);
  return { layouts, cardScale, packScale };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface TimelineParams {
  packRef: PackAnimState;
  rainbowRef: RainbowState;
  cardSlots: CardSlotAnim[];
  layouts: CardTargetLayout[];
  setPhase: (phase: ExperiencePhase) => void;
  triggerBurst: () => void;
  startTearProgress?: number; // Allows drag-to-tear to resume seamlessly from where user left off
  skipTear?: boolean; // True when user dragged all the way to 100%
}

/**
 * Matches the exact reference video opening sequence:
 *
 * PHASE A — FULL-TEAR GATE (pack stays SEALED & CENTERED until tear reaches 100%!)
 *   - Mascot squints "> <", foil strip peels cleanly left-to-right.
 *   - Wavy rainbow curtain progressively unzips left-to-right starting as a narrow beam.
 *   - Tension shake ramps up as tear approaches 100%.
 *   - ZERO cards appear and the pack DOES NOT drop until tearProgress hits 1.0!
 *
 * PHASE B — BURST & SMOOTH 3D ROUND CARD TRANSITION (matches 2.05s–3.25s & 17.05s–18.25s!)
 *   - The moment tear finishes (100%), pack drops swiftly downward and cards shoot straight up.
 *   - All 5 cards sweep around in a single C2-continuous 3D circular carousel orbit:
 *       x = sin(angle) * radiusX
 *       z = cos(angle) * radiusZ
 *       y = centerY - cos(angle) * radiusY
 *     then smoothly morph straight into their final horizontal row positions with zero pop or jerk!
 */
export function createPackOpeningTimeline({
  packRef,
  rainbowRef,
  cardSlots,
  layouts,
  setPhase,
  triggerBurst,
  startTearProgress = 0,
  skipTear = false,
}: TimelineParams): gsap.core.Timeline {
  gsap.killTweensOf(packRef);
  gsap.killTweensOf(rainbowRef);
  gsap.killTweensOf(cardSlots);

  const tl = gsap.timeline();
  setPhase('opening');

  // Keep cards completely hidden behind the sealed pack during the entire tear!
  cardSlots.forEach((s) => {
    s.x = 0;
    s.y = -0.08;
    s.z = -0.82;
    s.rotX = 0;
    s.rotY = 0;
    s.rotZ = 0;
    s.scale = 0.62;
    s.opacity = 0;
  });

  packRef.squint = true;
  packRef.opacity = 1;
  packRef.stripFlyProgress = 0;
  rainbowRef.fade = 1;

  // Deliberate, tactile slow left-to-right tear matching reference video (~2.25s full rip!)
  const remaining = Math.max(0, 1 - startTearProgress);
  const tearDuration = skipTear ? 0 : Math.max(0.38, 2.25 * remaining);

  if (!skipTear) {
    soundEngine.playTear(tearDuration);
    packRef.tearStripProgress = startTearProgress;
    rainbowRef.tearProgress = startTearProgress;
    rainbowRef.burstProgress = 0;

    // Gentle anticipation straighten + slight scale lift while tearing
    tl.to(packRef, {
      scale: 1.05,
      rotX: 0.025,
      rotY: 0,
      rotZ: -0.014,
      duration: 0.3,
      ease: 'power2.out',
    }, 0);

    // Slow, realistic left-to-right peel of the ACTUAL top crimp foil + unzipping rainbow curtain
    tl.to(packRef, {
      tearStripProgress: 1,
      duration: tearDuration,
      ease: 'sine.inOut',
    }, 0.05);

    tl.to(rainbowRef, {
      tearProgress: 1,
      duration: tearDuration,
      ease: 'sine.inOut',
    }, 0.05);

    // Subtle rising tension shake across the second half of the rip
    tl.to(packRef, {
      shake: 0.85,
      scale: 1.09,
      rotZ: 0.018,
      duration: tearDuration * 0.58,
      ease: 'power2.in',
    }, tearDuration * 0.42);
  }

  // Exact timestamp when the pack is 100% FULLY TORN!
  const burstAt = skipTear ? 0.04 : tearDuration + 0.16;

  // Stage B1: BURST! Only happens once tearProgress === 1.0!
  tl.add(() => {
    soundEngine.playBurst();
    triggerBurst();
  }, burstAt);

  // Detached top foil ribbon whips gracefully up and off to the upper right!
  tl.to(packRef, {
    stripFlyProgress: 1,
    duration: 0.68,
    ease: 'power2.out',
  }, burstAt);

  tl.to(rainbowRef, {
    burstProgress: 1,
    duration: 0.34,
    ease: 'power2.out',
  }, burstAt);

  // Pack drops cleanly downward straight out of frame
  tl.to(packRef, {
    y: -6.0,
    rotX: 0.2,
    rotZ: -0.05,
    shake: 0,
    duration: 0.46,
    ease: 'power2.in',
    onComplete: () => {
      packRef.opacity = 0;
    },
  }, burstAt);

  // Stage B2: Continuous parametric 3D ROUND ORBIT -> HORIZONTAL ROW transition!
  const orbitState = { p: 0 };
  const isCompact = layouts[0].x > -2.2 && layouts[4].x < 2.2;
  const maxRowX = Math.max(Math.abs(layouts[0].x), Math.abs(layouts[4].x));
  const baseRadiusX = Math.min(maxRowX * 0.72, isCompact ? 1.55 : 2.35);
  const baseRadiusZ = isCompact ? 0.95 : 1.42;
  const baseRadiusY = isCompact ? 0.45 : 0.52;
  const totalSpin = Math.PI * 1.42; // Graceful ~255° round carousel sweep into final row!

  const revealSoundPlayed = [false, false, false, false, false];

  tl.to(orbitState, {
    p: 1,
    duration: 1.52,
    ease: 'power2.out',
    onUpdate: () => {
      const p = orbitState.p;

      // Sub-phases all derived smoothly from single parameter p (0 -> 1):
      // 1) emerge: 0.0 -> 0.18 (stacked cards lift straight up out of the torn pack)
      const emerge = smoothstep(0.0, 0.2, p);
      // 2) radiusEnvelope: expands into a wide round ring, then smoothly contracts into row
      const ringExpand = smoothstep(0.08, 0.34, p);
      const settle = smoothstep(0.54, 1.0, p); // 0 = pure round orbit, 1 = pure final row!
      const ringWeight = ringExpand * (1 - settle);

      // Gentle deceleration of the orbital swirl angle as cards lock into the row
      const swirlAngle = Math.sin(p * Math.PI * 0.5) * totalSpin;

      cardSlots.forEach((slot, i) => {
        const target = layouts[i];
        const stackDelay = (4 - i) * 0.025;
        const cardEmerge = smoothstep(stackDelay, stackDelay + 0.22, p);
        const cardSettle = smoothstep(0.52 + i * 0.035, 0.94 + i * 0.012, p);
        const orbW = 1 - cardSettle;

        // Evenly spaced around the circle (index 0..4 separated by 72°)
        const slotAngle = swirlAngle + (i / 5) * Math.PI * 2;
        const orbX = Math.sin(slotAngle) * baseRadiusX * ringExpand;
        const orbZ = Math.cos(slotAngle) * baseRadiusZ * ringExpand;
        // Cards in back arc subtly higher, cards in front arc slightly lower for true 3D carousel depth
        const orbY = (0.34 - Math.cos(slotAngle) * baseRadiusY * ringExpand) * emerge + (-0.08) * (1 - emerge);

        // Stacked lift position right above the torn pack lip
        const stackY = -0.05 + 0.65 * cardEmerge;
        const stackZ = -0.18 + i * 0.04;

        // Seamless blend: stack lift -> 3D round carousel -> final crisp horizontal row
        const midX = orbX;
        const midY = stackY * (1 - ringExpand) + orbY * ringExpand;
        const midZ = stackZ * (1 - ringExpand) + orbZ * ringExpand;

        slot.x = midX * orbW + target.x * cardSettle;
        slot.y = midY * orbW + target.y * cardSettle;
        slot.z = midZ * orbW + target.z * cardSettle;

        // Perspective-matched subtle banking & tilt along the round curve (zero flipping jitter!)
        const depthScale = 0.86 + 0.16 * (Math.cos(slotAngle) * 0.5 + 0.5) * ringWeight;
        slot.scale = (0.68 + 0.24 * cardEmerge) * orbW * depthScale + 1.0 * cardSettle;
        if (cardSettle > 0.01 && cardSettle < 0.99) {
          // Subtle silky settle breathe on arrival
          slot.scale += Math.sin(cardSettle * Math.PI) * 0.035;
        }

        const orbRotY = Math.sin(slotAngle) * 0.26 * orbW * ringExpand;
        const orbRotX = Math.cos(slotAngle) * -0.06 * orbW * ringExpand;
        const orbRotZ = -Math.sin(slotAngle) * 0.11 * orbW * ringExpand;

        slot.rotX = orbRotX;
        slot.rotY = orbRotY;
        slot.rotZ = orbRotZ + target.rotZ * cardSettle;

        // Reveal smoothly as cards pop out above the dropping pack lip
        slot.opacity = smoothstep(0.02, 0.1, p);

        // Trigger delicate ascending chime once per card as it glides into its final slot
        if (!revealSoundPlayed[i] && cardSettle > 0.55) {
          revealSoundPlayed[i] = true;
          soundEngine.playCardReveal(i);
        }
      });
    },
  }, burstAt + 0.06);

  // Rainbow fan stays glorious during the burst & round orbit, then glides softly away
  tl.to(rainbowRef, {
    fade: 0,
    duration: 0.72,
    ease: 'power2.inOut',
  }, burstAt + 0.78);

  tl.add(() => {
    // Guarantee exact resting coordinates before entering interactive revealed phase
    cardSlots.forEach((slot, i) => {
      const target = layouts[i];
      slot.x = target.x;
      slot.y = target.y;
      slot.z = target.z;
      slot.rotX = 0;
      slot.rotY = 0;
      slot.rotZ = target.rotZ;
      slot.scale = 1;
      slot.opacity = 1;
    });
    setPhase('revealed');
  }, burstAt + 1.6);

  return tl;
}

/**
 * Smoothly dismisses the 5 cards and brings in the next pack variation cleanly.
 */
export function createResetTimeline({
  packRef,
  rainbowRef,
  cardSlots,
  setPhase,
  onSwapPack,
  onClearParticles,
}: {
  packRef: PackAnimState;
  rainbowRef: RainbowState;
  cardSlots: CardSlotAnim[];
  setPhase: (phase: ExperiencePhase) => void;
  onSwapPack: () => void;
  onClearParticles: () => void;
}): gsap.core.Timeline {
  gsap.killTweensOf(packRef);
  gsap.killTweensOf(rainbowRef);
  gsap.killTweensOf(cardSlots);

  const tl = gsap.timeline();
  setPhase('resetting');
  soundEngine.playClick();
  onClearParticles();

  // Immediately clear any lingering tear/strip/rainbow state while pack is off-screen
  rainbowRef.tearProgress = 0;
  rainbowRef.burstProgress = 0;
  rainbowRef.fade = 0;
  packRef.tearStripProgress = 0;
  packRef.stripFlyProgress = 0;
  packRef.shake = 0;
  packRef.squint = false;
  packRef.opacity = 0;

  cardSlots.forEach((slot, i) => {
    tl.to(slot, {
      y: slot.y - 4.8,
      rotZ: (i - 2) * 0.14,
      rotX: 0.35,
      scale: 0.78,
      opacity: 0,
      duration: 0.38,
      ease: 'power3.in',
    }, i * 0.03);
  });

  // Swap pack texture while opacity is still 0 so the old blue pack never flashes back!
  tl.add(() => {
    onSwapPack();
  }, 0.42);

  // Brief beat for React to commit the new Pink/Purple texture before revealing pack
  tl.add(() => {
    packRef.y = 4.6;
    packRef.scale = 0.85;
    packRef.rotX = -0.18;
    packRef.rotY = 0.25;
    packRef.rotZ = -0.08;
    packRef.shake = 0;
    packRef.tearStripProgress = 0;
    packRef.stripFlyProgress = 0;
    packRef.squint = false;
    packRef.opacity = 1;
  }, 0.52);

  tl.to(packRef, {
    y: 0,
    scale: 1,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    duration: 0.68,
    ease: 'elastic.out(1, 0.74)',
    onComplete: () => {
      setPhase('idle');
    },
  }, 0.54);

  return tl;
}
