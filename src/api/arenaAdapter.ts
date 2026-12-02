/**
 * Arena data-source adapters.
 *
 * The UI talks to `ArenaDataSource` only. `HttpArenaDataSource` speaks to the
 * real backend, `LocalArenaDataSource` serves the fixtures, and
 * `resolveArenaDataSource()` picks one from configuration.
 */

import type {
  CompetitionMatch,
  CompetitionStreamEvent,
  CreateChallengePayload,
} from '../types/competitions';
import { apiClient, postSilently } from './client';
import { hasLiveBackend, toWebSocketUrl } from './config';
import { arenaEndpoints } from './endpoints';
import { buildLocalChallenge, getFixtureMajors, getFixtureMatches } from './fixtures/arenaFixtures';
import { toChallengeRequest, toCompetitionMatch, toMajorTournament } from './mappers';
import type {
  ArenaDataBundle,
  ChallengeResponseDto,
  MajorsResponseDto,
  MatchesResponseDto,
  Side,
} from './types';

export type ArenaDataSourceKind = 'live' | 'local';

export interface ArenaDataSource {
  readonly kind: ArenaDataSourceKind;
  fetchBundle(): Promise<ArenaDataBundle>;
  like(matchId: string): Promise<void>;
  join(matchId: string, joined: boolean): Promise<void>;
  support(matchId: string, side: Side): Promise<void>;
  predict(matchId: string, side: Side, stake: number): Promise<void>;
  async createChallenge(
    payload: CreateChallengePayload
  ): Promise<{ ok: boolean; match?: CompetitionMatch; error?: string }>;
  subscribe(onEvent: (event: CompetitionStreamEvent) => void): () => void;
}

function localBundle(): ArenaDataBundle {
  return { matches: getFixtureMatches(), tournaments: getFixtureMajors() };
}

/* ----------------------------------------------------------------- local --- */

export class LocalArenaDataSource implements ArenaDataSource {
  readonly kind = 'local' as const;

  async fetchBundle(): Promise<ArenaDataBundle> {
    return localBundle();
  }

  async like(): Promise<void> {
    /* optimistic UI only until a backend exists */
  }

  async join(): Promise<void> {
    /* optimistic UI only until a backend exists */
  }

  async support(): Promise<void> {
    /* optimistic UI only until a backend exists */
  }

  async predict(): Promise<void> {
    /* optimistic UI only until a backend exists */
  }

  async createChallenge(payload: CreateChallengePayload) {
    return { ok: true, match: buildLocalChallenge(payload) };
  }

  subscribe(): () => void {
    return () => {};
  }
}

/* ------------------------------------------------------------------ http --- */

export class HttpArenaDataSource implements ArenaDataSource {
  readonly kind = 'live' as const;

  async fetchBundle(): Promise<ArenaDataBundle> {
    try {
      const [matches, majors] = await Promise.all([
        this.getMatches(),
        this.getMajors(),
      ]);
      return { matches, tournaments: majors };
    } catch {
      // A cold or unreachable backend must never blank the arena.
      return localBundle();
    }
  }

  private async getMatches() {
    const data = await apiClient.get<MatchesResponseDto>(arenaEndpoints.matches);
    if (!Array.isArray(data?.matches)) throw new Error('Malformed matches payload');
    return data.matches.map(toCompetitionMatch);
  }

  private async getMajors() {
    const data = await apiClient.get<MajorsResponseDto>(arenaEndpoints.majors);
    if (!Array.isArray(data?.tournaments)) throw new Error('Malformed majors payload');
    return data.tournaments.map(toMajorTournament);
  }

  async like(matchId: string): Promise<void> {
    await postSilently(arenaEndpoints.like(matchId));
  }

  async join(matchId: string, joined: boolean): Promise<void> {
    await postSilently(arenaEndpoints.join(matchId), { joined });
  }

  async support(matchId: string, side: Side): Promise<void> {
    await postSilently(arenaEndpoints.support(matchId), { side });
  }

  async predict(matchId: string, side: Side, stake: number): Promise<void> {
    await postSilently(arenaEndpoints.predict(matchId), { side, stake });
  }

  async createChallenge(payload: CreateChallengePayload) {
    const response = await postSilently<ChallengeResponseDto>(
      arenaEndpoints.challenges,
      toChallengeRequest(payload)
    );
    const dto = response?.match;
    if (dto) return { ok: true, match: toCompetitionMatch(dto) };
    // Offline-friendly fallback keeps the forge flow usable.
    return { ok: true, match: buildLocalChallenge(payload) };
  }

  subscribe(onEvent: (event: CompetitionStreamEvent) => void): () => void {
    const url = toWebSocketUrl(arenaEndpoints.stream);
    if (!url || typeof WebSocket === 'undefined') return () => {};

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(url);
      socket.onmessage = (event) => {
        try {
          onEvent(JSON.parse(String(event.data)) as CompetitionStreamEvent);
        } catch {
          /* ignore malformed frames */
        }
      };
    } catch {
      return () => {};
    }

    return () => {
      socket?.close();
      socket = null;
    };
  }
}

let cached: ArenaDataSource | null = null;

/** Memoised adapter selection: live when configured, fixtures otherwise. */
export function resolveArenaDataSource(): ArenaDataSource {
  if (!cached) {
    cached = hasLiveBackend() ? new HttpArenaDataSource() : new LocalArenaDataSource();
  }
  return cached;
}
