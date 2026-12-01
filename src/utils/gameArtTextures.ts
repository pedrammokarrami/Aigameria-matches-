import landingBackdropUrl from '../assets/images/backdrop_nexus_obsidian_1796122891198.jpg';
import fc27BackdropUrl from '../assets/images/backdrop_stadium_pitch_1796122891822.jpg';
import cs2BackdropUrl from '../assets/images/cs2_mirage_arena_1796124882694.jpg';
import codBackdropUrl from '../assets/images/cod_nightops_arena_1796124884500.jpg';
import mobaBackdropUrl from '../assets/images/backdrop_arcane_sanctum_1796122894604.jpg';
import fightingBackdropUrl from '../assets/images/backdrop_versus_dojo_1796122893496.jpg';
import type {
  ArenaBackdropKey,
  ArenaDockTab,
  CompetitionMode,
  GameDiscipline,
} from '../types/competitions';

const artCache = new Map<string, string>();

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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return [canvas, ctx];
}

function drawGlassBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topHex: string,
  botHex: string,
  glowHex: string,
  active: boolean
) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, topHex);
  bg.addColorStop(1, botHex);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 4, w * 0.5, h * 0.42, w * 0.58);
  glow.addColorStop(0, active ? `${glowHex}66` : `${glowHex}33`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Apple spatial top specular sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, h * 0.48);
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h * 0.48);
}

function drawEmblemForDiscipline(
  ctx: CanvasRenderingContext2D,
  discipline: GameDiscipline,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (discipline === 'fc27') {
    // 3D Floodlit Football Crest + Pitch Ring
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 12, 34, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    const ball = ctx.createRadialGradient(-7, -9, 3, 0, -2, 24);
    ball.addColorStop(0, '#ffffff');
    ball.addColorStop(0.65, '#cbd5e1');
    ball.addColorStop(1, '#1e293b');
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(0, -2, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = Math.cos(a) * 9;
      const py = -2 + Math.sin(a) * 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (discipline === 'cs2') {
    // Golden Mirage Tactical Crosshair & Amber Wing
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-2, -30, 4, 13);
    ctx.fillRect(-2, 17, 4, 13);
    ctx.fillRect(-30, -2, 13, 4);
    ctx.fillRect(17, -2, 13, 4);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (discipline === 'cod') {
    // Night-Ops NVG Quad-Lens Goggle Silhouette
    const visor = ctx.createLinearGradient(-28, -14, 28, 16);
    visor.addColorStop(0, '#38bdf8');
    visor.addColorStop(0.5, '#0ea5e9');
    visor.addColorStop(1, '#fb923c');
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = visor;
    ctx.lineWidth = 2.5;
    [-19, -7, 7, 19].forEach((ox, idx) => {
      const r = idx === 1 || idx === 2 ? 7.5 : 6.2;
      const oy = idx === 1 || idx === 2 ? -2 : 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = idx % 2 === 0 ? '#22d3ee' : '#34d399';
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
    });
  } else if (discipline === 'moba') {
    // Arcane Sanctum Crown & Emerald Core
    const crown = ctx.createLinearGradient(-24, -22, 24, 22);
    crown.addColorStop(0, '#fef08a');
    crown.addColorStop(0.55, '#f59e0b');
    crown.addColorStop(1, '#92400e');
    ctx.fillStyle = crown;
    ctx.beginPath();
    ctx.moveTo(-24, 20);
    ctx.lineTo(-28, -14);
    ctx.lineTo(-11, 2);
    ctx.lineTo(0, -24);
    ctx.lineTo(11, 2);
    ctx.lineTo(28, -14);
    ctx.lineTo(24, 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(0, 6, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (discipline === 'fighting') {
    // High-Voltage Versus Impact Bolt + Diagonal Slash
    const bolt = ctx.createLinearGradient(-16, -26, 18, 26);
    bolt.addColorStop(0, '#fef08a');
    bolt.addColorStop(0.5, '#f97316');
    bolt.addColorStop(1, '#f43f5e');
    ctx.fillStyle = bolt;
    ctx.beginPath();
    ctx.moveTo(6, -26);
    ctx.lineTo(-16, 4);
    ctx.lineTo(-1, 4);
    ctx.lineTo(-7, 26);
    ctx.lineTo(18, -4);
    ctx.lineTo(3, -4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function getDisciplineCardArt(discipline: GameDiscipline, active: boolean): string {
  const key = `disc-card:${discipline}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(220, 128);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  const palettes: Record<GameDiscipline, [string, string, string]> = {
    fc27: ['#07261d', '#040b11', '#34d399'],
    cs2: ['#2a1b07', '#080b12', '#f59e0b'],
    cod: ['#082032', '#05080f', '#22d3ee'],
    moba: ['#241908', '#070a10', '#fbbf24'],
    fighting: ['#2d0a18', '#090611', '#fb7185'],
  };

  const [top, bot, glow] = palettes[discipline];
  drawGlassBase(ctx, 220, 128, top, bot, glow, active);
  drawEmblemForDiscipline(ctx, discipline, 110, 64, 1.25);

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export function getDisciplineIconArt(discipline: GameDiscipline, active: boolean): string {
  const key = `disc-icon:${discipline}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(112, 112);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  const palettes: Record<GameDiscipline, [string, string, string]> = {
    fc27: ['#082f24', '#040a0e', '#34d399'],
    cs2: ['#2e1d08', '#080a10', '#f59e0b'],
    cod: ['#09253a', '#060911', '#22d3ee'],
    moba: ['#271b08', '#070a11', '#fbbf24'],
    fighting: ['#300b1b', '#090611', '#fb7185'],
  };

  const [top, bot, glow] = palettes[discipline];
  drawGlassBase(ctx, 112, 112, top, bot, glow, active);
  drawEmblemForDiscipline(ctx, discipline, 56, 56, 1.0);

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export function getModeCardArt(mode: CompetitionMode, active: boolean): string {
  const key = `mode-card:${mode}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(180, 96);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  if (mode === 'solo') {
    drawGlassBase(ctx, 180, 96, active ? '#3b1d06' : '#111827', '#050811', '#f59e0b', active);
    // Crossed duelist blades
    const b1 = ctx.createLinearGradient(56, 18, 124, 78);
    b1.addColorStop(0, '#f8fafc');
    b1.addColorStop(1, '#f59e0b');
    ctx.fillStyle = b1;
    ctx.beginPath();
    ctx.moveTo(60, 18);
    ctx.lineTo(124, 72);
    ctx.lineTo(118, 79);
    ctx.lineTo(54, 25);
    ctx.closePath();
    ctx.fill();

    const b2 = ctx.createLinearGradient(124, 18, 56, 78);
    b2.addColorStop(0, '#f8fafc');
    b2.addColorStop(1, '#fb7185');
    ctx.fillStyle = b2;
    ctx.beginPath();
    ctx.moveTo(120, 18);
    ctx.lineTo(56, 72);
    ctx.lineTo(62, 79);
    ctx.lineTo(126, 25);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(90, 48, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawGlassBase(ctx, 180, 96, active ? '#082f49' : '#111827', '#050811', '#22d3ee', active);
    const shield = ctx.createLinearGradient(64, 14, 116, 82);
    shield.addColorStop(0, '#67e8f9');
    shield.addColorStop(0.6, '#0284c7');
    shield.addColorStop(1, '#0f172a');
    ctx.fillStyle = shield;
    ctx.beginPath();
    ctx.moveTo(90, 14);
    ctx.lineTo(120, 26);
    ctx.lineTo(114, 62);
    ctx.lineTo(90, 82);
    ctx.lineTo(66, 62);
    ctx.lineTo(60, 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ecfeff';
    ctx.beginPath();
    ctx.arc(90, 38, 6, 0, Math.PI * 2);
    ctx.arc(77, 54, 5, 0, Math.PI * 2);
    ctx.arc(103, 54, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export function getDockButtonArt(tab: ArenaDockTab, active: boolean): string {
  const key = `dock:${tab}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(104, 104);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  const palette: Record<ArenaDockTab, [string, string, string]> = {
    majors: ['#2c1d07', '#0a0d16', '#fbbf24'],
    lobbies: ['#082438', '#080c16', '#38bdf8'],
    activity: ['#082b22', '#080c16', '#34d399'],
  };

  const [top, bot, glow] = palette[tab];
  drawGlassBase(ctx, 104, 104, top, bot, glow, active);

  ctx.save();
  ctx.translate(52, 52);
  if (tab === 'majors') {
    // Sculpted Championship Trophy
    const cup = ctx.createLinearGradient(-20, -24, 20, 22);
    cup.addColorStop(0, '#fef08a');
    cup.addColorStop(0.55, '#f59e0b');
    cup.addColorStop(1, '#b45309');
    ctx.fillStyle = cup;
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.lineTo(18, -22);
    ctx.lineTo(13, 2);
    ctx.lineTo(4, 10);
    ctx.lineTo(4, 19);
    ctx.lineTo(14, 24);
    ctx.lineTo(-14, 24);
    ctx.lineTo(-4, 19);
    ctx.lineTo(-4, 10);
    ctx.lineTo(-13, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-18, -12, 7, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, -12, 7, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
  } else if (tab === 'lobbies') {
    // Interlocking Arena Duel Rings
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-9, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(9, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Player Activity Slip & Pulse Badge
    ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-18, -22, 36, 44, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-2, 9);
    ctx.lineTo(11, -8);
    ctx.stroke();
  }
  ctx.restore();

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export type ArenaActionArtKind =
  | 'back'
  | 'create'
  | 'join'
  | 'fan-rally'
  | 'like'
  | 'odds'
  | 'confirm'
  | 'prev'
  | 'next'
  | 'enter';

export function getActionButtonArt(kind: ArenaActionArtKind, active = false): string {
  const key = `action:${kind}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(104, 104);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  const palette: Record<ArenaActionArtKind, [string, string, string]> = {
    back: ['#101c2e', '#050811', '#38bdf8'],
    create: ['#0b2d24', '#050911', '#34d399'],
    join: ['#0a2a3f', '#050911', '#22d3ee'],
    'fan-rally': ['#082c21', '#050911', '#34d399'],
    like: ['#2d0a16', '#070811', '#fb7185'],
    odds: ['#2b1b06', '#070811', '#fbbf24'],
    confirm: ['#063024', '#040a0e', '#34d399'],
    prev: ['#121b2c', '#050811', '#94a3b8'],
    next: ['#121b2c', '#050811', '#94a3b8'],
    enter: ['#0c273d', '#050811', '#38bdf8'],
  };

  const [top, bot, glow] = palette[kind];
  drawGlassBase(ctx, 104, 104, top, bot, glow, active);

  ctx.save();
  ctx.translate(52, 52);

  if (kind === 'back') {
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.lineTo(-10, 0);
    ctx.lineTo(8, 16);
    ctx.stroke();
  } else if (kind === 'prev') {
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(6, -13);
    ctx.lineTo(-8, 0);
    ctx.lineTo(6, 13);
    ctx.stroke();
  } else if (kind === 'next' || kind === 'enter') {
    ctx.strokeStyle = kind === 'enter' ? '#7dd3fc' : '#f1f5f9';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -13);
    ctx.lineTo(8, 0);
    ctx.lineTo(-6, 13);
    ctx.stroke();
  } else if (kind === 'create') {
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.roundRect(-4, -20, 8, 40, 4);
    ctx.roundRect(-20, -4, 40, 8, 4);
    ctx.fill();
  } else if (kind === 'join') {
    // 3D Entry Portal Shield + Arrow
    const g = ctx.createLinearGradient(-18, -18, 18, 18);
    g.addColorStop(0, active ? '#6ee7b7' : '#e0f2fe');
    g.addColorStop(1, active ? '#10b981' : '#38bdf8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(2, -6);
    ctx.lineTo(2, -16);
    ctx.lineTo(22, 0);
    ctx.lineTo(2, 16);
    ctx.lineTo(2, 6);
    ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'fan-rally') {
    const horn = ctx.createLinearGradient(-22, -18, 18, 18);
    horn.addColorStop(0, '#ffffff');
    horn.addColorStop(1, '#34d399');
    ctx.fillStyle = horn;
    ctx.beginPath();
    ctx.moveTo(-22, -7);
    ctx.lineTo(-9, -7);
    ctx.lineTo(15, -21);
    ctx.lineTo(15, 21);
    ctx.lineTo(-9, 7);
    ctx.lineTo(-22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(19, 0, 8, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
  } else if (kind === 'like') {
    const heart = ctx.createLinearGradient(-20, -18, 20, 22);
    heart.addColorStop(0, active ? '#fff1f2' : '#fecdd3');
    heart.addColorStop(1, active ? '#f43f5e' : '#be123c');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.bezierCurveTo(-24, 6, -24, -17, -10, -19);
    ctx.bezierCurveTo(-4, -20, -1, -15, 0, -12);
    ctx.bezierCurveTo(1, -15, 4, -20, 10, -19);
    ctx.bezierCurveTo(24, -17, 24, 6, 0, 22);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'odds') {
    const left = ctx.createLinearGradient(-22, -24, 22, 24);
    left.addColorStop(0, '#fef08a');
    left.addColorStop(1, '#d97706');
    ctx.fillStyle = left;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(23, 0);
    ctx.lineTo(0, 25);
    ctx.lineTo(-23, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.78)';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(23, 0);
    ctx.lineTo(0, 25);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'confirm') {
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 2);
    ctx.lineTo(-4, 14);
    ctx.lineTo(18, -12);
    ctx.stroke();
  }

  ctx.restore();

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export function getStakeChipArt(amount: number, active: boolean): string {
  const key = `chip:${amount}:${active ? '1' : '0'}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(120, 64);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  drawGlassBase(
    ctx,
    120,
    64,
    active ? '#3b2406' : '#0f172a',
    '#050811',
    active ? '#fbbf24' : '#38bdf8',
    active
  );

  // Coin rim graphic + crisp numeric token rendered onto canvas image
  ctx.strokeStyle = active ? '#fbbf24' : 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(4, 4, 112, 56, 14);
  ctx.stroke();

  const label = amount >= 1000 ? `${amount / 1000}K` : String(amount);
  ctx.fillStyle = active ? '#fef3c7' : '#e2e8f0';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 60, 33);

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}

export function getTeamCrestArt(tag: string, primaryHex: string, secondaryHex: string): string {
  const key = `crest:${tag}:${primaryHex}:${secondaryHex}`;
  const cached = artCache.get(key);
  if (cached) return cached;

  const setup = makeCanvas(80, 80);
  if (!setup) return '';
  const [canvas, ctx] = setup;

  const grad = ctx.createLinearGradient(10, 8, 70, 72);
  grad.addColorStop(0, primaryHex);
  grad.addColorStop(1, secondaryHex);

  ctx.fillStyle = '#090e1a';
  ctx.beginPath();
  ctx.moveTo(40, 6);
  ctx.lineTo(70, 18);
  ctx.lineTo(64, 54);
  ctx.lineTo(40, 74);
  ctx.lineTo(16, 54);
  ctx.lineTo(10, 18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 18px "Oxanium", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag.slice(0, 3).toUpperCase(), 40, 41);

  const url = canvas.toDataURL('image/png');
  artCache.set(key, url);
  return url;
}
