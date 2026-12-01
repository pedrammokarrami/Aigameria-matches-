export interface BackdropScene {
  id: string;
  url: string;
  accentHex: string;
}

export const BACKDROP_SCENES: BackdropScene[] = [
  {
    id: 'nexus',
    url: '/src/assets/images/backdrop_nexus_obsidian_1796122891198.jpg',
    accentHex: '#38bdf8',
  },
  {
    id: 'tactical',
    url: '/src/assets/images/backdrop_tactical_arena_1796122891013.jpg',
    accentHex: '#06b6d4',
  },
  {
    id: 'stadium',
    url: '/src/assets/images/backdrop_stadium_pitch_1796122891822.jpg',
    accentHex: '#10b981',
  },
  {
    id: 'arcane',
    url: '/src/assets/images/backdrop_arcane_sanctum_1796122894604.jpg',
    accentHex: '#eab308',
  },
  {
    id: 'dojo',
    url: '/src/assets/images/backdrop_versus_dojo_1796122893496.jpg',
    accentHex: '#f59e0b',
  },
];

export function selectBackdropForQuery(query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  if (/(valorant|cs2|csgo|counter|apex|cod|warzone|fps|aim|tactical|shoot|sniper|crosshair|br)/.test(q)) {
    return 1;
  }
  if (/(fc|fifa|football|soccer|nba|rocket|pitch|stadium|goal|sports|club)/.test(q)) {
    return 2;
  }
  if (/(league|lol|dota|moba|rpg|elden|dark souls|boss|build|spell|arcane|raid)/.test(q)) {
    return 3;
  }
  if (/(tekken|street fighter|sf6|mk|mortal|guilty|fight|duel|combo|dojo|1v1|versus)/.test(q)) {
    return 4;
  }
  // Deterministic hash fallback across scenes 1-4 while typing non-empty text
  let sum = 0;
  for (let i = 0; i < q.length; i++) {
    sum += q.charCodeAt(i);
  }
  return (sum % 4) + 1;
}

/**
 * Computes Laplacian variance on a grayscale pixel buffer to detect motion blur.
 */
export function computeLaplacianVariance(
  grayscale: Float32Array | Uint8Array | number[],
  width: number,
  height: number
): number {
  if (width < 3 || height < 3 || grayscale.length < width * height) {
    return 0;
  }
  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const lap =
        grayscale[idx - width] +
        grayscale[idx + width] +
        grayscale[idx - 1] +
        grayscale[idx + 1] -
        4 * grayscale[idx];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }
  if (count === 0) return 0;
  const mean = sum / count;
  return sumSq / count - mean * mean;
}

/**
 * Computes normalized L1 distance between two equal-length histograms (0 = identical, 2 = disjoint).
 */
export function computeHistogramDelta(histA: number[], histB: number[]): number {
  if (histA.length === 0 || histA.length !== histB.length) return 1;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < histA.length; i++) {
    sumA += Math.max(0, histA[i]);
    sumB += Math.max(0, histB[i]);
  }
  if (sumA === 0 && sumB === 0) return 0;
  if (sumA === 0 || sumB === 0) return 1;

  let diff = 0;
  for (let i = 0; i < histA.length; i++) {
    const a = Math.max(0, histA[i]) / sumA;
    const b = Math.max(0, histB[i]) / sumB;
    diff += Math.abs(a - b);
  }
  return diff;
}

export interface VisionDetectionItem {
  label: string;
  bbox: [number, number, number, number];
}

export interface VisionTimelineEvent {
  timestampSec: number;
  caption: string;
  ocrLines: string[];
  detections: VisionDetectionItem[];
}

export interface VisionScenePayload {
  sourceType: 'image' | 'video';
  engineMode: 'florence2-ocr' | 'low-memory-ocr';
  keyframeCount: number;
  summary: string;
  ocrText: string[];
  detections: VisionDetectionItem[];
  timeline: VisionTimelineEvent[];
  capturedAt: string;
}

export function buildScenePayload(params: {
  sourceType: 'image' | 'video';
  engineMode: 'florence2-ocr' | 'low-memory-ocr';
  timeline: VisionTimelineEvent[];
}): VisionScenePayload {
  const uniqueOcr = Array.from(
    new Set(
      params.timeline
        .flatMap((t) => t.ocrLines)
        .map((line) => line.trim())
        .filter(Boolean)
    )
  );
  const allDetections = params.timeline.flatMap((t) => t.detections);
  const summaryParts = params.timeline
    .map((t) => {
      const prefix = params.sourceType === 'video' ? `[${t.timestampSec.toFixed(1)}s] ` : '';
      return `${prefix}${t.caption}`.trim();
    })
    .filter(Boolean);

  return {
    sourceType: params.sourceType,
    engineMode: params.engineMode,
    keyframeCount: params.timeline.length,
    summary:
      summaryParts.join(' | ') ||
      (uniqueOcr.length > 0 ? `HUD Text: ${uniqueOcr.slice(0, 6).join(', ')}` : 'Scene frame scanned.'),
    ocrText: uniqueOcr,
    detections: allDetections,
    timeline: params.timeline,
    capturedAt: new Date().toISOString(),
  };
}

export type RepoModuleId =
  | 'Ai-petros-game-analyz'
  | 'Aipetros--porojectot'
  | 'Petros-gamepad'
  | 'CompetitionsArena';

export interface Step2OptionCard {
  id: RepoModuleId;
  title: string;
  subtitle: string;
  accentHex: string;
  repoUrl?: string;
}

export function buildStep2Suggestions(query: string, hasVisionReport: boolean): Step2OptionCard[] {
  const q = query.trim();
  const contextSuffix = hasVisionReport ? 'Vision Scene Ready' : q ? `"${q.slice(0, 18)}"` : 'Ready';
  return [
    {
      id: 'Ai-petros-game-analyz',
      title: 'Game Telemetry Analyzer',
      subtitle: contextSuffix,
      accentHex: '#06b6d4',
      repoUrl: 'https://github.com/pedrammokarrami/Ai-petros-game-analyz',
    },
    {
      id: 'Aipetros--porojectot',
      title: 'Tactical Match Projector',
      subtitle: 'Live Strategy Module',
      accentHex: '#6366f1',
      repoUrl: 'https://github.com/pedrammokarrami/Aipetros--porojectot',
    },
    {
      id: 'Petros-gamepad',
      title: 'Gamepad Input Lab',
      subtitle: 'Controller Telemetry',
      accentHex: '#10b981',
      repoUrl: 'https://github.com/pedrammokarrami/Petros-gamepad',
    },
    {
      id: 'CompetitionsArena',
      title: 'Global Arena & Matches',
      subtitle: 'Solo 1v1 & Squad Hub',
      accentHex: '#f59e0b',
    },
  ];
}
