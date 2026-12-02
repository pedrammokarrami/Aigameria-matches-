/** Public surface of the arena API layer. */

export { ApiError, apiClient, onApiError, postSilently, request } from './client';
export { API_BASE_URL, API_TIMEOUT_MS, ARENA_MODE, GAME_CHAT_URL, hasLiveBackend } from './config';
export { arenaEndpoints } from './endpoints';
export { resolveArenaDataSource } from './arenaAdapter';
export type { ArenaDataSource, ArenaDataSourceKind } from './arenaAdapter';
export type {
  ArenaDataBundle,
  ChallengeRequestDto,
  MajorsResponseDto,
  MatchDto,
  MatchesResponseDto,
  Side,
  TournamentDto,
} from './types';
