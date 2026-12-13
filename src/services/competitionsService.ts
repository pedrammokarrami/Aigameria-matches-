/**
 * Competition service facade.
 *
 * Components import from here and stay unaware of transport details. The data
 * source is chosen once from configuration (live backend or local fixtures) and
 * can be swapped without touching the UI.
 */

import { resolveArenaDataSource } from '../api/arenaAdapter';
import { readHubPlayer } from '../api/session';
import type { ArenaDataBundle } from '../api/types';
import type { CompetitionStreamEvent, CreateChallengePayload } from '../types/competitions';

export type { ArenaDataBundle };

const dataSource = resolveArenaDataSource();

/** `'live'` when a backend is configured, `'local'` when serving fixtures. */
export const arenaDataSourceKind = dataSource.kind;

export function fetchArenaBundle(): Promise<ArenaDataBundle> {
  return dataSource.fetchBundle();
}

export function sendLikeToggle(matchId: string, liked: boolean): Promise<boolean> {
  return dataSource.like(matchId, liked);
}

export function sendJoinToggle(matchId: string, joined: boolean): Promise<boolean> {
  return dataSource.join(matchId, joined);
}

export function sendFanRally(matchId: string, side: 'A' | 'B'): Promise<boolean> {
  return dataSource.support(matchId, side);
}

export function sendPrediction(matchId: string, side: 'A' | 'B', stake: number): Promise<boolean> {
  return dataSource.predict(matchId, side, stake);
}

export function publishQuickChallenge(payload: CreateChallengePayload) {
  return dataSource.createChallenge(payload);
}

/** The player the hub signed in, or null: the arena publishes in their name. */
export function hubPlayer() {
  return readHubPlayer();
}

export function subscribeArenaStream(
  onEvent: (event: CompetitionStreamEvent) => void
): () => void {
  return dataSource.subscribe(onEvent);
}
