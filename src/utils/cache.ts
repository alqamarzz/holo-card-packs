import * as THREE from 'three';
import { CARDS_DATA, CardData, PACK_VARIANTS, PackVariant, PackVariantId } from '../data/cards';
import {
  createPackBodyGeometry,
  createPackSplitGeometries,
  createPuffyFivePointStarGeometry,
  createPuffyFourPointStarGeometry,
  createRoundedCardGeometry,
  createRoundedPlaneGeometry,
} from './geometry';
import {
  createCardBackTexture,
  createCardFrontTexture,
  createPackTexture,
  createSoftShadowTexture,
} from './textures';

/**
 * Shared singleton GPU resource cache.
 * Eliminates duplicate ExtrudeGeometries, CanvasTexture rebuilds, and frame hitches
 * when opening packs or shuffling cards.
 */

let _packBodyGeo: THREE.BufferGeometry | null = null;
let _packSplitGeos: {
  bottomGeo: THREE.BufferGeometry;
  topGeo: THREE.BufferGeometry;
  slitGeo: THREE.BufferGeometry;
} | null = null;
let _starMascotGeo: THREE.BufferGeometry | null = null;
let _novaStarGeo: THREE.BufferGeometry | null = null;
let _cardBodyGeo: THREE.BufferGeometry | null = null;
let _cardFaceGeo: THREE.BufferGeometry | null = null;
let _shadowTex: THREE.CanvasTexture | null = null;
let _cardBackTex: THREE.CanvasTexture | null = null;
let _sparkleGeo: THREE.BufferGeometry | null = null;

const _packTexCache = new Map<PackVariantId, THREE.CanvasTexture>();
const _cardFrontTexCache = new Map<string, THREE.CanvasTexture>();

export function getPackBodyGeometry(): THREE.BufferGeometry {
  if (!_packBodyGeo) {
    _packBodyGeo = createPackBodyGeometry(1.94, 2.68, 0.22, 19, 0.045, 0.26, 36, 48);
  }
  return _packBodyGeo;
}

export function getPackSplitGeometries() {
  if (!_packSplitGeos) {
    _packSplitGeos = createPackSplitGeometries(1.94, 2.68, 0.22, 19, 0.045, 0.26, 48, 40, 8);
  }
  return _packSplitGeos;
}

export function getStarMascotGeometry(): THREE.BufferGeometry {
  if (!_starMascotGeo) {
    _starMascotGeo = createPuffyFourPointStarGeometry(0.64, 0.31, 0.24);
  }
  return _starMascotGeo;
}

export function getNovaStarGeometry(): THREE.BufferGeometry {
  if (!_novaStarGeo) {
    _novaStarGeo = createPuffyFivePointStarGeometry(0.45, 0.22, 0.2);
  }
  return _novaStarGeo;
}

export function getCardBodyGeometry(): THREE.BufferGeometry {
  if (!_cardBodyGeo) {
    _cardBodyGeo = createRoundedCardGeometry(1.62, 2.26, 0.11, 0.03);
  }
  return _cardBodyGeo;
}

export function getCardFaceGeometry(): THREE.BufferGeometry {
  if (!_cardFaceGeo) {
    _cardFaceGeo = createRoundedPlaneGeometry(1.61, 2.25, 0.105);
  }
  return _cardFaceGeo;
}

export function getShadowTexture(): THREE.CanvasTexture {
  if (!_shadowTex) {
    _shadowTex = createSoftShadowTexture();
  }
  return _shadowTex;
}

export function getCardBackTextureCached(): THREE.CanvasTexture {
  if (!_cardBackTex) {
    _cardBackTex = createCardBackTexture();
  }
  return _cardBackTex;
}

export function getPackTextureCached(variant: PackVariant): THREE.CanvasTexture {
  let tex = _packTexCache.get(variant.id);
  if (!tex) {
    tex = createPackTexture(variant, false);
    _packTexCache.set(variant.id, tex);
  }
  return tex;
}

export function getCardFrontTextureCached(card: CardData): THREE.CanvasTexture {
  let tex = _cardFrontTexCache.get(card.id);
  if (!tex) {
    tex = createCardFrontTexture(card);
    _cardFrontTexCache.set(card.id, tex);
  }
  return tex;
}

export function getSparkleGeometry(): THREE.BufferGeometry {
  if (!_sparkleGeo) {
    const s = new THREE.Shape();
    const r = 0.14;
    s.moveTo(0, -r);
    s.quadraticCurveTo(0, 0, r, 0);
    s.quadraticCurveTo(0, 0, 0, r);
    s.quadraticCurveTo(0, 0, -r, 0);
    s.quadraticCurveTo(0, 0, 0, -r);
    _sparkleGeo = new THREE.ShapeGeometry(s, 6);
  }
  return _sparkleGeo;
}

/**
 * Gently pre-generates all pack & card textures during browser idle time
 * so subsequent pack swaps and card reveals have zero main-thread stutter.
 */
export function prewarmTextures(): void {
  const run = () => {
    PACK_VARIANTS.forEach((v) => getPackTextureCached(v));
    getCardBackTextureCached();
    getShadowTexture();
    CARDS_DATA.forEach((c) => getCardFrontTextureCached(c));
  };
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run);
  } else {
    setTimeout(run, 120);
  }
}
