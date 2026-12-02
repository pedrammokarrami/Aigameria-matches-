/** Single source of truth for arena endpoint paths. */
export const arenaEndpoints = {
  matches: '/api/v1/competitions',
  majors: '/api/v1/competitions/majors',
  challenges: '/api/v1/competitions/challenges',
  match: (matchId: string) => `/api/v1/competitions/${encodeURIComponent(matchId)}`,
  like: (matchId: string) => `${arenaEndpoints.match(matchId)}/like`,
  join: (matchId: string) => `${arenaEndpoints.match(matchId)}/join`,
  support: (matchId: string) => `${arenaEndpoints.match(matchId)}/support`,
  predict: (matchId: string) => `${arenaEndpoints.match(matchId)}/predict`,
  stream: '/ws/competitions',
} as const;
