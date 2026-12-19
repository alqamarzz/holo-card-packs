import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type HoverExpression = 'wink' | 'happy' | 'surprised' | 'giggle' | 'smug';

interface MascotFaceProps {
  squint?: boolean;
  scale?: number;
  position?: [number, number, number];
  blushColor?: string;
  eyeColor?: string;
  winkOnHover?: boolean;
  hoverExpression?: HoverExpression;
  hovered?: boolean;
  seed?: number;
}

// Shared lightweight eye & cheek geometries across every mascot
let _cheekGeo: THREE.SphereGeometry | null = null;
let _eyeGeo: THREE.SphereGeometry | null = null;
let _catchBigGeo: THREE.SphereGeometry | null = null;
let _catchSmallGeo: THREE.SphereGeometry | null = null;
let _squintCapGeo: THREE.CapsuleGeometry | null = null;
let _browCapGeo: THREE.CapsuleGeometry | null = null;
let _smileGeo: THREE.TubeGeometry | null = null;
let _wideSmileGeo: THREE.TubeGeometry | null = null;
let _smirkGeo: THREE.TubeGeometry | null = null;
let _oMouthGeo: THREE.TorusGeometry | null = null;
let _happyArcGeo: THREE.TubeGeometry | null = null;
let _detGeo: THREE.TubeGeometry | null = null;

function ensureFaceGeometries() {
  if (!_cheekGeo) {
    _cheekGeo = new THREE.SphereGeometry(0.045, 12, 10);
    _eyeGeo = new THREE.SphereGeometry(0.058, 14, 12);
    _catchBigGeo = new THREE.SphereGeometry(0.017, 8, 8);
    _catchSmallGeo = new THREE.SphereGeometry(0.009, 6, 6);
    _squintCapGeo = new THREE.CapsuleGeometry(0.014, 0.068, 4, 6);
    _browCapGeo = new THREE.CapsuleGeometry(0.013, 0.088, 4, 6);

    const smileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.07, 0.015, 0),
      new THREE.Vector3(0, -0.048, 0.008),
      new THREE.Vector3(0.07, 0.015, 0)
    );
    _smileGeo = new THREE.TubeGeometry(smileCurve, 12, 0.014, 6, false);

    const wideSmileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.085, 0.025, 0),
      new THREE.Vector3(0, -0.068, 0.008),
      new THREE.Vector3(0.085, 0.025, 0)
    );
    _wideSmileGeo = new THREE.TubeGeometry(wideSmileCurve, 14, 0.015, 6, false);

    const smirkCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.055, -0.012, 0),
      new THREE.Vector3(0.015, -0.022, 0.008),
      new THREE.Vector3(0.075, 0.028, 0)
    );
    _smirkGeo = new THREE.TubeGeometry(smirkCurve, 12, 0.014, 6, false);

    _oMouthGeo = new THREE.TorusGeometry(0.036, 0.012, 8, 20);

    const happyArcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.058, -0.018, 0),
      new THREE.Vector3(0, 0.055, 0.008),
      new THREE.Vector3(0.058, -0.018, 0)
    );
    _happyArcGeo = new THREE.TubeGeometry(happyArcCurve, 12, 0.015, 6, false);

    const detCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.068, -0.012, 0),
      new THREE.Vector3(-0.024, 0.014, 0.006),
      new THREE.Vector3(0.024, -0.014, 0.006),
      new THREE.Vector3(0.068, 0.012, 0),
    ]);
    _detGeo = new THREE.TubeGeometry(detCurve, 12, 0.013, 6, false);
  }
  return {
    cheekGeo: _cheekGeo!,
    eyeGeo: _eyeGeo!,
    catchBigGeo: _catchBigGeo!,
    catchSmallGeo: _catchSmallGeo!,
    squintCapGeo: _squintCapGeo!,
    browCapGeo: _browCapGeo!,
    smileGeo: _smileGeo!,
    wideSmileGeo: _wideSmileGeo!,
    smirkGeo: _smirkGeo!,
    oMouthGeo: _oMouthGeo!,
    happyArcGeo: _happyArcGeo!,
    detGeo: _detGeo!,
  };
}

/**
 * Lightweight, adorable 3D kawaii face shared across the pack mascot and all 5 card characters.
 * Each card displays its own unique expression on hover.
 */
export const MascotFace = React.memo(function MascotFace({
  squint = false,
  scale = 1,
  position = [0, 0, 0],
  blushColor = '#FF7FA8',
  eyeColor = '#171522',
  winkOnHover = false,
  hoverExpression,
  hovered = false,
  seed = 0,
}: MascotFaceProps) {
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const nextBlinkRef = useRef(2.0 + (seed % 3.5));
  const blinkEndRef = useRef(0);

  const geos = useMemo(() => ensureFaceGeometries(), []);

  const activeHoverExpr: HoverExpression | null =
    hovered && !squint ? (hoverExpression ?? (winkOnHover ? 'wink' : null)) : null;

  useFrame((state, delta) => {
    if (squint) return;
    if (activeHoverExpr === 'happy' || activeHoverExpr === 'giggle') return;

    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    let blinkScale = 1;
    if (!activeHoverExpr) {
      if (t > nextBlinkRef.current) {
        blinkEndRef.current = t + 0.14;
        nextBlinkRef.current = t + 2.8 + Math.random() * 2.6;
      }
      if (t < blinkEndRef.current) {
        blinkScale = 0.12;
      }
    }

    let targetLeftY = blinkScale;
    let targetRightY = blinkScale;
    let targetScaleX = 1;

    if (activeHoverExpr === 'wink') {
      targetLeftY = 1.05;
      targetRightY = 0.14;
    } else if (activeHoverExpr === 'surprised') {
      targetLeftY = 1.24;
      targetRightY = 1.24;
      targetScaleX = 1.12;
    } else if (activeHoverExpr === 'smug') {
      targetLeftY = 0.62;
      targetRightY = 0.62;
    }

    if (leftEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.damp(leftEyeRef.current.scale.y, targetLeftY, 20, dt);
      leftEyeRef.current.scale.x = THREE.MathUtils.damp(leftEyeRef.current.scale.x, targetScaleX, 20, dt);
    }
    if (rightEyeRef.current) {
      rightEyeRef.current.scale.y = THREE.MathUtils.damp(rightEyeRef.current.scale.y, targetRightY, 20, dt);
      rightEyeRef.current.scale.x = THREE.MathUtils.damp(rightEyeRef.current.scale.x, targetScaleX, 20, dt);
    }
  });

  const cheekOpacity = activeHoverExpr === 'happy' || activeHoverExpr === 'giggle' ? 0.82 : 0.62;
  const cheekScaleX = activeHoverExpr === 'happy' || activeHoverExpr === 'giggle' ? 1.5 : 1.35;

  return (
    <group position={position as [number, number, number]} scale={scale}>
      {/* Rosy Blush Cheeks */}
      <mesh geometry={geos.cheekGeo} position={[-0.21, -0.055, 0.005]} scale={[cheekScaleX, 0.72, 0.25]}>
        <meshBasicMaterial color={blushColor} transparent opacity={cheekOpacity} />
      </mesh>
      <mesh geometry={geos.cheekGeo} position={[0.21, -0.055, 0.005]} scale={[cheekScaleX, 0.72, 0.25]}>
        <meshBasicMaterial color={blushColor} transparent opacity={cheekOpacity} />
      </mesh>

      {squint ? (
        <>
          {/* Expressive "> <" Squinted Eyes during Pack Tear */}
          <group position={[-0.135, 0.018, 0.022]}>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, 0.5]} position={[0, 0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, -0.5]} position={[0, -0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          </group>
          <group position={[0.135, 0.018, 0.022]}>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, -0.5]} position={[0, 0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, 0.5]} position={[0, -0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          </group>
          <mesh geometry={geos.detGeo} position={[0, -0.055, 0.018]}>
            <meshBasicMaterial color={eyeColor} />
          </mesh>
        </>
      ) : activeHoverExpr === 'happy' ? (
        <>
          {/* Nova: Joyful curved "^ ^" eyes + big cheerful smile */}
          <mesh geometry={geos.happyArcGeo} position={[-0.128, 0.008, 0.018]}>
            <meshBasicMaterial color={eyeColor} />
          </mesh>
          <mesh geometry={geos.happyArcGeo} position={[0.128, 0.008, 0.018]}>
            <meshBasicMaterial color={eyeColor} />
          </mesh>
          <mesh geometry={geos.wideSmileGeo} position={[0, -0.044, 0.016]}>
            <meshBasicMaterial color={eyeColor} />
          </mesh>
        </>
      ) : activeHoverExpr === 'giggle' ? (
        <>
          {/* Blip: Cute squeezed "> <" laughing eyes + wide smile */}
          <group position={[-0.135, 0.018, 0.02]}>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, 0.5]} position={[0, 0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, -0.5]} position={[0, -0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          </group>
          <group position={[0.135, 0.018, 0.02]}>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, -0.5]} position={[0, 0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
            <mesh geometry={geos.squintCapGeo} rotation={[0, 0, 0.5]} position={[0, -0.021, 0]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          </group>
          <mesh geometry={geos.wideSmileGeo} position={[0, -0.048, 0.016]}>
            <meshBasicMaterial color={eyeColor} />
          </mesh>
        </>
      ) : (
        <>
          {/* Left Glossy Eye */}
          <group ref={leftEyeRef} position={[-0.128, 0.015, 0.012]}>
            <mesh geometry={geos.eyeGeo} scale={[0.92, 1.15, 0.45]}>
              <meshStandardMaterial color={eyeColor} roughness={0.08} metalness={0.2} />
            </mesh>
            <mesh geometry={geos.catchBigGeo} position={[-0.018, 0.025, 0.028]}>
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh geometry={geos.catchSmallGeo} position={[0.016, -0.022, 0.025]}>
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* Right Glossy Eye */}
          <group ref={rightEyeRef} position={[0.128, 0.015, 0.012]}>
            <mesh geometry={geos.eyeGeo} scale={[0.92, 1.15, 0.45]}>
              <meshStandardMaterial color={eyeColor} roughness={0.08} metalness={0.2} />
            </mesh>
            <mesh geometry={geos.catchBigGeo} position={[-0.018, 0.025, 0.028]}>
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh geometry={geos.catchSmallGeo} position={[0.016, -0.022, 0.025]}>
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* Smug confident tilted brows for Facet */}
          {activeHoverExpr === 'smug' && (
            <>
              <mesh geometry={geos.browCapGeo} position={[-0.128, 0.078, 0.026]} rotation={[0, 0, Math.PI / 2 - 0.16]}>
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh geometry={geos.browCapGeo} position={[0.128, 0.082, 0.026]} rotation={[0, 0, Math.PI / 2 + 0.12]}>
                <meshBasicMaterial color={eyeColor} />
              </mesh>
            </>
          )}

          {/* Surprised tiny raised brows for Ringo */}
          {activeHoverExpr === 'surprised' && (
            <>
              <mesh geometry={geos.browCapGeo} position={[-0.128, 0.118, 0.02]} rotation={[0, 0, Math.PI / 2 + 0.22]} scale={[0.72, 0.65, 0.72]}>
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh geometry={geos.browCapGeo} position={[0.128, 0.118, 0.02]} rotation={[0, 0, Math.PI / 2 - 0.22]} scale={[0.72, 0.65, 0.72]}>
                <meshBasicMaterial color={eyeColor} />
              </mesh>
            </>
          )}

          {/* Distinct Mouth per Hover Expression */}
          {activeHoverExpr === 'surprised' ? (
            <mesh geometry={geos.oMouthGeo} position={[0, -0.056, 0.018]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          ) : activeHoverExpr === 'smug' ? (
            <mesh geometry={geos.smirkGeo} position={[0, -0.046, 0.016]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          ) : (
            <mesh geometry={geos.smileGeo} position={[0, -0.04, 0.012]}>
              <meshBasicMaterial color={eyeColor} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
});
MascotFace.displayName = 'MascotFace';
