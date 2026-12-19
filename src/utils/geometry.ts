import * as THREE from 'three';

/**
 * Generates a realistic pillow-puffed foil packet face + crimped top/bottom bands
 * with true zig-zag serrated edges.
 */
export function createPackBodyGeometry(
  width = 1.92,
  height = 2.66,
  crimpHeight = 0.22,
  teethCount = 19,
  toothDepth = 0.045,
  puffDepth = 0.26,
  segX = 48,
  segY = 64
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const bodyHalfH = height / 2 - crimpHeight;
  const maxHalfH = height / 2;

  const getZ = (u: number, v: number, isFront: boolean): number => {
    const yNorm = (v - 0.5) * 2; // -1 to 1
    const y = yNorm * maxHalfH;
    const absY = Math.abs(y);

    // Flat crimped seal zones at top and bottom
    if (absY >= bodyHalfH) {
      // Micro vertical crimp ridges inside the sealed band
      const ridge = Math.sin(u * Math.PI * teethCount * 2) * 0.008;
      const seamBase = 0.016 + Math.abs(ridge);
      return isFront ? seamBase : -seamBase;
    }

    // Smooth pillow puff in X and Y
    const tY = y / bodyHalfH; // -1..1 inside pouch body
    const tX = (u - 0.5) * 2; // -1..1 across width

    // Pinch tightly at vertical side seams, fuller profile through middle
    const puffY = Math.pow(Math.max(0, Math.cos(tY * Math.PI * 0.5)), 0.55);
    const puffX = Math.pow(Math.max(0, Math.cos(tX * Math.PI * 0.5)), 0.62);
    // Subtle foil crinkle micro-variation near top & bottom transitions
    const ripple =
      Math.sin(u * 26.0 + v * 10.0) * 0.005 * (1 - puffX * 0.5) +
      Math.cos(u * 14.0 - v * 22.0) * 0.004 * (1 - puffY * 0.4);

    const z = 0.018 + puffDepth * puffX * puffY + ripple;
    return isFront ? z : -z;
  };

  const getToothOffset = (u: number): number => {
    const p = u * teethCount;
    const tri = 1 - Math.abs((p % 1) * 2 - 1); // 0 -> 1 -> 0
    return tri * toothDepth;
  };

  const addSide = (isFront: boolean) => {
    const baseVertex = positions.length / 3;
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = (u - 0.5) * width;
        let y = (v - 0.5) * height;

        // Serrated zig-zag along top and bottom borders
        if (v > 0.96) {
          const factor = (v - 0.96) / 0.04;
          y += getToothOffset(u) * factor;
        } else if (v < 0.04) {
          const factor = (0.04 - v) / 0.04;
          y -= getToothOffset(u) * factor;
        }

        const z = getZ(u, v, isFront);
        positions.push(x, y, z);
        uvs.push(isFront ? u : 1 - u, v);
      }
    }

    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = baseVertex + iy * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        if (isFront) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }
  };

  addSide(true);
  addSide(false);

  // Stitch side seams cleanly (left and right edges)
  const stride = segX + 1;
  const frontStart = 0;
  const backStart = stride * (segY + 1);

  for (let iy = 0; iy < segY; iy++) {
    // Left seam (ix = 0)
    const f0 = frontStart + iy * stride;
    const f1 = f0 + stride;
    const b0 = backStart + iy * stride;
    const b1 = b0 + stride;
    indices.push(b0, f0, f1, b0, f1, b1);

    // Right seam (ix = segX)
    const rf0 = f0 + segX;
    const rf1 = f1 + segX;
    const rb0 = b0 + segX;
    const rb1 = b1 + segX;
    indices.push(rf0, rb0, rb1, rf0, rb1, rf1);
  }

  // Stitch top & bottom serrated lips
  for (let ix = 0; ix < segX; ix++) {
    // Top edge
    const tf0 = frontStart + segY * stride + ix;
    const tf1 = tf0 + 1;
    const tb0 = backStart + segY * stride + ix;
    const tb1 = tb0 + 1;
    indices.push(tf0, tf1, tb1, tf0, tb1, tb0);

    // Bottom edge
    const bf0 = frontStart + ix;
    const bf1 = bf0 + 1;
    const bb0 = backStart + ix;
    const bb1 = bb0 + 1;
    indices.push(bb0, bb1, bf1, bb0, bf1, bf0);
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an inflated, plump 3D four-pointed rounded diamond sparkle mascot
 * matching the cute reference silhouette with zero seam notch.
 */
export function createPuffyFourPointStarGeometry(
  outerRadius = 0.64,
  innerRadius = 0.31,
  depth = 0.24
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const points = 4;
  const steps = 160;
  // Offset start to PI/4 (concave waist) so the seam sits away from sharp lobe tips
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2 + Math.PI / 4;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    // Smooth rounded diamond-sparkle silhouette (curved concave sides, cute chubby tips)
    const lobe = Math.abs(Math.cos(theta * (points / 2)));
    const r = innerRadius + (outerRadius - innerRadius) * Math.pow(lobe, 1.45);
    const x = cosT * r;
    const y = sinT * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: depth * 0.38,
    bevelEnabled: true,
    bevelThickness: depth * 0.64,
    bevelSize: 0.095,
    bevelSegments: 16,
    curveSegments: 32,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a plump 3D rounded five-pointed star geometry (for Nova card character).
 */
export function createPuffyFivePointStarGeometry(
  outerRadius = 0.48,
  innerRadius = 0.23,
  depth = 0.24
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  const pts: THREE.Vector2[] = [];

  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    pts.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }

  // Smooth rounded quadratic spline through star vertices
  const startMid = new THREE.Vector2().addVectors(pts[pts.length - 1], pts[0]).multiplyScalar(0.5);
  shape.moveTo(startMid.x, startMid.y);
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mid = new THREE.Vector2().addVectors(curr, next).multiplyScalar(0.5);
    shape.quadraticCurveTo(curr.x, curr.y, mid.x, mid.y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * 0.45,
    bevelEnabled: true,
    bevelThickness: depth * 0.6,
    bevelSize: 0.085,
    bevelSegments: 12,
    curveSegments: 24,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a crisp rounded-rectangle card body with bevelled edges.
 */
export function createRoundedCardGeometry(
  width = 1.62,
  height = 2.26,
  radius = 0.11,
  thickness = 0.032
): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a rounded rectangle Shape centered at 0,0 for card front/back planes
 * with properly normalized 0..1 UVs.
 */
export function createRoundedPlaneGeometry(
  width = 1.6,
  height = 2.24,
  radius = 0.105
): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uvArr = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvArr[i * 2] = (pos.getX(i) + hw) / width;
    uvArr[i * 2 + 1] = (pos.getY(i) + hh) / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geo.computeVertexNormals();
  return geo;
}
