export type PackVariantId = 'gold' | 'obsidian' | 'cobalt';

export interface PackVariant {
  id: PackVariantId;
  name: string;
  baseColor: string;
  darkColor: string;
  highlightColor: string;
  accentColor: string;
  crimpTint: string;
  foilSheen: string;
  badgeColor: string;
  badgeTextColor: string;
  rayColorA: string;
  rayColorB: string;
  titleTop: string;
  titleBottom: string;
  subLabel: string;
}

export const PACK_VARIANTS: PackVariant[] = [
  {
    id: 'gold',
    name: 'Championship Gold',
    baseColor: '#F59E0B',
    darkColor: '#A14606',
    highlightColor: '#FEF08A',
    accentColor: '#FDE047',
    crimpTint: '#D97706',
    foilSheen: '#FFF7C2',
    badgeColor: '#FFFFFF',
    badgeTextColor: '#E57A00',
    rayColorA: '#FFF3A1',
    rayColorB: '#EA7A08',
    titleTop: 'HOOPS',
    titleBottom: 'PACKS',
    subLabel: 'PRO BASKETBALL DECK',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Chrome',
    baseColor: '#1E293B',
    darkColor: '#070B14',
    highlightColor: '#64748B',
    accentColor: '#FACC15',
    crimpTint: '#111827',
    foilSheen: '#FDE68A',
    badgeColor: '#F8FAFC',
    badgeTextColor: '#0F172A',
    rayColorA: '#FACC15',
    rayColorB: '#0F172A',
    titleTop: 'HOOPS',
    titleBottom: 'PACKS',
    subLabel: 'BLACK CHROME EDITION',
  },
  {
    id: 'cobalt',
    name: 'All-Star Electric',
    baseColor: '#1D4ED8',
    darkColor: '#0B1640',
    highlightColor: '#38BDF8',
    accentColor: '#93C5FD',
    crimpTint: '#1E3A8A',
    foilSheen: '#BAE6FD',
    badgeColor: '#FFFFFF',
    badgeTextColor: '#1D4ED8',
    rayColorA: '#7DD3FC',
    rayColorB: '#1E3A8A',
    titleTop: 'HOOPS',
    titleBottom: 'PACKS',
    subLabel: 'ALL-STAR SERIES',
  },
];

export type CardId = 'lebron' | 'wemby' | 'luka' | 'wemby-hang' | 'mvp-gold';

export interface CardData {
  id: CardId;
  name: string;
  firstName: string;
  lastName: string;
  jersey: string;
  team: string;
  position: string;
  number: string;
  rarity: 'MYTHIC' | 'LEGEND' | 'EPIC' | 'CHROME' | '1/1 GOLD';
  ovr: number;
  callout: string;
  statLabel: string;
  statValue: string;
  imageUrl: string;
  borderPrimary: string;
  borderSecondary: string;
  panelTop: string;
  panelBottom: string;
  pillBg: string;
  pillText: string;
  edgeColor: string;
  holoTint: string;
}

export const CARDS_DATA: CardData[] = [
  {
    id: 'lebron',
    name: 'LeBron James',
    firstName: 'LEBRON',
    lastName: 'JAMES',
    jersey: '#23',
    team: 'LAL',
    position: 'SF',
    number: '001/005',
    rarity: 'LEGEND',
    ovr: 98,
    callout: 'Soaring tomahawk slam under championship lights',
    statLabel: 'PPG · APG',
    statValue: '25.7 · 8.3',
    imageUrl: '/cards/lebron.jpg',
    borderPrimary: '#FACC15',
    borderSecondary: '#A855F7',
    panelTop: 'rgba(104, 48, 18, 0.84)',
    panelBottom: 'rgba(64, 24, 128, 0.94)',
    pillBg: '#FACC15',
    pillText: '#2A1800',
    edgeColor: '#CA8A04',
    holoTint: '#FFE878',
  },
  {
    id: 'luka',
    name: 'Luka Dončić',
    firstName: 'LUKA',
    lastName: 'DONČIĆ',
    jersey: '#77',
    team: 'DAL',
    position: 'PG',
    number: '002/005',
    rarity: 'EPIC',
    ovr: 96,
    callout: 'Clutch step-back fadeaway in the final seconds',
    statLabel: 'PPG · APG',
    statValue: '33.9 · 9.8',
    imageUrl: '/cards/luka.jpg',
    borderPrimary: '#60A5FA',
    borderSecondary: '#F472B6',
    panelTop: 'rgba(25, 68, 188, 0.84)',
    panelBottom: 'rgba(122, 22, 74, 0.94)',
    pillBg: '#F472B6',
    pillText: '#2C041A',
    edgeColor: '#3B82F6',
    holoTint: '#9EC5FF',
  },
  {
    id: 'wemby',
    name: 'Victor Wembanyama',
    firstName: 'VICTOR',
    lastName: 'WEMBANYAMA',
    jersey: '#1',
    team: 'SAS',
    position: 'C',
    number: '003/005',
    rarity: 'MYTHIC',
    ovr: 97,
    callout: 'Sky-high one-handed slam into the neon rim',
    statLabel: 'BPG · PPG',
    statValue: '3.6 · 24.3',
    imageUrl: '/cards/wemby.jpg',
    borderPrimary: '#38BDF8',
    borderSecondary: '#A855F7',
    panelTop: 'rgba(14, 116, 144, 0.86)',
    panelBottom: 'rgba(30, 27, 94, 0.95)',
    pillBg: '#38BDF8',
    pillText: '#032030',
    edgeColor: '#6366F1',
    holoTint: '#72F1FF',
  },
  {
    id: 'wemby-hang',
    name: 'Victor Wembanyama',
    firstName: 'RIM HANG',
    lastName: 'PARALLEL #1',
    jersey: '#1',
    team: 'SAS',
    position: 'C',
    number: '004/005',
    rarity: 'CHROME',
    ovr: 96,
    callout: 'Emerald chrome parallel · two-handed rim hang',
    statLabel: 'FG% · DUNK',
    statValue: '68.4% · S+',
    imageUrl: '/cards/wemby_hang.jpg',
    borderPrimary: '#34D399',
    borderSecondary: '#22D3EE',
    panelTop: 'rgba(6, 78, 59, 0.86)',
    panelBottom: 'rgba(15, 58, 76, 0.95)',
    pillBg: '#34D399',
    pillText: '#032B1D',
    edgeColor: '#10B981',
    holoTint: '#6DFFCA',
  },
  {
    id: 'mvp-gold',
    name: 'Championship Ball',
    firstName: '24K GOLD',
    lastName: 'GAME BALL',
    jersey: '1/1',
    team: 'MVP',
    position: 'FINALS',
    number: '005/005',
    rarity: '1/1 GOLD',
    ovr: 99,
    callout: 'Ultra-rare 1-of-1 golden finals trophy insert',
    statLabel: 'EDITION',
    statValue: '001 / 001',
    imageUrl: '/cards/mvp_gold.jpg',
    borderPrimary: '#FDE047',
    borderSecondary: '#F59E0B',
    panelTop: 'rgba(120, 53, 15, 0.86)',
    panelBottom: 'rgba(42, 22, 6, 0.95)',
    pillBg: '#FDE047',
    pillText: '#2D1A00',
    edgeColor: '#EAB308',
    holoTint: '#FFF08A',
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
