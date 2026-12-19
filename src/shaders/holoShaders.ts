// Custom GLSL shaders for HOLO holographic effects

export const starMascotVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const starMascotFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  vec3 iridescence(float t) {
    // Soft pearl-pastel holographic rainbow palette matching reference star
    vec3 a = vec3(0.84, 0.80, 0.90);
    vec3 b = vec3(0.22, 0.22, 0.24);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.05, 0.36, 0.68);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 1.85);

    // Subtle shifting angle based on surface normal, time, and mouse
    float shift = dot(N, normalize(vec3(0.6 + uPointer.x * 0.5, 0.7 + uPointer.y * 0.5, 0.45))) * 0.75
                + vLocalPos.x * 0.38 - vLocalPos.y * 0.28
                + uTime * 0.22;

    vec3 irid = iridescence(shift);
    // Boost pastel vibrancy slightly near edges
    vec3 rainbowEdge = iridescence(shift + 0.35 + fresnel * 0.45);
    rainbowEdge = mix(rainbowEdge, vec3(1.0, 0.62, 0.86), 0.25 * max(0.0, sin(shift * 4.0)));
    rainbowEdge = mix(rainbowEdge, vec3(0.42, 0.94, 0.98), 0.25 * max(0.0, cos(shift * 3.5)));

    vec3 baseColor = mix(irid, rainbowEdge, smoothstep(0.08, 0.85, fresnel));

    // Pearl white inner glow
    float centerGlow = smoothstep(0.95, 0.15, fresnel);
    baseColor = mix(baseColor, vec3(0.96, 0.96, 1.0), centerGlow * 0.32);

    // Dual glossy studio specular highlights
    vec3 L1 = normalize(vec3(-0.45, 0.75, 0.9));
    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 48.0);

    vec3 L2 = normalize(vec3(0.65, -0.35, 0.7));
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 22.0);

    // Soft diffuse shading to keep pillowy 3D depth
    float diff = 0.72 + 0.28 * max(dot(N, L1), 0.0);

    vec3 color = baseColor * diff + vec3(1.0) * spec1 * 0.85 + vec3(0.9, 0.95, 1.0) * spec2 * 0.28;
    // Subtle pink-cyan rim light
    color += vec3(0.95, 0.55, 0.92) * pow(fresnel, 3.0) * 0.28;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const packTopTearVertexShader = /* glsl */ `
  uniform float uTearProgress;   // 0 (sealed) -> 1 (fully torn left-to-right)
  uniform float uBurstProgress;  // 0 (attached right edge) -> 1 (flies off upper-right)
  uniform float uTime;

  varying vec2 vUv;
  varying float vPeelAmt;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float u = uv.x; // 0 left edge -> 1 right edge
    float localY = clamp((uv.y - 0.875) / 0.125, 0.0, 1.0); // 0 tear seam -> 1 top crimp teeth

    // Exactly matches the tear front moving slowly left-to-right!
    // Vertices to the RIGHT of uTearProgress stay 100% locked flat & sealed.
    float behind = uTearProgress - u;
    float peel = clamp(behind * 1.45, 0.0, 1.0);
    float smoothPeel = peel * peel * (3.0 - 2.0 * peel);
    vPeelAmt = smoothPeel;

    if (smoothPeel > 0.001) {
      // Hinge & curl the torn left portion upward and backward so the viewer clearly
      // sees the bright brushed white-silver inner foil underside like the reference video!
      float distPast = max(0.0, behind);
      float curlAngle = min(3.05, smoothPeel * 2.15 + distPast * 1.15);

      // Curl relative to the tear seam hinge
      float stripH = localY * 0.34;
      float liftY = sin(smoothPeel * 1.25) * 0.34 + distPast * 0.28;
      float bendY = -stripH * (1.0 - cos(curlAngle)) * 0.52;
      float bendZ = stripH * sin(curlAngle) * 0.85 + sin(smoothPeel * 2.2) * 0.11;

      // Subtle playful foil crinkle wave while tearing
      float flutter = sin(u * 14.0 - uTime * 16.0) * 0.014 * smoothPeel;
      float pullX = -sin(smoothPeel * 1.25) * 0.06 + smoothPeel * 0.08;

      pos.x += pullX;
      pos.y += liftY + bendY + flutter;
      pos.z += bendZ + 0.04 * smoothPeel;
    }

    // Once 100% torn (uBurstProgress > 0), whip the detached foil ribbon off upper-right!
    if (uBurstProgress > 0.001) {
      float b = uBurstProgress;
      float arch = sin(u * 3.14159) * 0.32 * b;
      pos.x += b * (1.18 + (1.0 - u) * 0.38);
      pos.y += b * 1.38 + arch - b * b * 0.32;
      pos.z += b * 0.58 + sin(u * 6.0 + b * 5.0) * 0.16 * b;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const packTopTearFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uBurstProgress;
  uniform float uTearProgress;

  varying vec2 vUv;
  varying float vPeelAmt;

  void main() {
    float alpha = 1.0 - smoothstep(0.68, 1.0, uBurstProgress);
    if (alpha < 0.01) discard;

    vec4 texCol = texture2D(uMap, vUv);

    if (gl_FrontFacing) {
      // Match the lit studio sheen & crisp clearcoat highlight of the bottom pouch
      float studioTop = smoothstep(0.18, 0.72, vUv.x) * (1.0 - smoothstep(0.75, 0.98, vUv.x));
      float seamShade = smoothstep(0.875, 0.925, vUv.y);
      float creaseGlow = smoothstep(0.04, 0.35, vPeelAmt) * (1.0 - smoothstep(0.55, 0.95, vPeelAmt));
      vec3 col = texCol.rgb * (1.08 + 0.06 * seamShade) + vec3(0.14, 0.15, 0.22) * studioTop * 0.65;
      col += vec3(0.18, 0.18, 0.22) * creaseGlow;
      // Bright crisp white inner-foil highlight along the jagged torn edge once peeled!
      float tornEdge = (1.0 - smoothstep(0.875, 0.906, vUv.y)) * smoothstep(0.04, 0.22, vPeelAmt);
      col = mix(col, vec3(0.95, 0.96, 0.99), tornEdge * 0.78);
      gl_FragColor = vec4(col, alpha);
    } else {
      // Pearly brushed silver-white inner foil underside (exactly like reference frames!)
      float brushed = 0.9 + 0.06 * sin(vUv.x * 95.0) + 0.04 * cos(vUv.y * 120.0);
      vec3 foilInner = vec3(0.94, 0.95, 0.98) * brushed;
      foilInner = mix(foilInner, texCol.rgb, 0.06);
      gl_FragColor = vec4(foilInner, alpha);
    }
  }
`;

export const packTearSlitVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const packTearSlitFragmentShader = /* glsl */ `
  uniform float uTearProgress;
  uniform float uTime;

  varying vec2 vUv;

  vec3 rainbow(float t) {
    float x = fract(t) * 6.0;
    vec3 c0 = vec3(1.00, 0.22, 0.65);
    vec3 c1 = vec3(1.00, 0.56, 0.15);
    vec3 c2 = vec3(1.00, 0.90, 0.18);
    vec3 c3 = vec3(0.24, 0.94, 0.42);
    vec3 c4 = vec3(0.12, 0.84, 1.00);
    vec3 c5 = vec3(0.72, 0.30, 1.00);
    if (x < 1.0) return mix(c0, c1, x);
    if (x < 2.0) return mix(c1, c2, x - 1.0);
    if (x < 3.0) return mix(c2, c3, x - 2.0);
    if (x < 4.0) return mix(c3, c4, x - 3.0);
    if (x < 5.0) return mix(c4, c5, x - 4.0);
    return mix(c5, c0, x - 5.0);
  }

  void main() {
    if (uTearProgress <= 0.01) discard;

    // Strictly reveal only the ALREADY TORN left portion (u < uTearProgress)!
    float maskX = 1.0 - smoothstep(uTearProgress - 0.03, uTearProgress + 0.02, vUv.x);
    if (maskX < 0.01) discard;

    // Bottom half of slit = crisp jagged white inner foil lip on the torn pouch
    float whiteLip = smoothstep(0.05, 0.32, vUv.y) * (1.0 - smoothstep(0.42, 0.56, vUv.y));
    // Upper half = vivid bright holographic rainbow fissure escaping the crack!
    float slitGlow = smoothstep(0.32, 0.56, vUv.y) * (1.0 - smoothstep(0.68, 0.98, vUv.y));

    vec3 rb = rainbow(vUv.x * 2.8 - uTime * 1.6);
    // Hot white-rainbow sparkle right at the advancing rip tip (vUv.x ≈ uTearProgress)
    float ripTip = exp(-abs(vUv.x - uTearProgress) * 14.0) * smoothstep(0.2, 0.65, vUv.y);

    vec3 col = mix(vec3(0.95, 0.96, 0.99), rb, clamp(slitGlow * 1.2, 0.0, 1.0));
    col = mix(col, vec3(1.0, 0.99, 1.0), clamp(ripTip * 0.9, 0.0, 1.0));

    float alpha = clamp((whiteLip * 0.94 + slitGlow * 0.88 + ripTip * 0.7) * maskX, 0.0, 1.0);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

export const rainbowFanVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const rainbowFanFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uTearProgress;   // 0 -> 1 as tear travels left to right
  uniform float uBurstProgress;  // 0 -> 1 fan expansion intensity
  uniform float uFade;           // 1 -> 0 fade/retract out
  uniform float uOriginY;        // UV y of tear opening
  uniform float uPackHalfWidth;  // UV half-width of pack
  uniform float uAspect;         // viewport width / height

  varying vec2 vUv;

  vec3 spectrum(float t) {
    // Vivid, clean rainbow palette matching reference video:
    // pink -> red-orange -> yellow -> green -> cyan -> blue -> violet
    float x = fract(t) * 6.0;
    vec3 c0 = vec3(1.00, 0.19, 0.62); // hot pink
    vec3 c1 = vec3(1.00, 0.48, 0.12); // orange
    vec3 c2 = vec3(1.00, 0.86, 0.14); // sunny yellow
    vec3 c3 = vec3(0.22, 0.92, 0.38); // bright green
    vec3 c4 = vec3(0.08, 0.80, 1.00); // cyan
    vec3 c5 = vec3(0.32, 0.36, 1.00); // electric blue
    vec3 c6 = vec3(0.76, 0.28, 1.00); // violet

    if (x < 1.0) return mix(c0, c1, x);
    if (x < 2.0) return mix(c1, c2, x - 1.0);
    if (x < 3.0) return mix(c2, c3, x - 2.0);
    if (x < 4.0) return mix(c3, c4, x - 3.0);
    if (x < 5.0) return mix(c4, c5, x - 4.0);
    return mix(c5, c6, x - 5.0);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float isActive = smoothstep(0.0, 0.04, uTearProgress) * uFade;
    if (isActive <= 0.001) discard;

    vec2 p = vUv;
    float dy = p.y - uOriginY;
    if (dy < -0.025) discard;

    // Aspect-corrected offset from pack center tear line
    float dx = (p.x - 0.5) * uAspect;
    float hw = uPackHalfWidth * uAspect;

    // Progress along tear line from left (-hw) to right (+hw) — exact reference curtain unzip!
    float fanSpread = mix(1.05, 1.55, uBurstProgress);
    float normSpread = dy / max(0.001, (1.0 - uOriginY));
    float rayWidthAtY = hw * (1.0 + normSpread * fanSpread * 2.15);

    // Every pixel maps cleanly back to its emission position along the tear seam [-1, 1]
    float emitNorm = clamp(dx / max(0.0001, rayWidthAtY), -2.0, 2.0);
    // Tear edge opens smoothly left (-1.0) -> right (+1.0) ONLY up to uTearProgress!
    float tornRightNorm = mix(-0.92, 1.02, clamp(uTearProgress, 0.0, 1.0));
    float leftEdge = smoothstep(-1.05, -0.96, emitNorm);
    float rightEdge = 1.0 - smoothstep(tornRightNorm - 0.06, tornRightNorm + 0.05, emitNorm);
    float alphaMask = leftEdge * rightEdge;

    // Project pixel back to ray coordinate for wavy upward ribbon stripes
    float rayU = emitNorm;

    // Wavy sinusoidal oscillation traveling UPWARD along each ribbon ray!
    float wavePhase = dy * 28.0 - uTime * 9.5 + rayU * 5.0;
    float wave = sin(wavePhase) * (0.042 + 0.042 * normSpread);
    float waveCoord = rayU + wave;

    // Sharp vibrant wavy rainbow bands (classic playful holo look from reference!)
    float bandCount = mix(4.2, 5.8, uBurstProgress);
    float bands = (waveCoord * 0.5 + 0.5) * bandCount + sin(dy * 12.0 - uTime * 5.0) * 0.1;
    vec3 col = spectrum(bands);

    // Crisp ribbon separation grooves + luminous highlights
    float stripeMod = 0.87 + 0.13 * cos(bands * 6.28318);
    col *= stripeMod;

    // Soft bright white glow right at the pack tear lip
    float lipGlow = exp(-max(0.0, dy) * 26.0) * (0.85 + 0.35 * sin(uTime * 18.0));
    col = mix(col, vec3(1.0, 0.98, 1.0), clamp(lipGlow * 0.72, 0.0, 0.85));

    // Smooth upward growth front during initial tear
    float reach = mix(0.35, 1.18, clamp(uTearProgress * 2.2 + uBurstProgress * 0.5, 0.0, 1.0));
    float topMask = 1.0 - smoothstep(reach - 0.12, reach + 0.05, normSpread);

    float baseFade = smoothstep(-0.02, 0.018, dy);

    // Twinkling pixel sparkles inside the rainbow fan
    vec2 spGrid = floor(vec2(waveCoord * 18.0, dy * 30.0 - uTime * 6.0));
    float sp = step(0.965, hash(spGrid));
    float spPulse = 0.5 + 0.5 * sin(uTime * 16.0 + hash(spGrid + 5.0) * 6.28);
    col += vec3(1.0) * sp * spPulse * 0.55;

    float alpha = clamp(alphaMask * 0.94 * baseFade * topMask * uFade, 0.0, 1.0);

    // Gentle fade-off only at extreme top edge for clean composition
    alpha *= mix(1.0, 0.82, smoothstep(0.88, 1.0, p.y));

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const cardHoloVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const cardHoloFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform vec3 uTint;
  uniform float uSeed;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec3 rainbow(float t) {
    return 0.62 + 0.38 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    // Rounded-rect soft mask so overlay matches card corners cleanly
    vec2 centered = vUv - 0.5;
    vec2 q = abs(centered) - vec2(0.495 - 0.055, 0.495 - 0.042);
    float dist = length(max(q, 0.0)) - 0.048;
    if (dist > 0.0) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float viewDot = clamp(dot(N, V), 0.0, 1.0);

    // Diagonal holographic rainbow foil sweep linked to pointer tilt & time
    float diag = vUv.x * 1.15 + vUv.y * 0.85;
    float shift = diag * 1.35 + (uPointer.x * 1.15 - uPointer.y * 0.85) + uSeed * 1.7 + uTime * 0.16;
    vec3 holo = rainbow(shift);

    // Crisp diagonal gloss beam sweeping across on hover
    float beamPos = fract(diag * 0.55 + uPointer.x * 0.45 - uPointer.y * 0.35 + uSeed * 0.3 + uTime * 0.05);
    float beam = pow(max(0.0, 1.0 - abs(beamPos - 0.5) * 4.0), 2.6);

    // Subtle rainbow diffraction bands (clean & smooth, zero grainy speckles)
    float fine = 0.82 + 0.18 * sin((vUv.x * 42.0 + vUv.y * 28.0) + uPointer.x * 7.0);
    vec3 foil = mix(holo, uTint, 0.18) * fine;

    // Gentle fresnel edge catchlight
    float edge = pow(1.0 - viewDot, 2.2);

    // Bright liquid-rainbow additive sheen — keeps dark text crisp & colors vivid!
    float baseGlow = mix(0.05, 0.22, uHover);
    vec3 color = foil * baseGlow
               + vec3(1.0) * (beam * mix(0.08, 0.32, uHover) + edge * mix(0.05, 0.16, uHover));

    gl_FragColor = vec4(color, 1.0);
  }
`;
