import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rainbowFanFragmentShader, rainbowFanVertexShader } from '../shaders/holoShaders';

export interface RainbowState {
  tearProgress: number;
  burstProgress: number;
  fade: number;
}

interface HolographicEffectProps {
  animRef: React.MutableRefObject<RainbowState>;
  originY?: number;
  packHalfWidth?: number;
}

/**
 * Renders the dramatic wavy rainbow holographic ribbon fan bursting from the
 * torn top edge of the pack across the upper half of the viewport.
 * Automatically hides itself (zero GPU fill cost) when inactive!
 */
export const HolographicEffect: React.FC<HolographicEffectProps> = React.memo(({
  animRef,
  originY = 0.65,
  packHalfWidth = 0.095,
}) => {
  const { viewport, size } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTearProgress: { value: 0 },
      uBurstProgress: { value: 0 },
      uFade: { value: 0 },
      uOriginY: { value: originY },
      uPackHalfWidth: { value: packHalfWidth },
      uAspect: { value: 16 / 9 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    const a = animRef.current;
    const isVisible = a.fade > 0.005 && a.tearProgress > 0.001;
    if (meshRef.current) {
      meshRef.current.visible = isVisible;
    }
    if (!isVisible || !matRef.current) return;

    const u = matRef.current.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uTearProgress.value = a.tearProgress;
    u.uBurstProgress.value = a.burstProgress;
    u.uFade.value = a.fade;
    u.uOriginY.value = originY;
    u.uPackHalfWidth.value = packHalfWidth;
    u.uAspect.value = size.width / Math.max(1, size.height);
  });

  // Span exact camera frustum at z = -2.2 so originY / packHalfWidth align precisely
  const z = -2.2;
  const camDist = 9.0 - z;
  const vH = 2 * Math.tan(THREE.MathUtils.degToRad(36) / 2) * camDist;
  const vW = vH * (viewport.aspect || size.width / Math.max(1, size.height));

  return (
    <mesh ref={meshRef} position={[0, 0, z]} renderOrder={-1} visible={false}>
      <planeGeometry args={[vW, vH]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={rainbowFanVertexShader}
        fragmentShader={rainbowFanFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
});
HolographicEffect.displayName = 'HolographicEffect';
