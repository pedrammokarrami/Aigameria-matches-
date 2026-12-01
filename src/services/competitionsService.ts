import type {
  CompetitionMatch,
  CompetitionStreamEvent,
  CreateChallengePayload,
  GameDiscipline,
  MajorTournament,
} from '../types/competitions';
import { DISCIPLINE_THEMES } from '../utils/competitionsLogic';

function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, '');
}

const DEFAULT_MAJORS: MajorTournament[] = [
  {
    id: 'maj-fc27-london',
    name: 'FC 27 World Champions Cup',
    gameTitle: 'EA Sports FC 27',
    discipline: 'fc27',
    tier: 'Tier-1 Major',
    status: 'LIVE',
    startsAt: new Date(Date.now() - 1_200_000).toISOString(),
    prizePool: '$1,500,000',
    region: 'London · Wembley Stage',
    registeredCount: 64,
    fanCount: 28400,
    poolVolume: 482000,
    currencyUnit: 'PTS',
  },
  {
    id: 'maj-cs2-stockholm',
    name: 'Mirage Major Championship',
    gameTitle: 'Counter-Strike 2',
    discipline: 'cs2',
    tier: 'Valve Major',
    status: 'FINALS',
    startsAt: new Date(Date.now() + 4_800_000).toISOString(),
    prizePool: '$1,250,000',
    region: 'Stockholm · Royal Arena',
    registeredCount: 24,
    fanCount: 34200,
    poolVolume: 615000,
    currencyUnit: 'PTS',
  },
  {
    id: 'maj-cod-lasvegas',
    name: 'CDL Night-Ops World Series',
    gameTitle: 'Call of Duty: Warzone',
    discipline: 'cod',
    tier: 'World Series',
    status: 'UPCOMING',
    startsAt: new Date(Date.now() + 14_400_000).toISOString(),
    prizePool: '$1,000,000',
    region: 'Las Vegas · Apex Dome',
    registeredCount: 48,
    fanCount: 19600,
    poolVolume: 318000,
    currencyUnit: 'PTS',
  },
  {
    id: 'maj-moba-seoul',
    name: 'Sanctum World Finals',
    gameTitle: 'Dota 2 · LoL Rift',
    discipline: 'moba',
    tier: 'Grand Finals',
    status: 'UPCOMING',
    startsAt: new Date(Date.now() + 26_000_000).toISOString(),
    prizePool: '$2,500,000',
    region: 'Seoul · Gocheok Sky Dome',
    registeredCount: 20,
    fanCount: 41900,
    poolVolume: 790000,
    currencyUnit: 'PTS',
  },
  {
    id: 'maj-fighting-tokyo',
    name: 'Iron Fist & Octagon Masters',
    gameTitle: 'Tekken 8 / UFC 5',
    discipline: 'fighting',
    tier: 'World Tour',
    status: 'UPCOMING',
    startsAt: new Date(Date.now() + 58_000_000).toISOString(),
    prizePool: '$650,000',
    region: 'Tokyo · Budokan',
    registeredCount: 32,
    fanCount: 22100,
    poolVolume: 274000,
    currencyUnit: 'PTS',
  },
];

const DEFAULT_MATCHES: CompetitionMatch[] = [
  // EA Sports FC (Solo & Squad)
  {
    id: 'fc-solo-1',
    title: 'Champions Floodlight Derby',
    gameTitle: 'EA Sports FC 27',
    discipline: 'fc27',
    mode: 'solo',
    status: 'LIVE',
    scheduledAt: new Date().toISOString(),
    sideA: {
      id: 'fc-a1',
      name: 'Real Madrid Esports',
      tag: 'RMA',
      mmrOrRank: 'Elite 2480',
      winRatePct: 81,
    },
    sideB: {
      id: 'fc-b1',
      name: 'Manchester City FC',
      tag: 'MCI',
      mmrOrRank: 'Elite 2440',
      winRatePct: 76,
    },
    likesCount: 1840,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 7420, sideBFans: 5210, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.68,
      sideBOdds: 2.22,
      totalPoolVolume: 148000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '1v1 · Ultimate Pitch',
    fcMeta: {
      clubCrestA: 'RMA',
      clubCrestB: 'MCI',
      formationA: '4-3-3 Attack',
      formationB: '4-2-3-1 Wide',
      divisionLabel: 'EA FC PRO OPEN',
      stadiumName: 'Santiago Night Arena',
      matchPhase: "67' · 2 - 1",
    },
  },
  {
    id: 'fc-solo-2',
    title: 'London Floodlit Pitch Clash',
    gameTitle: 'EA Sports FC 27',
    discipline: 'fc27',
    mode: 'solo',
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 2_400_000).toISOString(),
    sideA: {
      id: 'fc-a2',
      name: 'Arsenal Pro XI',
      tag: 'ARS',
      mmrOrRank: 'Elite 2430',
      winRatePct: 78,
    },
    sideB: {
      id: 'fc-b2',
      name: 'PSG Esports',
      tag: 'PSG',
      mmrOrRank: 'Elite 2455',
      winRatePct: 80,
    },
    likesCount: 1410,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 5890, sideBFans: 6120, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.94,
      sideBOdds: 1.88,
      totalPoolVolume: 112000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '1v1 · Ultimate Pitch',
    fcMeta: {
      clubCrestA: 'ARS',
      clubCrestB: 'PSG',
      formationA: '4-2-3-1',
      formationB: '4-3-3 Holding',
      divisionLabel: 'CHAMPIONS CUP',
      stadiumName: 'Emirates Night Pitch',
      matchPhase: 'Kickoff 40m',
    },
  },
  {
    id: 'fc-squad-1',
    title: 'Pro Clubs 11v11 World League',
    gameTitle: 'EA Sports FC 27',
    discipline: 'fc27',
    mode: 'squad',
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 3_600_000).toISOString(),
    sideA: {
      id: 'fc-sa',
      name: 'Nordic Athletic XI',
      tag: 'NRD',
      mmrOrRank: 'Div 1 · 2390',
      winRatePct: 74,
      rosterFilled: 10,
      rosterMax: 11,
    },
    sideB: {
      id: 'fc-sb',
      name: 'Aurora Galacticos',
      tag: 'AUR',
      mmrOrRank: 'Div 1 · 2365',
      winRatePct: 70,
      rosterFilled: 11,
      rosterMax: 11,
    },
    likesCount: 920,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 4820, sideBFans: 4190, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.85,
      sideBOdds: 1.98,
      totalPoolVolume: 96400,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: 'Pro Clubs 11v11',
    fcMeta: {
      clubCrestA: 'NRD',
      clubCrestB: 'AUR',
      formationA: '4-1-2-1-2',
      formationB: '3-5-2 Press',
      divisionLabel: 'PRO CLUBS 11V11',
      stadiumName: 'Wembley Floodlit',
      matchPhase: 'Kickoff 01h 00m',
    },
  },

  // Counter-Strike 2 (Solo & Squad)
  {
    id: 'cs2-squad-1',
    title: 'Mirage Major Quarterfinal',
    gameTitle: 'Counter-Strike 2',
    discipline: 'cs2',
    mode: 'squad',
    status: 'LIVE',
    scheduledAt: new Date().toISOString(),
    sideA: {
      id: 'cs-a1',
      name: 'Fenix Vanguard',
      tag: 'FNX',
      mmrOrRank: '29,400 Premier',
      winRatePct: 77,
      rosterFilled: 5,
      rosterMax: 5,
    },
    sideB: {
      id: 'cs-b1',
      name: 'Kurogane Five',
      tag: 'KRG',
      mmrOrRank: '28,850 Premier',
      winRatePct: 71,
      rosterFilled: 5,
      rosterMax: 5,
    },
    likesCount: 2150,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 9640, sideBFans: 6810, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.56,
      sideBOdds: 2.48,
      totalPoolVolume: 214000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '5v5 Premier · Bo3',
    cs2Meta: {
      mapTag: 'de_mirage',
      modeVariant: '5v5 Premier',
      scoreA: 11,
      scoreB: 9,
      economyAvg: '$24.6k Bank',
      serverRegion: 'EU North · 128t',
    },
  },
  {
    id: 'cs2-squad-2',
    title: 'Inferno Major Bracket',
    gameTitle: 'Counter-Strike 2',
    discipline: 'cs2',
    mode: 'squad',
    status: 'FINALS',
    scheduledAt: new Date(Date.now() + 1_800_000).toISOString(),
    sideA: {
      id: 'cs-a2',
      name: 'Astral Stack',
      tag: 'AST',
      mmrOrRank: '30,100 Premier',
      winRatePct: 81,
      rosterFilled: 5,
      rosterMax: 5,
    },
    sideB: {
      id: 'cs-b2',
      name: 'Valhalla Five',
      tag: 'VHL',
      mmrOrRank: '29,650 Premier',
      winRatePct: 75,
      rosterFilled: 5,
      rosterMax: 5,
    },
    likesCount: 1780,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 8120, sideBFans: 7340, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.79,
      sideBOdds: 2.04,
      totalPoolVolume: 186000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '5v5 Premier · Bo3',
    cs2Meta: {
      mapTag: 'de_inferno',
      modeVariant: '5v5 Premier',
      scoreA: 7,
      scoreB: 6,
      economyAvg: '$19.8k Bank',
      serverRegion: 'Stockholm · 128t',
    },
  },
  {
    id: 'cs2-solo-1',
    title: 'Inferno Banana 1v1 Aim',
    gameTitle: 'Counter-Strike 2',
    discipline: 'cs2',
    mode: 'solo',
    status: 'LIVE',
    scheduledAt: new Date().toISOString(),
    sideA: {
      id: 'cs-sa',
      name: 'Zyxel_OneTap',
      tag: 'ZYX',
      mmrOrRank: '3,240 FACEIT',
      winRatePct: 79,
    },
    sideB: {
      id: 'cs-sb',
      name: 'MirageGhost',
      tag: 'MRG',
      mmrOrRank: '3,110 FACEIT',
      winRatePct: 72,
    },
    likesCount: 790,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 3920, sideBFans: 3110, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.71,
      sideBOdds: 2.18,
      totalPoolVolume: 82500,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '1v1 Aim · MR16',
    cs2Meta: {
      mapTag: 'de_inferno',
      modeVariant: '1v1 Aim',
      scoreA: 13,
      scoreB: 11,
      economyAvg: 'AK-47 / AWP',
      serverRegion: 'Frankfurt · 9ms',
    },
  },

  // Call of Duty (Solo & Squad)
  {
    id: 'cod-squad-1',
    title: 'Night-Ops Verdansk Kill-Race',
    gameTitle: 'Call of Duty: Warzone',
    discipline: 'cod',
    mode: 'squad',
    status: 'LIVE',
    scheduledAt: new Date().toISOString(),
    sideA: {
      id: 'cod-a1',
      name: 'ShadowTask Quads',
      tag: 'SHD',
      mmrOrRank: 'Iridescent #12',
      winRatePct: 69,
      rosterFilled: 4,
      rosterMax: 4,
    },
    sideB: {
      id: 'cod-b1',
      name: 'Apex Ghost Unit',
      tag: 'GHU',
      mmrOrRank: 'Iridescent #19',
      winRatePct: 65,
      rosterFilled: 3,
      rosterMax: 4,
    },
    likesCount: 1120,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 5140, sideBFans: 4380, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.76,
      sideBOdds: 2.08,
      totalPoolVolume: 118500,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: 'Quads 4/4 · Kill-Race',
    codMeta: {
      ruleset: 'Kill-Race',
      squadSizeLabel: 'Quads 4/4',
      dropZone: 'Superstore Night',
      pingMs: 16,
      killTarget: '45 Eliminations',
    },
  },
  {
    id: 'cod-solo-1',
    title: 'CDL Search & Destroy 1v1',
    gameTitle: 'Call of Duty: Multiplayer',
    discipline: 'cod',
    mode: 'solo',
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 2_700_000).toISOString(),
    sideA: {
      id: 'cod-sa',
      name: 'Reaper_CDL',
      tag: 'RPR',
      mmrOrRank: 'Top 250 · #41',
      winRatePct: 75,
    },
    sideB: {
      id: 'cod-sb',
      name: 'ViperZero',
      tag: 'VPR',
      mmrOrRank: 'Top 250 · #58',
      winRatePct: 71,
    },
    likesCount: 640,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 2980, sideBFans: 2510, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.79,
      sideBOdds: 2.04,
      totalPoolVolume: 64200,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '1v1 · Search & Destroy',
    codMeta: {
      ruleset: 'Search & Destroy',
      squadSizeLabel: '1v1 CDL Rules',
      dropZone: 'Terminal Night',
      pingMs: 14,
      killTarget: 'First to 6 Rounds',
    },
  },

  // MOBA · Dota 2 / LoL (Solo & Squad)
  {
    id: 'moba-squad-1',
    title: 'Sanctum Captain’s Mode Semifinal',
    gameTitle: 'Dota 2 · LoL Rift',
    discipline: 'moba',
    mode: 'squad',
    status: 'LIVE',
    scheduledAt: new Date().toISOString(),
    sideA: {
      id: 'moba-a1',
      name: 'Sovereign Five',
      tag: 'SOV',
      mmrOrRank: 'Challenger 1480',
      winRatePct: 78,
      rosterFilled: 5,
      rosterMax: 5,
    },
    sideB: {
      id: 'moba-b1',
      name: 'Emerald Dynasty',
      tag: 'EMD',
      mmrOrRank: 'Challenger 1435',
      winRatePct: 73,
      rosterFilled: 5,
      rosterMax: 5,
    },
    likesCount: 2490,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 10820, sideBFans: 8940, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.74,
      sideBOdds: 2.12,
      totalPoolVolume: 334000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '5v5 Captain’s Mode',
    mobaMeta: {
      draftMode: "5v5 Captain's Mode",
      lanePriority: 'Radiant Mid Prio',
      patchTag: 'Patch 7.38',
      pickPhaseA: 'Invoker · Faceless',
      pickPhaseB: 'Storm · Morphling',
    },
  },
  {
    id: 'moba-solo-1',
    title: '1v1 Mid Sanctum Showdown',
    gameTitle: 'Dota 2 · LoL Rift',
    discipline: 'moba',
    mode: 'solo',
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 5_100_000).toISOString(),
    sideA: {
      id: 'moba-sa',
      name: 'FakerArcane',
      tag: 'FAK',
      mmrOrRank: 'Immortal #9',
      winRatePct: 83,
    },
    sideB: {
      id: 'moba-sb',
      name: 'MiracleMid',
      tag: 'MRC',
      mmrOrRank: 'Immortal #14',
      winRatePct: 80,
    },
    likesCount: 1620,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 8210, sideBFans: 7650, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.82,
      sideBOdds: 1.99,
      totalPoolVolume: 192000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '1v1 Mid · First Blood',
    mobaMeta: {
      draftMode: '1v1 Mid Mirror',
      lanePriority: 'Same Hero Draft',
      patchTag: 'Patch 7.38',
      pickPhaseA: 'Shadow Fiend',
      pickPhaseB: 'Shadow Fiend',
    },
  },

  // Fighting · Tekken / UFC (Solo & Squad)
  {
    id: 'fight-solo-1',
    title: 'Iron Fist Championship Main Event',
    gameTitle: 'Tekken 8 / UFC 5',
    discipline: 'fighting',
    mode: 'solo',
    status: 'FINALS',
    scheduledAt: new Date(Date.now() + 1_800_000).toISOString(),
    sideA: {
      id: 'fg-a1',
      name: 'Arslan_Prime',
      tag: 'ARS',
      mmrOrRank: 'God of Destruction',
      winRatePct: 85,
    },
    sideB: {
      id: 'fg-b1',
      name: 'UlsanWave',
      tag: 'ULS',
      mmrOrRank: 'God of Destruction',
      winRatePct: 82,
    },
    likesCount: 2890,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 12400, sideBFans: 8700, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 1.54,
      sideBOdds: 2.52,
      totalPoolVolume: 268000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: 'FT3 · Ranked Set',
    fightingMeta: {
      setRule: 'FT3 · Winners Finals',
      styleA: 'Zafina Poke',
      styleB: 'Dragunov Pressure',
      streakA: 11,
      streakB: 8,
      stageName: 'Rain Dojo Sanctum',
    },
  },
  {
    id: 'fight-squad-1',
    title: '5-Round Dojo Crew Elimination',
    gameTitle: 'Tekken 8 / UFC 5',
    discipline: 'fighting',
    mode: 'squad',
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 6_300_000).toISOString(),
    sideA: {
      id: 'fg-sa',
      name: 'Seoul Mishima Crew',
      tag: 'SMC',
      mmrOrRank: 'Pro Team #2',
      winRatePct: 76,
      rosterFilled: 5,
      rosterMax: 5,
    },
    sideB: {
      id: 'fg-sb',
      name: 'Lahore Strikers',
      tag: 'LHS',
      mmrOrRank: 'Pro Team #1',
      winRatePct: 79,
      rosterFilled: 4,
      rosterMax: 5,
    },
    likesCount: 1340,
    userLiked: false,
    userJoined: false,
    fanSupport: { sideAFans: 5620, sideBFans: 6180, userSupportedSide: null },
    predictionOdds: {
      sideAOdds: 2.02,
      sideBOdds: 1.81,
      totalPoolVolume: 132000,
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel: '5-Round Main Event',
    fightingMeta: {
      setRule: '5-Round Main Event',
      styleA: 'Mishima Crew',
      styleB: 'Grapple & Strike',
      streakA: 6,
      streakB: 9,
      stageName: 'Octagon Arena Tokyo',
    },
  },
];

export interface ArenaDataBundle {
  matches: CompetitionMatch[];
  tournaments: MajorTournament[];
}

export async function fetchArenaBundle(): Promise<ArenaDataBundle> {
  const base = getApiBaseUrl();
  if (base) {
    try {
      const [mRes, tRes] = await Promise.all([
        fetch(`${base}/api/v1/competitions`),
        fetch(`${base}/api/v1/competitions/majors`),
      ]);
      if (mRes.ok && tRes.ok) {
        const mJson = (await mRes.json()) as { matches?: CompetitionMatch[] };
        const tJson = (await tRes.json()) as { tournaments?: MajorTournament[] };
        if (Array.isArray(mJson.matches) && Array.isArray(tJson.tournaments)) {
          return { matches: mJson.matches, tournaments: tJson.tournaments };
        }
      }
    } catch {
      // Seamless local arena state when backend is unconfigured
    }
  }
  return {
    matches: DEFAULT_MATCHES,
    tournaments: DEFAULT_MAJORS,
  };
}

export async function sendLikeToggle(matchId: string): Promise<void> {
  const base = getApiBaseUrl();
  if (!base) return;
  try {
    await fetch(`${base}/api/v1/competitions/${encodeURIComponent(matchId)}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    // Non-blocking sync
  }
}

export async function sendJoinToggle(matchId: string, joined: boolean): Promise<void> {
  const base = getApiBaseUrl();
  if (!base) return;
  try {
    await fetch(`${base}/api/v1/competitions/${encodeURIComponent(matchId)}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ joined }),
    });
  } catch {
    // Non-blocking sync
  }
}

export async function sendFanRally(matchId: string, side: 'A' | 'B'): Promise<void> {
  const base = getApiBaseUrl();
  if (!base) return;
  try {
    await fetch(`${base}/api/v1/competitions/${encodeURIComponent(matchId)}/support`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side }),
    });
  } catch {
    // Non-blocking sync
  }
}

export async function sendPrediction(
  matchId: string,
  side: 'A' | 'B',
  stake: number
): Promise<void> {
  const base = getApiBaseUrl();
  if (!base) return;
  try {
    await fetch(`${base}/api/v1/competitions/${encodeURIComponent(matchId)}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side, stake }),
    });
  } catch {
    // Non-blocking sync
  }
}

export async function publishQuickChallenge(
  payload: CreateChallengePayload
): Promise<{ ok: boolean; match?: CompetitionMatch; error?: string }> {
  const base = getApiBaseUrl();
  if (base) {
    try {
      const res = await fetch(`${base}/api/v1/competitions/challenges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { match?: CompetitionMatch };
        if (data.match) return { ok: true, match: data.match };
      }
    } catch {
      // Fall through to local match registration
    }
  }

  const theme = DISCIPLINE_THEMES[payload.discipline];
  const formatLabel =
    payload.formatLabel?.trim() ||
    (payload.mode === 'solo' ? theme.defaultFormatSolo : theme.defaultFormatSquad);
  const id = `match-custom-${Date.now()}`;

  const createdMatch: CompetitionMatch = {
    id,
    title: payload.title.trim(),
    gameTitle: theme.defaultGameTitle,
    discipline: payload.discipline,
    mode: payload.mode,
    status: 'UPCOMING',
    scheduledAt: new Date(Date.now() + 2_400_000).toISOString(),
    sideA: {
      id: `host-${Date.now()}`,
      name: 'Your Challenger Slot',
      tag: 'YOU',
      mmrOrRank: 'Host Seed',
      winRatePct: 62,
      rosterFilled: payload.mode === 'squad' ? 1 : undefined,
      rosterMax: payload.mode === 'squad' ? (payload.discipline === 'fc27' ? 11 : payload.discipline === 'cod' ? 4 : 5) : undefined,
    },
    sideB: {
      id: `rival-${Date.now()}`,
      name: 'Open Contender',
      tag: 'OPN',
      mmrOrRank: 'Awaiting Rival',
      winRatePct: 50,
      rosterFilled: payload.mode === 'squad' ? 0 : undefined,
      rosterMax: payload.mode === 'squad' ? (payload.discipline === 'fc27' ? 11 : payload.discipline === 'cod' ? 4 : 5) : undefined,
    },
    likesCount: 1,
    userLiked: false,
    userJoined: true,
    fanSupport: { sideAFans: 1, sideBFans: 1, userSupportedSide: 'A' },
    predictionOdds: {
      sideAOdds: 1.9,
      sideBOdds: 1.9,
      totalPoolVolume: Math.max(100, Math.round(payload.initialPoolStake)),
      currencyUnit: 'PTS',
      userBackedSide: null,
    },
    formatLabel,
    ...(payload.discipline === 'fc27'
      ? {
          fcMeta: {
            clubCrestA: 'YOU',
            clubCrestB: 'OPN',
            formationA: '4-3-3 Attack',
            formationB: '4-2-3-1',
            divisionLabel: payload.mode === 'squad' ? 'PRO CLUBS 11V11' : '1V1 PITCH DUEL',
            stadiumName: 'Floodlit Open Arena',
            matchPhase: 'Open Lobby',
          },
        }
      : {}),
    ...(payload.discipline === 'cs2'
      ? {
          cs2Meta: {
            mapTag: 'de_mirage',
            modeVariant: payload.mode === 'solo' ? '1v1 Aim' : '5v5 Premier',
            scoreA: 0,
            scoreB: 0,
            economyAvg: '$16.0k Start',
            serverRegion: 'Auto 128t',
          },
        }
      : {}),
    ...(payload.discipline === 'cod'
      ? {
          codMeta: {
            ruleset: payload.mode === 'solo' ? 'Search & Destroy' : 'Kill-Race',
            squadSizeLabel: payload.mode === 'solo' ? '1v1 CDL' : 'Quads 1/4',
            dropZone: 'Verdansk Night',
            pingMs: 18,
            killTarget: 'Open Challenge',
          },
        }
      : {}),
    ...(payload.discipline === 'moba'
      ? {
          mobaMeta: {
            draftMode: payload.mode === 'solo' ? '1v1 Mid' : "5v5 Captain's Mode",
            lanePriority: 'Open Draft',
            patchTag: 'Patch 7.38',
            pickPhaseA: 'Captain Slot',
            pickPhaseB: 'Rival Slot',
          },
        }
      : {}),
    ...(payload.discipline === 'fighting'
      ? {
          fightingMeta: {
            setRule: payload.mode === 'solo' ? 'FT3' : '5-Round Main Event',
            styleA: 'Challenger',
            styleB: 'Open Slot',
            streakA: 1,
            streakB: 0,
            stageName: 'Rain Dojo',
          },
        }
      : {}),
  };

  return { ok: true, match: createdMatch };
}

export function subscribeArenaStream(
  onEvent: (event: CompetitionStreamEvent) => void
): () => void {
  const base = getApiBaseUrl();
  if (!base || typeof WebSocket === 'undefined') return () => {};
  try {
    const ws = new WebSocket(`${base.replace(/^http/, 'ws')}/ws/competitions`);
    ws.onmessage = (ev) => {
      try {
        onEvent(JSON.parse(String(ev.data)) as CompetitionStreamEvent);
      } catch {
        // Ignore malformed frame
      }
    };
    return () => ws.close();
  } catch {
    return () => {};
  }
}
