# holo — 3D Collectible Card Pack Experience

An interactive 3D collectible card pack opening experience built with **React**, **Three.js / React Three Fiber**, **custom GLSL shaders**, **GSAP**, and **Framer Motion**.

[Watch the 18s Showcase Video (`holo-showcase.mp4`)](./holo-showcase.mp4)

## Highlights

- **3D Foil Pack & Mascot** — Procedurally sculpted pillow-puffed packet with crimped metallic seams, serrated zig-zag edges, custom iridescent 4-point sparkle mascot shader, and three pack variations (**Electric Blue**, **Bright Pink**, **Holo Violet**).
- **Full Tear-to-Open Gate** — Drag left-to-right across the top seam (or click once) to peel the foil strip and progressively unzip a wavy rainbow holographic curtain. Releasing early smoothly re-seals the pack; reaching 100% triggers the burst.
- **3D Round Carousel Reveal** — After the pack drops away, 150+ instanced confetti strips and sparkles erupt while all 5 cards orbit around in a smooth 3D elliptical carousel before settling into their resting row (or a 3+2 grid on mobile).
- **5 Unique Collectible Cards & Hover Expressions** — Smooth, jitter-free hover lift, damped 3D tilt, moving `AdditiveBlending` holographic foil sweep, and a distinct facial expression for every character:
  - **Cubit** (`Common · BLOCK`) — Playful wink
  - **Nova** (`Rare · STAR`) — Happy `^ ^` smile
  - **Ringo** (`Rare · RING`) — Surprised `o`
  - **Blip** (`Common · BUBBLE`) — Joyful `> <` giggle
  - **Facet** (`Ultra · PRISM`) — Confident smirk
- **Synthesized Web Audio SFX** — Click, hover, foil tear, rainbow burst, and ascending reveal chimes (off by default via the top-right toggle).
- **Responsive & Optimized** — Shared GPU geometry/texture caching with idle pre-warming, stationary flat hit planes (zero hover raycast feedback loops), sleeping particle system, and adaptive desktop/tablet/mobile layouts.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Three.js + React Three Fiber + Drei
- Custom GLSL Shaders (iridescent mascot, wavy rainbow curtain, card foil sweep)
- GSAP (deterministic opening/reset timelines)
- Framer Motion + Lucide React
- Web Audio API (procedural SFX)

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── App.tsx
├── data/cards.ts                  # Pack variants & collectible card metadata
├── shaders/holoShaders.ts         # Custom GLSL shaders
├── utils/
│   ├── cache.ts                   # Shared GPU geometry & texture cache
│   ├── geometry.ts                # Procedural pack, star & card geometries
│   ├── textures.ts                # High-DPI CanvasTexture generators
│   └── sound.ts                   # Synthesized Web Audio SFX engine
└── components/
    ├── Scene.tsx
    ├── Pack.tsx
    ├── PackOpeningAnimation.tsx
    ├── HolographicEffect.tsx
    ├── ParticleSystem.tsx
    ├── CardCollection.tsx
    ├── CollectibleCard.tsx
    ├── CardCharacter3D.tsx
    ├── MascotFace.tsx
    ├── SoundToggle.tsx
    └── OpenAnotherPackButton.tsx
```
