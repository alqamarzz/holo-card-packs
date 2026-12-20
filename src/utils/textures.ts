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

function drawMiniSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniBasketball(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = -0.3) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#FFD480');
  grad.addColorStop(0.45, '#F97316');
  grad.addColorStop(1, '#9A3412');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(28, 12, 4, 0.8)';
  ctx.lineWidth = Math.max(2, r * 0.065);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(r, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(0, r);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-r * 0.85, 0, r * 0.72, -0.78, 0.78);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(r * 0.85, 0, r * 0.72, Math.PI - 0.78, Math.PI + 0.78);
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates luxury metallic sunburst basketball foil pack artwork matching the reference video.
 */
export function createPackTexture(variant: PackVariant, isBack = false): THREE.CanvasTexture {
  const W = 768;
  const H = 1064;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Rich metallic base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, variant.highlightColor);
  baseGrad.addColorStop(0.3, variant.baseColor);
  baseGrad.addColorStop(0.75, variant.baseColor);
  baseGrad.addColorStop(1, variant.darkColor);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Dramatic metallic sunburst rays emanating from pack center (just like DAILY PACKS!)
  const cx = W * 0.5;
  const cy = H * 0.52;
  const numRays = 26;
  ctx.save();
  for (let i = 0; i < numRays; i++) {
    const a0 = (i / numRays) * Math.PI * 2;
    const a1 = a0 + (Math.PI / numRays) * 0.92;
    const rayGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 760);
    if (i % 2 === 0) {
      rayGrad.addColorStop(0, variant.rayColorA);
      rayGrad.addColorStop(0.55, variant.highlightColor);
      rayGrad.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      rayGrad.addColorStop(0, variant.rayColorB);
      rayGrad.addColorStop(0.7, variant.darkColor);
      rayGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
    }
    ctx.fillStyle = rayGrad;
    ctx.globalAlpha = i % 2 === 0 ? 0.52 : 0.34;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 760, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Hot foil studio center bloom
  const bloom = ctx.createRadialGradient(cx, cy - 30, 18, cx, cy, 360);
  bloom.addColorStop(0, 'rgba(255,255,255,0.55)');
  bloom.addColorStop(0.45, 'rgba(255,244,190,0.18)');
  bloom.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  // 4. Vertical crinkled metallic side edge shading for pillow foil realism
  const sheenLeft = ctx.createLinearGradient(0, 0, W * 0.14, 0);
  sheenLeft.addColorStop(0, 'rgba(0,0,0,0.34)');
  sheenLeft.addColorStop(0.45, 'rgba(255,255,255,0.28)');
  sheenLeft.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenLeft;
  ctx.fillRect(0, 0, W * 0.14, H);

  const sheenRight = ctx.createLinearGradient(W, 0, W * 0.86, 0);
  sheenRight.addColorStop(0, 'rgba(0,0,0,0.36)');
  sheenRight.addColorStop(0.45, 'rgba(255,255,255,0.2)');
  sheenRight.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenRight;
  ctx.fillRect(W * 0.86, 0, W * 0.14, H);

  // Diagonal specular metallic foil flash
  const diag = ctx.createLinearGradient(0, H * 0.08, W, H * 0.78);
  diag.addColorStop(0, 'rgba(255,255,255,0)');
  diag.addColorStop(0.4, 'rgba(255,255,255,0)');
  diag.addColorStop(0.48, 'rgba(255,255,255,0.24)');
  diag.addColorStop(0.55, 'rgba(255,255,255,0)');
  diag.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = diag;
  ctx.fillRect(0, 0, W, H);

  // 5. Top and bottom crimped metallic bands
  const crimpH = Math.round(H * 0.083);
  const drawCrimp = (yStart: number) => {
    ctx.fillStyle = variant.crimpTint;
    ctx.fillRect(0, yStart, W, crimpH);
    const numRidges = 38;
    const ridgeW = W / numRidges;
    for (let i = 0; i < numRidges; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(i * ridgeW, yStart, ridgeW * 0.52, crimpH);
    }
    const edgeShade = ctx.createLinearGradient(0, yStart, 0, yStart + crimpH);
    edgeShade.addColorStop(0, 'rgba(0,0,0,0.18)');
    edgeShade.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    edgeShade.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, yStart, W, crimpH);
  };
  drawCrimp(0);
  drawCrimp(H - crimpH);

  // Crisp seam line below top crimp
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(0, crimpH, W, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(0, crimpH + 3, W, 2);

  if (!isBack) {
    // Micro "TEAR HERE ->" along top tear perforation with crisp contrast on gold foil
    ctx.save();
    ctx.font = '800 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.strokeText('TEAR HERE →', 52, crimpH + 30);
    ctx.fillText('TEAR HERE →', 52, crimpH + 30);

    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(212, crimpH + 30);
    ctx.lineTo(W - 48, crimpH + 30);
    ctx.stroke();
    ctx.restore();

    // Small tear notch triangle on left edge
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.moveTo(0, crimpH + 20);
    ctx.lineTo(18, crimpH + 30);
    ctx.lineTo(0, crimpH + 40);
    ctx.closePath();
    ctx.fill();

    // Decorative flying metallic basketballs around center badge (inspired by soccer/rocket pack motifs!)
    drawMiniBasketball(ctx, W * 0.21, H * 0.26, 48, -0.45);
    drawMiniBasketball(ctx, W * 0.81, H * 0.29, 58, 0.5);
    drawMiniBasketball(ctx, W * 0.17, H * 0.77, 52, 0.3);
    drawMiniBasketball(ctx, W * 0.82, H * 0.76, 44, -0.2);

    // Subtle crisp metallic gold sparkle stars
    drawMiniSparkle(ctx, W * 0.16, H * 0.17, 22, 'rgba(255,255,255,0.92)');
    drawMiniSparkle(ctx, W * 0.86, H * 0.19, 18, 'rgba(255,255,255,0.86)');
    drawMiniSparkle(ctx, W * 0.86, H * 0.48, 20, 'rgba(255,248,195,0.92)');
    drawMiniSparkle(ctx, W * 0.14, H * 0.54, 16, 'rgba(255,248,195,0.88)');
    drawMiniSparkle(ctx, W * 0.5, H * 0.83, 18, 'rgba(255,255,255,0.82)');

    // Shield emblem backing behind "HOOPS PACKS" (echoes reference center badge!)
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = variant.darkColor;
    ctx.beginPath();
    ctx.moveTo(W * 0.12, H * 0.44);
    ctx.lineTo(W * 0.88, H * 0.44);
    ctx.lineTo(W * 0.85, H * 0.69);
    ctx.lineTo(W * 0.5, H * 0.745);
    ctx.lineTo(W * 0.15, H * 0.69);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Inner bright gradient shield fill
    const shGrad = ctx.createLinearGradient(0, H * 0.44, 0, H * 0.745);
    shGrad.addColorStop(0, variant.highlightColor);
    shGrad.addColorStop(0.5, variant.baseColor);
    shGrad.addColorStop(1, variant.darkColor);
    ctx.save();
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.moveTo(W * 0.135, H * 0.45);
    ctx.lineTo(W * 0.865, H * 0.45);
    ctx.lineTo(W * 0.835, H * 0.68);
    ctx.lineTo(W * 0.5, H * 0.732);
    ctx.lineTo(W * 0.165, H * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Bold varsity cream-white outlined title: "HOOPS" / "PACKS"
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    // HOOPS
    ctx.font = '800 132px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.strokeStyle = variant.badgeColor;
    ctx.lineWidth = 22;
    ctx.shadowColor = 'rgba(0,0,0,0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    ctx.strokeText(variant.titleTop, W / 2, H * 0.515);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = variant.badgeTextColor;
    ctx.fillText(variant.titleTop, W / 2, H * 0.515);

    // PACKS
    ctx.font = '800 138px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.strokeStyle = variant.badgeColor;
    ctx.lineWidth = 22;
    ctx.shadowColor = 'rgba(0,0,0,0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    ctx.strokeText(variant.titleBottom, W / 2, H * 0.618);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = variant.badgeTextColor;
    ctx.fillText(variant.titleBottom, W / 2, H * 0.618);
    ctx.restore();

    // Subtitle inside lower shield chevron
    ctx.save();
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 6;
    ctx.fillText(variant.subLabel, W / 2, H * 0.685);
    ctx.restore();

    // Bottom crisp foil pack details with dark outline for instant legibility
    ctx.save();
    ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.52)';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.strokeText('SERIES 1', 50, H - crimpH - 28);
    ctx.fillText('SERIES 1', 50, H - crimpH - 28);
    ctx.textAlign = 'right';
    ctx.strokeText('5 CARDS', W - 50, H - crimpH - 28);
    ctx.fillText('5 CARDS', W - 50, H - crimpH - 28);
    ctx.restore();
  } else {
    // Back of the pack: sleek gold center seal seam + rising chart arrow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(W / 2 - 22, crimpH, 44, H - crimpH * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(W / 2 - 3, crimpH, 6, H - crimpH * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Draws the sleek double-line neon basketball card front layout over a loaded player image!
 */
export function drawCardFrontToCanvas(
  canvas: HTMLCanvasElement,
  card: CardData,
  img: HTMLImageElement | null
) {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, CARD_W, CARD_H);

  // Base dark obsidian card fill
  ctx.fillStyle = '#070B16';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 1. Full-bleed inner card artwork clipped cleanly to rounded border
  const inset = 14;
  ctx.save();
  roundRect(ctx, inset, inset, CARD_W - inset * 2, CARD_H - inset * 2, 34);
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    // Aspect-fill crop focused nicely on upper-center action
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const targetW = CARD_W - inset * 2;
    const targetH = CARD_H - inset * 2;
    const scale = Math.max(targetW / iw, targetH / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = inset + (targetW - drawW) / 2;
    const dy = inset + (targetH - drawH) * 0.28;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Instant stylish placeholder gradient while image loads
    const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    g.addColorStop(0, card.panelTop);
    g.addColorStop(1, '#070B16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }

  // Subtle top vignette for crisp neon crest border
  const topVig = ctx.createLinearGradient(0, 0, 0, 120);
  topVig.addColorStop(0, 'rgba(4, 7, 18, 0.72)');
  topVig.addColorStop(1, 'rgba(4, 7, 18, 0)');
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, CARD_W, 120);

  // Bottom dark fade for ultra-crisp frosted glass card panel
  const botVig = ctx.createLinearGradient(0, CARD_H * 0.52, 0, CARD_H);
  botVig.addColorStop(0, 'rgba(5, 8, 18, 0)');
  botVig.addColorStop(0.55, 'rgba(5, 8, 18, 0.58)');
  botVig.addColorStop(1, 'rgba(5, 8, 18, 0.92)');
  ctx.fillStyle = botVig;
  ctx.fillRect(0, CARD_H * 0.52, CARD_W, CARD_H * 0.48);

  // 2. Frosted Glass Player Info Panel at bottom (mirrors reference card layout!)
  const pX = 28;
  const pY = 636;
  const pW = CARD_W - pX * 2;
  const pH = 152;
  const pR = 26;

  ctx.save();
  roundRect(ctx, pX, pY, pW, pH, pR);
  const pGrad = ctx.createLinearGradient(pX, pY, pX + pW, pY + pH);
  pGrad.addColorStop(0, card.panelTop);
  pGrad.addColorStop(1, card.panelBottom);
  ctx.fillStyle = pGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Player Name + Jersey/Team/Pos inside main panel
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = '800 50px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.fillText(card.lastName, pX + 26, pY + 34);

  ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.shadowColor = 'transparent';
  ctx.fillText(`${card.firstName}  ·  ${card.jersey}  ·  ${card.team} ${card.position}`, pX + 26, pY + 90);

  // OVR Badge on right of panel
  const ovrX = pX + pW - 92;
  const ovrY = pY + 34;
  roundRect(ctx, ovrX, ovrY, 68, 82, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fill();
  ctx.strokeStyle = card.borderPrimary;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '800 40px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(String(card.ovr), ovrX + 34, ovrY + 12);
  ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = card.borderPrimary;
  ctx.fillText('OVR', ovrX + 34, ovrY + 56);
  ctx.restore();

  // Rarity Pill straddling top center of panel (exact reference card detail!)
  ctx.save();
  ctx.font = '800 19px "Plus Jakarta Sans", system-ui, sans-serif';
  const rTextW = ctx.measureText(card.rarity).width;
  const pillW = Math.max(122, rTextW + 44);
  const pillH = 38;
  const pillX = CARD_W / 2 - pillW / 2;
  const pillY = pY - pillH / 2;
  ctx.shadowColor = card.borderPrimary;
  ctx.shadowBlur = 18;
  roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = card.pillBg;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = card.pillText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.rarity, CARD_W / 2, pillY + pillH / 2 + 1);
  ctx.restore();

  // 3. Bottom Stat Glass Strip (mirrors "Potential payout   $310" footer!)
  const sY = 800;
  const sH = 66;
  ctx.save();
  roundRect(ctx, pX, sY, pW, sH, 20);
  const sGrad = ctx.createLinearGradient(pX, sY, pX + pW, sY);
  sGrad.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
  sGrad.addColorStop(1, 'rgba(30, 41, 59, 0.92)');
  ctx.fillStyle = sGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.statLabel, pX + 24, sY + sH / 2 + 1);

  ctx.font = '800 28px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = card.borderPrimary;
  ctx.textAlign = 'right';
  ctx.fillText(card.statValue, pX + pW - 24, sY + sH / 2 + 1);
  ctx.restore();

  ctx.restore(); // end inner clip

  // 4. Crisp Double-Line Glowing Neon Frame (exact signature from reference video!)
  const borderGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  borderGrad.addColorStop(0, card.borderPrimary);
  borderGrad.addColorStop(0.5, '#FFFFFF');
  borderGrad.addColorStop(1, card.borderSecondary);

  ctx.save();
  ctx.shadowColor = card.borderPrimary;
  ctx.shadowBlur = 14;
  roundRect(ctx, 10, 10, CARD_W - 20, CARD_H - 20, 36);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.shadowBlur = 0;
  roundRect(ctx, 22, 22, CARD_W - 44, CARD_H - 44, 28);
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Top-center crest emblem notch
  ctx.save();
  const nx = CARD_W / 2;
  const ny = 24;
  roundRect(ctx, nx - 36, ny - 16, 72, 34, 10);
  ctx.fillStyle = '#0B1020';
  ctx.fill();
  ctx.strokeStyle = card.borderPrimary;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawMiniSparkle(ctx, nx, ny + 1, 10, card.borderPrimary);
  ctx.restore();
}

/**
 * Creates a live CanvasTexture for a basketball card front and asynchronously
 * paints the photorealistic player image once loaded!
 */
export function createCardFrontTexture(card: CardData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  drawCardFrontToCanvas(canvas, card, null);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.onload = () => {
    drawCardFrontToCanvas(canvas, card, img);
    tex.needsUpdate = true;
  };
  img.src = card.imageUrl;

  return tex;
}

/**
 * Sleek concentric neon chevron Card Back matching reference video frame 13.1s!
 */
export function createCardBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  g.addColorStop(0, '#0E1C52');
  g.addColorStop(0.5, '#070E2E');
  g.addColorStop(1, '#1E144F');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle vertical luminous center beam
  const beam = ctx.createRadialGradient(CARD_W / 2, CARD_H / 2, 20, CARD_W / 2, CARD_H / 2, 420);
  beam.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  beam.addColorStop(0.55, 'rgba(99, 102, 241, 0.14)');
  beam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Concentric glowing rounded diamond/cushion rings (echoing card_back.png!)
  const cx = CARD_W / 2;
  const cy = CARD_H / 2;
  for (let i = 1; i <= 7; i++) {
    const rw = 84 + i * 74;
    const rh = 104 + i * 96;
    ctx.save();
    roundRect(ctx, cx - rw / 2, cy - rh / 2, rw, rh, 28 + i * 10);
    ctx.strokeStyle = i <= 3 ? `rgba(103, 232, 249, ${0.58 - i * 0.08})` : `rgba(129, 140, 248, ${0.42 - i * 0.045})`;
    ctx.lineWidth = i <= 2 ? 3.5 : 2.2;
    ctx.stroke();
    ctx.restore();
  }

  // Center glowing cyan-white hoop crest badge
  ctx.save();
  ctx.shadowColor = '#38BDF8';
  ctx.shadowBlur = 32;
  roundRect(ctx, cx - 72, cy - 72, 144, 144, 34);
  const bg = ctx.createLinearGradient(cx - 72, cy - 72, cx + 72, cy + 72);
  bg.addColorStop(0, '#7DD3FC');
  bg.addColorStop(1, '#3B82F6');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  // Crisp basketball seam icon inside center crest
  ctx.save();
  ctx.strokeStyle = '#061530';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy);
  ctx.lineTo(cx + 40, cy);
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx, cy + 40);
  ctx.stroke();
  ctx.restore();

  // Clean outer neon border
  ctx.save();
  roundRect(ctx, 14, 14, CARD_W - 28, CARD_H - 28, 34);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a soft luminous ambient shadow/glow texture suited for dark obsidian arena.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(245, 180, 65, 0.22)');
  grad.addColorStop(0.45, 'rgba(56, 189, 248, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}
