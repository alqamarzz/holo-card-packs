import * as THREE from 'three';
import { CardData, PackVariant } from '../data/cards';

const CARD_W = 640;
const CARD_H = 896;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates crisp, foil-textured pack artwork CanvasTexture matching the reference design.
 */
export function createPackTexture(variant: PackVariant, isBack = false): THREE.CanvasTexture {
  const W = 768;
  const H = 1064;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Rich vertical & radial foil gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, variant.highlightColor);
  baseGrad.addColorStop(0.22, variant.baseColor);
  baseGrad.addColorStop(0.72, variant.baseColor);
  baseGrad.addColorStop(1, variant.darkColor);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Glossy pillow center illumination
  const centerGlow = ctx.createRadialGradient(W * 0.44, H * 0.46, 40, W * 0.5, H * 0.5, W * 0.72);
  centerGlow.addColorStop(0, 'rgba(255,255,255,0.16)');
  centerGlow.addColorStop(0.45, 'rgba(255,255,255,0.03)');
  centerGlow.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, W, H);

  // Subtle vertical metallic sheen bands down the pouch edges
  const sheenLeft = ctx.createLinearGradient(0, 0, W * 0.14, 0);
  sheenLeft.addColorStop(0, 'rgba(0,0,0,0.22)');
  sheenLeft.addColorStop(0.45, 'rgba(255,255,255,0.16)');
  sheenLeft.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenLeft;
  ctx.fillRect(0, 0, W * 0.14, H);

  const sheenRight = ctx.createLinearGradient(W, 0, W * 0.86, 0);
  sheenRight.addColorStop(0, 'rgba(0,0,0,0.24)');
  sheenRight.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  sheenRight.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenRight;
  ctx.fillRect(W * 0.86, 0, W * 0.14, H);

  // Diagonal holographic foil sheen stripe across body
  const diagGrad = ctx.createLinearGradient(0, H * 0.12, W, H * 0.72);
  diagGrad.addColorStop(0, 'rgba(255,255,255,0)');
  diagGrad.addColorStop(0.42, 'rgba(255,255,255,0)');
  diagGrad.addColorStop(0.5, 'rgba(255,255,255,0.13)');
  diagGrad.addColorStop(0.56, 'rgba(255,255,255,0)');
  diagGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = diagGrad;
  ctx.fillRect(0, 0, W, H);

  // Top and bottom crimped metallic bands
  const crimpH = Math.round(H * 0.083);
  const drawCrimp = (yStart: number) => {
    ctx.fillStyle = variant.crimpTint;
    ctx.fillRect(0, yStart, W, crimpH);
    const numRidges = 38;
    const ridgeW = W / numRidges;
    for (let i = 0; i < numRidges; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(i * ridgeW, yStart, ridgeW * 0.52, crimpH);
    }
    const edgeShade = ctx.createLinearGradient(0, yStart, 0, yStart + crimpH);
    edgeShade.addColorStop(0, 'rgba(0,0,0,0.12)');
    edgeShade.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    edgeShade.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, yStart, W, crimpH);
  };
  drawCrimp(0);
  drawCrimp(H - crimpH);

  // Subtle horizontal seam line just below top crimp
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, crimpH, W, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(0, crimpH + 3, W, 2);

  if (!isBack) {
    // Micro "TEAR HERE ->" along top tear line
    ctx.save();
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.textBaseline = 'middle';
    ctx.fillText('TEAR HERE →', 58, crimpH + 32);

    // Subtle dashed perforation line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(222, crimpH + 32);
    ctx.lineTo(W - 52, crimpH + 32);
    ctx.stroke();
    ctx.restore();

    // Small notch ticks on left & right edges at tear line
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(0, crimpH + 22);
    ctx.lineTo(18, crimpH + 32);
    ctx.lineTo(0, crimpH + 42);
    ctx.closePath();
    ctx.fill();

    // Bold lowercase "holo" brand mark near top-left
    ctx.save();
    ctx.font = '700 104px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillText('holo', 58, crimpH + 74);
    ctx.restore();

    // Small "SERIES 1" badge top-right
    ctx.save();
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.letterSpacing = '2px';
    ctx.fillText('SERIES 1', W - 58, crimpH + 108);
    ctx.restore();

    // Subtle soft glowing halo right behind the central 3D star mascot
    const halo = ctx.createRadialGradient(W * 0.5, H * 0.555, 25, W * 0.5, H * 0.555, 260);
    halo.addColorStop(0, 'rgba(255,255,255,0.22)');
    halo.addColorStop(0.55, 'rgba(255,255,255,0.06)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.555, 260, 0, Math.PI * 2);
    ctx.fill();

    // Bottom left & right micro details
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText('Card pack', 58, H - crimpH - 34);

    ctx.textAlign = 'right';
    ctx.fillText('5 cards', W - 58, H - crimpH - 34);

    // Subtle micro sparkle dots scattered cleanly
    const drawMiniStar = (cx: number, cy: number, r: number, alpha: number) => {
      ctx.save();
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
      ctx.restore();
    };
    drawMiniStar(W * 0.82, H * 0.31, 14, 0.52);
    drawMiniStar(W * 0.16, H * 0.72, 11, 0.42);
    drawMiniStar(W * 0.84, H * 0.76, 9, 0.36);
  } else {
    // Back of the pack: clean center back seam + subtle wordmark
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(W / 2 - 14, crimpH, 28, H - crimpH * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(W / 2 - 2, crimpH, 4, H - crimpH * 2);

    ctx.save();
    ctx.font = '700 84px "Fredoka", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('holo', W / 2, H * 0.48);
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText('COLLECTIBLE SERIES 1', W / 2, H * 0.56);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates crisp high-DPI front card frame & custom character background artwork.
 * The 3D character floats right in front of the inset art window!
 */
export function createCardFrontTexture(card: CardData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;

  // 1. Card outer base frame gradient
  const frameGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  frameGrad.addColorStop(0, card.frameTop);
  frameGrad.addColorStop(1, card.frameBottom);
  ctx.fillStyle = frameGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle top glossy rim highlight
  const topRim = ctx.createLinearGradient(0, 0, 0, CARD_H * 0.25);
  topRim.addColorStop(0, card.theme === 'light' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)');
  topRim.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topRim;
  ctx.fillRect(0, 0, CARD_W, CARD_H * 0.25);

  // 2. Inset Art Window dimensions
  const padX = 44;
  const winX = padX;
  const winY = 44;
  const winW = CARD_W - padX * 2;
  const winH = 516;
  const winR = 28;

  ctx.save();
  roundRect(ctx, winX, winY, winW, winH, winR);
  ctx.clip();

  // Character-specific rich vibrant backgrounds matching the reference video!
  if (card.id === 'cubit') {
    const g = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    g.addColorStop(0, '#109A6A');
    g.addColorStop(0.55, '#0C7653');
    g.addColorStop(1, '#084E37');
    ctx.fillStyle = g;
    ctx.fillRect(winX, winY, winW, winH);

    // Subtle geometric isometric grid lines
    ctx.strokeStyle = 'rgba(182, 255, 165, 0.14)';
    ctx.lineWidth = 2;
    for (let x = winX; x <= winX + winW; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, winY);
      ctx.lineTo(x, winY + winH);
      ctx.stroke();
    }
    for (let y = winY; y <= winY + winH; y += 48) {
      ctx.beginPath();
      ctx.moveTo(winX, y);
      ctx.lineTo(winX + winW, y);
      ctx.stroke();
    }
    // Radial lime spotlight behind Cubit
    const glow = ctx.createRadialGradient(CARD_W / 2, winY + winH * 0.5, 20, CARD_W / 2, winY + winH * 0.5, 290);
    glow.addColorStop(0, 'rgba(205, 255, 118, 0.48)');
    glow.addColorStop(0.55, 'rgba(120, 255, 132, 0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(winX, winY, winW, winH);

    // Soft floating shadow ellipse below Cubit
    ctx.fillStyle = 'rgba(4, 38, 25, 0.42)';
    ctx.beginPath();
    ctx.ellipse(CARD_W / 2, winY + winH * 0.84, 130, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.id === 'nova') {
    // Vibrant pink & golden yellow radial sunburst!
    const cx = CARD_W / 2;
    const cy = winY + winH * 0.48;
    ctx.fillStyle = '#FF5AA5';
    ctx.fillRect(winX, winY, winW, winH);

    const rays = 18;
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = a0 + Math.PI / rays;
      ctx.fillStyle = i % 2 === 0 ? '#FFE24B' : '#FF47A0';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 460, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    const core = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
    core.addColorStop(0, 'rgba(255,255,220,0.85)');
    core.addColorStop(0.45, 'rgba(255,235,110,0.35)');
    core.addColorStop(1, 'rgba(255,70,160,0)');
    ctx.fillStyle = core;
    ctx.fillRect(winX, winY, winW, winH);

    // Soft warm shadow beneath Nova
    ctx.fillStyle = 'rgba(170, 50, 88, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, winY + winH * 0.84, 118, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.id === 'ringo') {
    // Deep blue & cosmic purple space theme with subtle dot grid & stars
    const g = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    g.addColorStop(0, '#1B3A9C');
    g.addColorStop(0.5, '#3A2398');
    g.addColorStop(1, '#581CA0');
    ctx.fillStyle = g;
    ctx.fillRect(winX, winY, winW, winH);

    // Subtle cosmic dot matrix
    ctx.fillStyle = 'rgba(190, 232, 255, 0.22)';
    for (let x = winX + 26; x < winX + winW; x += 44) {
      for (let y = winY + 26; y < winY + winH; y += 44) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cosmic glow nebula behind Ringo
    const neb = ctx.createRadialGradient(CARD_W / 2, winY + winH * 0.48, 25, CARD_W / 2, winY + winH * 0.48, 270);
    neb.addColorStop(0, 'rgba(98, 224, 255, 0.36)');
    neb.addColorStop(0.55, 'rgba(104, 112, 255, 0.16)');
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(winX, winY, winW, winH);

    // Twinkling stars
    const stars = [
      [110, 110, 9], [520, 125, 11], [150, 440, 7], [510, 415, 8],
      [250, 92, 6], [420, 150, 5], [105, 290, 6], [545, 280, 6],
    ];
    stars.forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
      ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(14, 12, 54, 0.42)';
    ctx.beginPath();
    ctx.ellipse(CARD_W / 2, winY + winH * 0.84, 122, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.id === 'blip') {
    // Soft warm peach & coral concentric rings background
    const g = ctx.createRadialGradient(CARD_W / 2, winY + winH * 0.46, 20, CARD_W / 2, winY + winH * 0.46, 360);
    g.addColorStop(0, '#FFD4C7');
    g.addColorStop(0.55, '#F5ADA0');
    g.addColorStop(1, '#E88B7D');
    ctx.fillStyle = g;
    ctx.fillRect(winX, winY, winW, winH);

    // Concentric bubble ripples
    const cx = CARD_W / 2;
    const cy = winY + winH * 0.47;
    [135, 195, 260, 330].forEach((r, idx) => {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.34 - idx * 0.06})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle floating mini bubbles
    [[120, 120, 18], [520, 145, 13], [140, 425, 12], [505, 405, 20]].forEach(([bx, by, br]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(148, 42, 36, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, winY + winH * 0.84, 118, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // FACET: Deep cosmic violet & blue with crisp faceted crystal light rays
    const g = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    g.addColorStop(0, '#1D1859');
    g.addColorStop(0.5, '#3A1D8A');
    g.addColorStop(1, '#120C33');
    ctx.fillStyle = g;
    ctx.fillRect(winX, winY, winW, winH);

    // Subtle prismatic geometric shards in background
    ctx.fillStyle = 'rgba(192, 130, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(winX, winY + 120);
    ctx.lineTo(CARD_W * 0.45, winY);
    ctx.lineTo(CARD_W * 0.55, winY + winH);
    ctx.lineTo(winX, winY + 420);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(92, 224, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(winX + winW, winY + 80);
    ctx.lineTo(CARD_W * 0.62, winY + winH * 0.52);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.closePath();
    ctx.fill();

    const glow = ctx.createRadialGradient(CARD_W / 2, winY + winH * 0.48, 20, CARD_W / 2, winY + winH * 0.48, 265);
    glow.addColorStop(0, 'rgba(190, 128, 255, 0.45)');
    glow.addColorStop(0.55, 'rgba(116, 62, 240, 0.18)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(winX, winY, winW, winH);

    // Sparkles
    [[118, 122, 12], [516, 130, 10], [160, 420, 8], [492, 412, 14]].forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(240, 210, 255, 0.9)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
      ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(10, 6, 30, 0.5)';
    ctx.beginPath();
    ctx.ellipse(CARD_W / 2, winY + winH * 0.84, 122, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner inset shadow border on window
  ctx.restore();
  ctx.save();
  roundRect(ctx, winX, winY, winW, winH, winR);
  ctx.strokeStyle = card.theme === 'light' ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // 3. Lower Card Typography & Collectible Info (high contrast & crisp on mobile)
  const textMain = card.theme === 'light' ? '#131D1A' : '#FFFFFF';
  const textMuted = card.theme === 'light' ? 'rgba(19,29,26,0.78)' : 'rgba(255,255,255,0.78)';

  // Character name
  ctx.save();
  ctx.font = '700 72px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = textMain;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(card.name, padX + 4, 604);
  ctx.restore();

  // Type micro pill badge on right
  ctx.save();
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const badgeMetrics = ctx.measureText(card.badge);
  const bPadX = 22;
  const bW = badgeMetrics.width + bPadX * 2;
  const bH = 46;
  const bX = CARD_W - padX - bW;
  const bY = 626;
  roundRect(ctx, bX, bY, bW, bH, bH / 2);
  ctx.fillStyle = card.badgeBg;
  ctx.fill();
  ctx.fillStyle = card.badgeText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.badge, bX + bW / 2, bY + bH / 2 + 1);
  ctx.restore();

  // Subtle divider line
  ctx.fillStyle = card.theme === 'light' ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.18)';
  ctx.fillRect(padX + 2, 778, CARD_W - padX * 2 - 4, 2.5);

  // Bottom collector number
  ctx.save();
  ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = textMuted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.number, padX + 4, 826);

  // Rarity dots + label on right
  const rLabel = card.rarity;
  ctx.font = '800 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = textMain;
  ctx.fillText(rLabel, CARD_W - padX - 4, 826);
  const rWidth = ctx.measureText(rLabel).width;

  const dotBaseX = CARD_W - padX - 4 - rWidth - 20;
  for (let i = 0; i < card.rarityDots; i++) {
    ctx.beginPath();
    ctx.fillStyle =
      card.rarity === 'Ultra'
        ? '#D99BFF'
        : card.rarity === 'Rare'
          ? card.theme === 'light'
            ? '#D18200'
            : '#76E8FF'
          : textMain;
    ctx.arc(dotBaseX - i * 17, 826, 5.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a stylish dark iridescent collectible card back texture.
 */
export function createCardBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  g.addColorStop(0, '#20266A');
  g.addColorStop(0.5, '#191843');
  g.addColorStop(1, '#311969');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Inner ornamental border
  ctx.save();
  roundRect(ctx, 36, 36, CARD_W - 72, CARD_H - 72, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Holographic 4-point star emblem in center
  const cx = CARD_W / 2;
  const cy = CARD_H / 2 - 20;
  const sg = ctx.createLinearGradient(cx - 120, cy - 120, cx + 120, cy + 120);
  sg.addColorStop(0, '#7CF7FF');
  sg.addColorStop(0.35, '#FFA5E2');
  sg.addColorStop(0.7, '#FFE67A');
  sg.addColorStop(1, '#9E8CFF');
  ctx.fillStyle = sg;
  ctx.beginPath();
  const r = 115;
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + 12, cy - 12, cx + r, cy);
  ctx.quadraticCurveTo(cx + 12, cy + 12, cx, cy + r);
  ctx.quadraticCurveTo(cx - 12, cy + 12, cx - r, cy);
  ctx.quadraticCurveTo(cx - 12, cy - 12, cx, cy - r);
  ctx.fill();

  ctx.font = '700 68px "Fredoka", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('holo', cx, cy + 165);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a soft elliptical ambient shadow texture for floating packs & cards.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(38, 36, 28, 0.24)');
  grad.addColorStop(0.45, 'rgba(38, 36, 28, 0.11)');
  grad.addColorStop(1, 'rgba(38, 36, 28, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}
