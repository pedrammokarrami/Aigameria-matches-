/**
 * DTO ⇄ domain mapping. The UI only ever sees domain models, so the backend
 * can change field names without touching a single component.
 */

import type {
  CompetitionMatch,
  CreateChallengePayload,
  MajorTournament,
} from '../types/competitions';
import type {
  ChallengeRequestDto,
  CompetitorDto,
  MatchDto,
  TournamentDto,
} from './types';

const clampNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const text = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim().length > 0 ? value : fallback;

function toCompetitor(dto: CompetitorDto | undefined) {
  return {
    id: text(dto?.id, 'unknown'),
    name: text(dto?.name, 'Unknown team'),
    tag: text(dto?.tag, 'TBD').slice(0, 4).toUpperCase(),
    mmrOrRank: text(dto?.rank, 'Unranked'),
    winRatePct: Math.max(0, Math.min(100, clampNumber(dto?.winRate, 50))),
    rosterFilled: dto?.roster?.filled,
    rosterMax: dto?.roster?.max,
  };
}

export function toCompetitionMatch(dto: MatchDto): CompetitionMatch {
  const meta = dto.meta ?? {};
  return {
    id: dto.id,
    title: text(dto.title, 'Untitled match'),
    gameTitle: text(dto.game, 'Aigameria'),
    discipline: dto.discipline,
    mode: dto.mode,
    status: dto.status,
    scheduledAt: text(dto.startsAt, new Date().toISOString()),
    sideA: toCompetitor(dto.sides?.a),
    sideB: toCompetitor(dto.sides?.b),
    likesCount: Math.max(0, clampNumber(dto.engagement?.likes, 0)),
    userLiked: Boolean(dto.engagement?.liked),
    userJoined: Boolean(dto.engagement?.joined),
    fanSupport: {
      sideAFans: Math.max(0, clampNumber(dto.fans?.a, 0)),
      sideBFans: Math.max(0, clampNumber(dto.fans?.b, 0)),
      userSupportedSide: dto.engagement?.supported ?? null,
    },
    predictionOdds: {
      sideAOdds: Math.max(1, clampNumber(dto.odds?.a, 2)),
      sideBOdds: Math.max(1, clampNumber(dto.odds?.b, 2)),
      totalPoolVolume: Math.max(0, clampNumber(dto.odds?.pool, 0)),
      currencyUnit: text(dto.odds?.currency, 'PTS'),
      userBackedSide: dto.engagement?.backed ?? null,
    },
    formatLabel: text(dto.format, 'Ranked'),
    roundLabel: dto.round,
    stageLabel: dto.stage,
    result: dto.result
      ? {
          scoreA: clampNumber(dto.result.a, 0),
          scoreB: clampNumber(dto.result.b, 0),
          winner: dto.result.winner,
          settledAt: text(dto.result.settledAt, new Date().toISOString()),
        }
      : undefined,
    fcMeta: meta.fc,
    cs2Meta: meta.cs2,
    codMeta: meta.cod,
    mobaMeta: meta.moba,
    fightingMeta: meta.fighting,
  };
}

export function toMajorTournament(dto: TournamentDto): MajorTournament {
  return {
    id: dto.id,
    name: text(dto.name, 'Untitled major'),
    gameTitle: text(dto.game, 'Aigameria'),
    discipline: dto.discipline,
    tier: text(dto.tier, 'Major'),
    status: dto.status,
    startsAt: text(dto.startsAt, new Date().toISOString()),
    prizePool: text(dto.prizePool, 'TBA'),
    region: text(dto.region, 'Global'),
    registeredCount: Math.max(0, clampNumber(dto.registered, 0)),
    fanCount: Math.max(0, clampNumber(dto.fans, 0)),
    poolVolume: Math.max(0, clampNumber(dto.pool, 0)),
    currencyUnit: text(dto.currency, 'PTS'),
  };
}

export function toChallengeRequest(payload: CreateChallengePayload): ChallengeRequestDto {
  return {
    title: payload.title.trim(),
    discipline: payload.discipline,
    mode: payload.mode,
    initialPoolStake: payload.initialPoolStake,
    ...(payload.formatLabel ? { format: payload.formatLabel } : null),
    ...(payload.userId ? { user_id: payload.userId } : null),
    ...(payload.displayName ? { display_name: payload.displayName } : null),
  };
}
