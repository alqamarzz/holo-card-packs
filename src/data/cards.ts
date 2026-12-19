export type PackVariantId = 'blue' | 'pink' | 'purple';

export interface PackVariant {
  id: PackVariantId;
  name: string;
  baseColor: string;
  darkColor: string;
  highlightColor: string;
  accentColor: string;
  crimpTint: string;
  foilSheen: string;
}

export const PACK_VARIANTS: PackVariant[] = [
  {
    id: 'blue',
    name: 'Electric Blue',
    baseColor: '#2340EE',
    darkColor: '#1328B8',
    highlightColor: '#4A6CFF',
    accentColor: '#7EA2FF',
    crimpTint: '#1C35D4',
    foilSheen: '#8FB2FF',
  },
  {
    id: 'pink',
    name: 'Bubblegum Pink',
    baseColor: '#E54495',
    darkColor: '#BD2471',
    highlightColor: '#FF78BC',
    accentColor: '#FFC0DF',
    crimpTint: '#D23484',
    foilSheen: '#FFAED9',
  },
  {
    id: 'purple',
    name: 'Holo Violet',
    baseColor: '#7438E8',
    darkColor: '#4F1DB3',
    highlightColor: '#A174FF',
    accentColor: '#D6BFFF',
    crimpTint: '#6228D4',
    foilSheen: '#C7ABFF',
  },
];

export type CardId = 'cubit' | 'nova' | 'ringo' | 'blip' | 'facet';

export interface CardData {
  id: CardId;
  name: string;
  number: string;
  badge: string;
  rarity: 'Common' | 'Rare' | 'Ultra';
  rarityDots: 1 | 2 | 3;
  theme: 'light' | 'dark';
  frameTop: string;
  frameBottom: string;
  edgeColor: string;
  badgeBg: string;
  badgeText: string;
  holoTint: string;
  accentGlow: string;
  shadowColor: string;
}

export const CARDS_DATA: CardData[] = [
  {
    id: 'cubit',
    name: 'Cubit',
    number: 'No. 001/005',
    badge: 'BLOCK',
    rarity: 'Common',
    rarityDots: 1,
    theme: 'light',
    frameTop: '#D9F8C7',
    frameBottom: '#BEEFA5',
    edgeColor: '#98D47C',
    badgeBg: 'rgba(13, 88, 60, 0.14)',
    badgeText: '#0F5C41',
    holoTint: '#7EFF9C',
    accentGlow: '#B7FF52',
    shadowColor: '#2B6D36',
  },
  {
    id: 'nova',
    name: 'Nova',
    number: 'No. 002/005',
    badge: 'STAR',
    rarity: 'Rare',
    rarityDots: 2,
    theme: 'light',
    frameTop: '#FFE969',
    frameBottom: '#FFC832',
    edgeColor: '#E5AA1C',
    badgeBg: 'rgba(166, 65, 22, 0.14)',
    badgeText: '#8A380C',
    holoTint: '#FFE36B',
    accentGlow: '#FF63B4',
    shadowColor: '#94620D',
  },
  {
    id: 'ringo',
    name: 'Ringo',
    number: 'No. 003/005',
    badge: 'RING',
    rarity: 'Rare',
    rarityDots: 2,
    theme: 'dark',
    frameTop: '#242573',
    frameBottom: '#161144',
    edgeColor: '#3B3CB0',
    badgeBg: 'rgba(145, 232, 255, 0.16)',
    badgeText: '#A8F0FF',
    holoTint: '#6CE3FF',
    accentGlow: '#4A82FF',
    shadowColor: '#13103C',
  },
  {
    id: 'blip',
    name: 'Blip',
    number: 'No. 004/005',
    badge: 'BUBBLE',
    rarity: 'Common',
    rarityDots: 1,
    theme: 'light',
    frameTop: '#FFE0D4',
    frameBottom: '#FAC7BA',
    edgeColor: '#E4A396',
    badgeBg: 'rgba(176, 52, 48, 0.12)',
    badgeText: '#9B2F2B',
    holoTint: '#FFA49E',
    accentGlow: '#FF6B61',
    shadowColor: '#8E4139',
  },
  {
    id: 'facet',
    name: 'Facet',
    number: 'No. 005/005',
    badge: 'PRISM',
    rarity: 'Ultra',
    rarityDots: 3,
    theme: 'dark',
    frameTop: '#311E72',
    frameBottom: '#18133E',
    edgeColor: '#6942D1',
    badgeBg: 'rgba(220, 175, 255, 0.18)',
    badgeText: '#E8CCFF',
    holoTint: '#D28BFF',
    accentGlow: '#9A5CFF',
    shadowColor: '#190F45',
  },
];

export type ExperiencePhase =
  | 'idle'
  | 'opening'
  | 'revealed'
  | 'resetting';

export function shuffleCards(cards: CardData[]): CardData[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
