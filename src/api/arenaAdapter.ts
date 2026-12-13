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
import { apiClient } from './client';
import { hasLiveBackend, toWebSocketUrl } from './config';
import { arenaEndpoints } from './endpoints';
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
  like(matchId: string, liked: boolean): Promise<boolean>;
  join(matchId: string, joined: boolean): Promise<boolean>;
  support(matchId: string, side: Side): Promise<boolean>;
  predict(matchId: string, side: Side, stake: number): Promise<boolean>;
  createChallenge(
    payload: CreateChallengePayload
  ): Promise<{ ok: boolean; match?: CompetitionMatch; error?: string }>;
  subscribe(onEvent: (event: CompetitionStreamEvent) => void): () => void;
}

/** The arena starts empty and fills from the API. */
function emptyBundle(): ArenaDataBundle {
  return { matches: [], tournaments: [] };
}

/* ----------------------------------------------------------------- local --- */

export class LocalArenaDataSource implements ArenaDataSource {
  readonly kind = 'local' as const;

  async fetchBundle(): Promise<ArenaDataBundle> {
    return emptyBundle();
  }

  /* No backend is configured, so nothing is written: the screen says so. */

  async like(): Promise<boolean> {
    return false;
  }

  async join(): Promise<boolean> {
    return false;
  }

  async support(): Promise<boolean> {
    return false;
  }

  async predict(): Promise<boolean> {
    return false;
  }

  async createChallenge() {
    // Without a backend the forged match would be one the page invented.
    return {
      ok: false,
      error: 'No arena backend is configured, so the match was not published.',
    };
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
      // Unreachable backend: keep the arena empty rather than seeded.
      return emptyBundle();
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

  async like(matchId: string, liked: boolean): Promise<boolean> {
    return this.write(arenaEndpoints.like(matchId), { liked });
  }

  async join(matchId: string, joined: boolean): Promise<boolean> {
    return this.write(arenaEndpoints.join(matchId), { joined });
  }

  async support(matchId: string, side: Side): Promise<boolean> {
    return this.write(arenaEndpoints.support(matchId), { side });
  }

  async predict(matchId: string, side: Side, stake: number): Promise<boolean> {
    return this.write(arenaEndpoints.predict(matchId), { side, stake });
  }

  async createChallenge(payload: CreateChallengePayload) {
    try {
      const response = await apiClient.post<ChallengeResponseDto>(
        arenaEndpoints.challenges,
        toChallengeRequest(payload)
      );
      const dto = response?.match;
      if (!dto) {
        return { ok: false, error: 'The arena answered without the match it was asked to publish.' };
      }
      return { ok: true, match: toCompetitionMatch(dto) };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'The arena did not publish that match.',
      };
    }
  }

  /** A write the arena has to accept before the screen shows it as done. */
  private async write(path: string, body: unknown): Promise<boolean> {
    try {
      await apiClient.post(path, body);
      return true;
    } catch {
      // The reason is reported through `onApiError`; the screen says it failed.
      return false;
    }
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
