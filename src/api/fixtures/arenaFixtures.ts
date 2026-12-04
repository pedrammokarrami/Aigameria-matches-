import type { CompetitionMatch, CreateChallengePayload } from '../../types/competitions';
import { DISCIPLINE_THEMES } from '../../utils/competitionsLogic';

/**
 * Empty fixture set.
 *
 * The arena ships with no seeded matches or majors: every list starts empty and
 * fills from the API (`VITE_API_BASE_URL`). The only thing kept here is the local
 * builder for a forged challenge, used as a fallback when the write endpoint is
 * not reachable yet.
 */

/** Local match produced when a challenge is forged and the API write fails. */
export function buildLocalChallenge(payload: CreateChallengePayload): CompetitionMatch {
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
      rosterMax:
        payload.mode === 'squad'
          ? payload.discipline === 'fc27'
            ? 11
            : payload.discipline === 'cod'
              ? 4
              : 5
          : undefined,
    },
    sideB: {
      id: `rival-${Date.now()}`,
      name: 'Open Contender',
      tag: 'OPN',
      mmrOrRank: 'Awaiting Rival',
      winRatePct: 50,
      rosterFilled: payload.mode === 'squad' ? 0 : undefined,
      rosterMax:
        payload.mode === 'squad'
          ? payload.discipline === 'fc27'
            ? 11
            : payload.discipline === 'cod'
              ? 4
              : 5
          : undefined,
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

  return createdMatch;
}
