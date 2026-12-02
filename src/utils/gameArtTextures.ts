import landingBackdropUrl from '../assets/images/backdrop_nexus_obsidian_1796122891198.jpg';
import fc27BackdropUrl from '../assets/images/backdrop_stadium_pitch_1796122891822.jpg';
import cs2BackdropUrl from '../assets/images/cs2_mirage_arena_1796124882694.jpg';
import codBackdropUrl from '../assets/images/cod_nightops_arena_1796124884500.jpg';
import mobaBackdropUrl from '../assets/images/backdrop_arcane_sanctum_1796122894604.jpg';
import fightingBackdropUrl from '../assets/images/backdrop_versus_dojo_1796122893496.jpg';
import type { ArenaBackdropKey } from '../types/competitions';

/**
 * Photoreal arena backdrops. Iconography and crests are now rendered as crisp
 * inline SVG (see components/ui), so this module is the single source of truth
 * for the full-bleed environment plates only.
 */
const BACKDROP_MAP: Record<ArenaBackdropKey, string> = {
  landing: landingBackdropUrl,
  fc27: fc27BackdropUrl,
  cs2: cs2BackdropUrl,
  cod: codBackdropUrl,
  moba: mobaBackdropUrl,
  fighting: fightingBackdropUrl,
};

export function getArenaBackdropUrl(key: ArenaBackdropKey): string {
  return BACKDROP_MAP[key] ?? landingBackdropUrl;
}
