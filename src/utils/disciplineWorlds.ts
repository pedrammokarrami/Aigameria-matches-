import type { CSSProperties } from 'react';
import type { GameDiscipline } from '../types/competitions';

/**
 * Per-discipline art direction.
 *
 * Each game owns a full visual world: palette, geometry, HUD language,
 * layout rhythm and signature atmosphere. Every surface in the arena reads
 * from this registry so selecting a game genuinely re-skins the experience
 * instead of recolouring a generic panel.
 */
export type WorldHud = 'broadcast' | 'tactical' | 'ops' | 'arcane' | 'versus' | 'hub';
export type WorldId = GameDiscipline | 'hub';

export interface DisciplineWorld {
  id: WorldId;
  hud: WorldHud;
  /** Shouty in-world word: MATCHDAY, TACTICAL, DEPLOYMENT… */
  codename: string;
  nativeLabel: string;
  progressLabel: string;
  /** Corner cut in px used by chamfered surfaces in this world. */
  chamfer: number;
  /** Tailwind grid classes for the match list. */
  gridClass: string;
  accent: string;
  accent2: string;
  hot: string;
  /** Page + panel tint pulled toward the world. */
  pageTint: string;
  panelFrom: string;
  panelTo: string;
  keywords: [string, string, string];
  /** Font treatment for numbers/scores. */
  numeral: 'slab' | 'stencil' | 'mono' | 'serif' | 'impact';
}

export const WORLDS: Record<GameDiscipline, DisciplineWorld> = {
  fc27: {
    id: 'fc27',
    hud: 'broadcast',
    codename: 'MATCHDAY',
    nativeLabel: 'Kickoff Lobby',
    progressLabel: 'MD 01',
    chamfer: 18,
    gridClass: 'grid-cols-1',
    accent: '#34d399',
    accent2: '#38bdf8',
    hot: '#fbbf24',
    pageTint: '#03130e',
    panelFrom: '#0a1c16',
    panelTo: '#040b09',
    keywords: ['Floodlights', 'Derby tension', 'Pro Clubs'],
    numeral: 'slab',
  },
  cs2: {
    id: 'cs2',
    hud: 'tactical',
    codename: 'TACTICAL',
    nativeLabel: 'Competitive Briefing',
    progressLabel: 'ROUND 15',
    chamfer: 4,
    gridClass: 'grid-cols-1',
    accent: '#f59e0b',
    accent2: '#22d3ee',
    hot: '#f87171',
    pageTint: '#0a0c10',
    panelFrom: '#141414',
    panelTo: '#07090c',
    keywords: ['Radar sweep', 'Economy', 'MR12'],
    numeral: 'stencil',
  },
  cod: {
    id: 'cod',
    hud: 'ops',
    codename: 'DEPLOYMENT',
    nativeLabel: 'Operations Lobby',
    progressLabel: 'OPS LIVE',
    chamfer: 8,
    gridClass: 'grid-cols-1 md:grid-cols-2',
    accent: '#22d3ee',
    accent2: '#fb923c',
    hot: '#ef4444',
    pageTint: '#050d14',
    panelFrom: '#0b1a24',
    panelTo: '#04080d',
    keywords: ['Loadout', 'Telemetry', 'Kill-race'],
    numeral: 'impact',
  },
  moba: {
    id: 'moba',
    hud: 'arcane',
    codename: 'DRAFT ROOM',
    nativeLabel: 'Arena Sanctum',
    progressLabel: 'CM DRAFT',
    chamfer: 22,
    gridClass: 'grid-cols-1',
    accent: '#fbbf24',
    accent2: '#10b981',
    hot: '#a78bfa',
    pageTint: '#120c04',
    panelFrom: '#1c1408',
    panelTo: '#08060a',
    keywords: ['Bans', 'Lane priority', 'Ether'],
    numeral: 'serif',
  },
  fighting: {
    id: 'fighting',
    hud: 'versus',
    codename: 'VERSUS',
    nativeLabel: 'Main Stage',
    progressLabel: 'SET 03',
    chamfer: 0,
    gridClass: 'grid-cols-1',
    accent: '#fb7185',
    accent2: '#f59e0b',
    hot: '#fef08a',
    pageTint: '#150409',
    panelFrom: '#1d0710',
    panelTo: '#08040a',
    keywords: ['Streaks', 'Stage', 'Main event'],
    numeral: 'impact',
  },
};

export const HUB_WORLD: DisciplineWorld = {
  id: 'hub',
  hud: 'hub',
  codename: 'ARENA HUB',
  nativeLabel: 'Global Competition',
  progressLabel: 'WORLD STAGE',
  chamfer: 16,
  gridClass: 'grid-cols-1 md:grid-cols-2',
  accent: '#58d8ff',
  accent2: '#fbbf24',
  hot: '#fb7185',
  pageTint: '#03060c',
  panelFrom: '#0d1622',
  panelTo: '#04080e',
  keywords: ['Majors', 'Live odds', 'Squads'],
  numeral: 'mono',
};

export function worldFor(id: WorldId | 'all' | null | undefined): DisciplineWorld {
  if (!id || id === 'hub' || id === 'all') return HUB_WORLD;
  return WORLDS[id] ?? HUB_WORLD;
}

/** CSS custom properties consumed by the world surfaces. */
export function worldVars(world: DisciplineWorld): CSSProperties {
  return {
    '--accent': world.accent,
    '--accent-2': world.accent2,
    '--accent-soft': `${world.accent}26`,
    '--accent-line': `${world.accent}70`,
    '--accent-glow': `${world.accent}90`,
    '--world-chamfer': `${world.chamfer}px`,
    '--world-panel-from': world.panelFrom,
    '--world-panel-to': world.panelTo,
    '--world-hot': world.hot,
    '--world-tint': world.pageTint,
  } as CSSProperties;
}

export const WORLD_ORDER: GameDiscipline[] = ['fc27', 'cs2', 'cod', 'moba', 'fighting'];
