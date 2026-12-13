/**
 * The hub's own session.
 *
 * The arena publishes a challenge as the player the hub signed in, so the match
 * has a real creator and a real first side instead of an anonymous open slot.
 * Nothing is invented here: no token, or an answer without a player, is `null`,
 * and the match is published for an open slot.
 */

const TOKEN_KEY = 'aigameria.token';

export interface HubPlayer {
  userId: string;
  displayName: string;
}

export async function readHubPlayer(): Promise<HubPlayer | null> {
  let token = '';
  try {
    token = localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    // Private mode: the arena is read as a guest.
    token = '';
  }
  if (!token) return null;
  try {
    const answer = await fetch(`/api/v1/users/session?token=${encodeURIComponent(token)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!answer.ok) return null;
    const body = await answer.json();
    const me = body && body.data;
    const userId = String((me && me.user_id) || '');
    if (!userId) return null;
    const profile = (me && me.profile) || {};
    return {
      userId,
      displayName: String(profile.display_name || profile.username || ''),
    };
  } catch {
    return null;
  }
}
