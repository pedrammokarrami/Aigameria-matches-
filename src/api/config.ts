/**
 * Runtime configuration for the arena API layer.
 * Everything here comes from Vite env vars so builds stay environment-agnostic.
 */

export type ArenaMode = 'auto' | 'live' | 'local';

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
const rawMode = (import.meta.env.VITE_ARENA_MODE ?? 'auto').trim().toLowerCase();
const rawTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 12000);

/** Normalised backend origin, never with a trailing slash. */
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const ARENA_MODE: ArenaMode =
  rawMode === 'live' || rawMode === 'local' ? rawMode : 'auto';

export const API_TIMEOUT_MS = Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : 12000;

export const GAME_CHAT_URL = (import.meta.env.VITE_GAME_CHAT_URL ?? '').trim();

/** True when calls should hit a real backend instead of the local fixtures. */
export function hasLiveBackend(): boolean {
  if (ARENA_MODE === 'local') return false;
  return API_BASE_URL.length > 0;
}

/** Builds an absolute ws:// URL for a REST-style path, or null when unconfigured. */
export function toWebSocketUrl(path: string): string | null {
  if (!API_BASE_URL) return null;
  return `${API_BASE_URL.replace(/^http/, 'ws')}${path}`;
}
