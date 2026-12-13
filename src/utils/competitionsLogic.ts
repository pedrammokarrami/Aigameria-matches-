import type {
  CompetitionMatch,
  CompetitionMode,
  CreateChallengePayload,
  DisciplineThemeConfig,
  GameDiscipline,
  MajorTournament,
  MatchSortKey,
  MatchStatusFilter,
  PredictionSlip,
  TournamentStatus,
} from '../types/competitions';

export const DISCIPLINE_ORDER: GameDiscipline[] = [
  'fc27',
  'cs2',
  'cod',
  'moba',
  'fighting',
];

export const DISCIPLINE_THEMES: Record<GameDiscipline, DisciplineThemeConfig> = {
  fc27: {
    id: 'fc27',
    shortTag: 'FC',
    label: 'EA Sports FC',
    subtitle: 'Club Pitch & Pro Clubs',
    defaultGameTitle: 'EA Sports FC 27',
    accentHex: '#34d399',
    secondaryHex: '#38bdf8',
    backdropIndex: 2,
    cardVariant: 'fc-scorebug',
    defaultFormatSolo: '1v1 · Ultimate Pitch',
    defaultFormatSquad: 'Pro Clubs 11v11',
  },
  cs2: {
    id: 'cs2',
    shortTag: 'CS2',
    label: 'Counter-Strike 2',
    subtitle: 'Major Tactical HUD',
    defaultGameTitle: 'Counter-Strike 2',
    accentHex: '#f59e0b',
    secondaryHex: '#22d3ee',
    backdropIndex: 1,
    cardVariant: 'cs2-major-hud',
    defaultFormatSolo: '1v1 Aim · MR16',
    defaultFormatSquad: '5v5 Premier · Bo3',
  },
  cod: {
    id: 'cod',
    shortTag: 'COD',
    label: 'Call of Duty',
    subtitle: 'Warzone & CDL Lobby',
    defaultGameTitle: 'Call of Duty: Warzone',
    accentHex: '#22d3ee',
    secondaryHex: '#fb923c',
    backdropIndex: 1,
    cardVariant: 'cod-lobby',
    defaultFormatSolo: '1v1 · Search & Destroy',
    defaultFormatSquad: 'Quads 4/4 · Kill-Race',
  },
  moba: {
    id: 'moba',
    shortTag: 'MOBA',
    label: 'Dota 2 / LoL',
    subtitle: 'Draft & Lane Control',
    defaultGameTitle: 'Dota 2 · LoL Rift',
    accentHex: '#fbbf24',
    secondaryHex: '#10b981',
    backdropIndex: 3,
    cardVariant: 'moba-draft',
    defaultFormatSolo: '1v1 Mid · First Blood',
    defaultFormatSquad: '5v5 Captain’s Mode',
  },
  fighting: {
    id: 'fighting',
    shortTag: 'VS',
    label: 'Tekken / UFC',
    subtitle: 'Octagon & Iron Fist',
    defaultGameTitle: 'Tekken 8 / UFC 5',
    accentHex: '#fb7185',
    secondaryHex: '#f59e0b',
    backdropIndex: 4,
    cardVariant: 'fighting-versus',
    defaultFormatSolo: 'FT3 · Ranked Set',
    defaultFormatSquad: '5v5 Dojo Crew Battle',
  },
};

export const STAKE_CHIP_VALUES = [100, 500, 1000, 2500] as const;

export interface FanSplitResult {
  sideAPct: number;
  sideBPct: number;
  totalFans: number;
}

export function computeFanSplit(sideAFans: number, sideBFans: number): FanSplitResult {
  const safeA = Math.max(0, Number.isFinite(sideAFans) ? sideAFans : 0);
  const safeB = Math.max(0, Number.isFinite(sideBFans) ? sideBFans : 0);
  const totalFans = safeA + safeB;
  if (totalFans === 0) {
    return { sideAPct: 50, sideBPct: 50, totalFans: 0 };
  }
  const sideAPct = Math.round((safeA / totalFans) * 100);
  return {
    sideAPct,
    sideBPct: 100 - sideAPct,
    totalFans,
  };
}

export function filterMatchesByDisciplineAndMode(
  matches: CompetitionMatch[],
  discipline: GameDiscipline | 'all',
  mode: CompetitionMode
): CompetitionMatch[] {
  return matches.filter((m) => {
    const disciplineOk = discipline === 'all' || m.discipline === discipline;
    const modeOk = m.mode === mode;
    return disciplineOk && modeOk;
  });
}

export function wrapCarouselIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function rankHeroMajors(tournaments: MajorTournament[]): MajorTournament[] {
  return [...tournaments].sort((a, b) => {
    const scoreA = a.fanCount + a.poolVolume * 0.1;
    const scoreB = b.fanCount + b.poolVolume * 0.1;
    return scoreB - scoreA;
  });
}

export interface ChallengeValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateQuickChallenge(
  payload: CreateChallengePayload
): ChallengeValidationResult {
  if (!payload.title || payload.title.trim().length < 3) {
    return { valid: false, error: 'Enter a match title of at least 3 characters.' };
  }
  if (
    !Number.isFinite(payload.initialPoolStake) ||
    payload.initialPoolStake < 100 ||
    payload.initialPoolStake > 1000000
  ) {
    return {
      valid: false,
      error: 'Initial prediction pool must be between 100 and 1,000,000 PTS.',
    };
  }
  return { valid: true, error: null };
}

export function computePredictionReturn(stake: number, odds: number): number {
  const safeStake = Math.max(0, Number.isFinite(stake) ? stake : 0);
  const safeOdds = Math.max(1, Number.isFinite(odds) ? odds : 1);
  return Math.round(safeStake * safeOdds);
}

export function summarizeUserActivity(
  matches: CompetitionMatch[],
  slips: PredictionSlip[]
): {
  joinedMatches: CompetitionMatch[];
  ralliedCount: number;
  totalStaked: number;
  totalPotentialReturn: number;
} {
  const joinedMatches = matches.filter((m) => m.userJoined);
  const ralliedCount = matches.filter((m) => m.fanSupport.userSupportedSide != null).length;
  const totalStaked = slips.reduce((sum, s) => sum + s.stake, 0);
  const totalPotentialReturn = slips.reduce((sum, s) => sum + s.potentialReturn, 0);
  return {
    joinedMatches,
    ralliedCount,
    totalStaked,
    totalPotentialReturn,
  };
}

export function formatCountdown(isoTarget: string, nowMs: number = Date.now()): string {
  const targetMs = Date.parse(isoTarget);
  if (Number.isNaN(targetMs)) return 'TBD';
  const diff = targetMs - nowMs;
  if (diff <= 0) return 'LIVE';
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) {
    return `${String(days).padStart(2, '0')}d ${String(hours).padStart(2, '0')}h`;
  }
  return `${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
}


/* ---------------------------------------------------------------------------
 * Match Center: status groupings, sorting, search and clock formatting.
 * ------------------------------------------------------------------------- */

export const STATUS_RANK: Record<TournamentStatus, number> = {
  LIVE: 0,
  FINALS: 1,
  UPCOMING: 2,
  COMPLETED: 3,
};

export function matchesForStatusFilter(
  matches: CompetitionMatch[],
  filter: MatchStatusFilter
): CompetitionMatch[] {
  if (filter === 'all') return matches;
  if (filter === 'live') {
    return matches.filter((m) => m.status === 'LIVE' || m.status === 'FINALS');
  }
  if (filter === 'upcoming') {
    return matches.filter((m) => m.status === 'UPCOMING');
  }
  return matches.filter((m) => m.status === 'COMPLETED');
}

export function countMatchesByStatus(matches: CompetitionMatch[]): Record<MatchStatusFilter, number> {
  return {
    all: matches.length,
    live: matches.filter((m) => m.status === 'LIVE' || m.status === 'FINALS').length,
    upcoming: matches.filter((m) => m.status === 'UPCOMING').length,
    completed: matches.filter((m) => m.status === 'COMPLETED').length,
  };
}

export function searchMatches(matches: CompetitionMatch[], query: string): CompetitionMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) return matches;
  return matches.filter((m) => {
    const haystack = [
      m.title,
      m.gameTitle,
      m.formatLabel,
      m.roundLabel ?? '',
      m.sideA.name,
      m.sideA.tag,
      m.sideB.name,
      m.sideB.tag,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function sortMatches(matches: CompetitionMatch[], key: MatchSortKey): CompetitionMatch[] {
  const list = [...matches];
  list.sort((a, b) => {
    const statusDelta = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (statusDelta !== 0 && key !== 'soonest') return statusDelta;

    switch (key) {
      case 'volume':
        return b.predictionOdds.totalPoolVolume - a.predictionOdds.totalPoolVolume;
      case 'fanbase':
        return (
          b.fanSupport.sideAFans + b.fanSupport.sideBFans -
          (a.fanSupport.sideAFans + a.fanSupport.sideBFans)
        );
      case 'prize':
        return (
          b.predictionOdds.sideAOdds + b.predictionOdds.sideBOdds -
          (a.predictionOdds.sideAOdds + a.predictionOdds.sideBOdds)
        );
      case 'soonest':
        return Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt);
      case 'status':
      default:
        return statusDelta;
    }
  });
  return list;
}

export function findFeaturedMatch(matches: CompetitionMatch[]): CompetitionMatch | null {
  const live = matches.filter((m) => m.status === 'LIVE');
  const pool = live.length > 0 ? live : matches.filter((m) => m.status === 'FINALS');
  if (pool.length === 0) return matches[0] ?? null;
  return pool.reduce((best, current) => {
    const bestHeat = best.fanSupport.sideAFans + best.fanSupport.sideBFans;
    const currentHeat = current.fanSupport.sideAFans + current.fanSupport.sideBFans;
    return currentHeat > bestHeat ? current : best;
  }, pool[0]);
}

export function formatMatchClock(
  match: CompetitionMatch,
  nowMs: number = Date.now()
): string {
  if (match.status === 'COMPLETED') return 'FT';
  if (match.status === 'LIVE' || match.status === 'FINALS') {
    const phase = match.fcMeta?.matchPhase;
    if (phase && !phase.toLowerCase().startsWith('kickoff')) return phase;
    return 'LIVE';
  }
  return formatCountdown(match.scheduledAt, nowMs);
}

export function totalFanbase(match: CompetitionMatch): number {
  return match.fanSupport.sideAFans + match.fanSupport.sideBFans;
}


/**
 * Resolves the numeric scoreboard for any discipline, including in-progress
 * football matches whose score lives in the broadcast phase string.
 */
export function resolveMatchScore(match: CompetitionMatch): { a: string; b: string } | null {
  if (match.result) {
    return { a: String(match.result.scoreA), b: String(match.result.scoreB) };
  }
  if (match.cs2Meta) {
    return { a: String(match.cs2Meta.scoreA), b: String(match.cs2Meta.scoreB) };
  }
  const phase = match.fcMeta?.matchPhase;
  if (phase && phase.includes('\u00b7')) {
    const tail = phase.split('\u00b7').pop()?.trim() ?? '';
    const parts = tail.split('-').map((part) => part.trim());
    if (parts.length === 2 && parts.every((part) => /^\d{1,2}$/.test(part))) {
      return { a: parts[0], b: parts[1] };
    }
  }
  return null;
}

/**
 * The real state of one world, read from the matches the API returned: how
 * many are on now, otherwise how many lobbies are waiting. A quiet world
 * says so instead of naming a matchday nobody is playing.
 */
export function worldProgressLabel(
  matches: CompetitionMatch[],
  id: GameDiscipline | 'hub'
): string {
  const inWorld = id === 'hub' ? matches : matches.filter((m) => m.discipline === id);
  const live = inWorld.filter((m) => m.status === 'LIVE' || m.status === 'FINALS').length;
  if (live > 0) return live + ' LIVE';
  const open = inWorld.filter((m) => m.status === 'UPCOMING').length;
  if (open > 0) return open + ' OPEN';
  return 'NO LOBBY';
}
