/**
 * Transport DTOs. These mirror the wire format of the arena backend and are
 * intentionally separate from the domain models in `types/competitions.ts`,
 * so a backend change only touches `mappers.ts`.
 */

import type {
  CodMatchMeta,
  CompetitionMatch,
  CompetitionMode,
  Cs2MatchMeta,
  FcMatchMeta,
  FightingMatchMeta,
  GameDiscipline,
  MajorTournament,
  MobaMatchMeta,
  TournamentStatus,
} from '../types/competitions';

export type Side = 'A' | 'B';

export interface ArenaDataBundle {
  matches: CompetitionMatch[];
  tournaments: MajorTournament[];
}

export interface CompetitorDto {
  id: string;
  name: string;
  tag: string;
  rank?: string;
  winRate?: number;
  roster?: { filled: number; max: number };
}

export interface MatchMetaDto {
  fc?: FcMatchMeta;
  cs2?: Cs2MatchMeta;
  cod?: CodMatchMeta;
  moba?: MobaMatchMeta;
  fighting?: FightingMatchMeta;
}

export interface MatchDto {
  id: string;
  title: string;
  game: string;
  discipline: GameDiscipline;
  mode: CompetitionMode;
  status: TournamentStatus;
  startsAt: string;
  format: string;
  round?: string;
  stage?: string;
  sides: { a: CompetitorDto; b: CompetitorDto };
  odds: { a: number; b: number; pool: number; currency: string };
  fans: { a: number; b: number };
  engagement?: {
    likes?: number;
    liked?: boolean;
    joined?: boolean;
    backed?: Side | null;
    supported?: Side | null;
  };
  result?: { a: number; b: number; winner: 'A' | 'B' | 'DRAW'; settledAt: string };
  meta?: MatchMetaDto;
}

export interface TournamentDto {
  id: string;
  name: string;
  game: string;
  discipline: GameDiscipline;
  tier: string;
  status: TournamentStatus;
  startsAt: string;
  prizePool: string;
  region: string;
  registered: number;
  fans: number;
  pool: number;
  currency: string;
}

export interface MatchesResponseDto {
  matches: MatchDto[];
}

export interface MajorsResponseDto {
  tournaments: TournamentDto[];
}

export interface ChallengeRequestDto {
  title: string;
  discipline: GameDiscipline;
  mode: CompetitionMode;
  initialPoolStake: number;
  format?: string;
  user_id?: string;
  display_name?: string;
}

export interface ChallengeResponseDto {
  match?: MatchDto;
}
