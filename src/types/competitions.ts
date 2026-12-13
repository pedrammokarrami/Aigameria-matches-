export type GameDiscipline = 'fc27' | 'cs2' | 'cod' | 'moba' | 'fighting';

export type ArenaBackdropKey = 'landing' | GameDiscipline;

export type CompetitionMode = 'solo' | 'squad';

export type ArenaView = 'landing' | 'game-arena';

export type ArenaDockTab = 'majors' | 'lobbies' | 'activity';

export type TournamentStatus = 'LIVE' | 'UPCOMING' | 'FINALS' | 'COMPLETED';

export type MatchResultWinner = 'A' | 'B' | 'DRAW';

export interface MatchResult {
  scoreA: number;
  scoreB: number;
  winner: MatchResultWinner;
  settledAt: string;
}

export type MatchSortKey = 'status' | 'prize' | 'volume' | 'fanbase' | 'soonest';

export type MatchStatusFilter = 'all' | 'live' | 'upcoming' | 'completed';

export interface DisciplineThemeConfig {
  id: GameDiscipline;
  shortTag: string;
  label: string;
  subtitle: string;
  defaultGameTitle: string;
  accentHex: string;
  secondaryHex: string;
  backdropIndex: number;
  cardVariant:
    | 'fc-scorebug'
    | 'cs2-major-hud'
    | 'cod-lobby'
    | 'moba-draft'
    | 'fighting-versus';
  defaultFormatSolo: string;
  defaultFormatSquad: string;
}

export interface PredictionOddsTelemetry {
  sideAOdds: number;
  sideBOdds: number;
  totalPoolVolume: number;
  currencyUnit: string;
  userBackedSide?: 'A' | 'B' | null;
}

export interface FanSupportState {
  sideAFans: number;
  sideBFans: number;
  userSupportedSide?: 'A' | 'B' | null;
}

export interface CompetitorEntry {
  id: string;
  name: string;
  tag: string;
  mmrOrRank: string;
  winRatePct: number;
  rosterFilled?: number;
  rosterMax?: number;
}

export interface FcMatchMeta {
  clubCrestA: string;
  clubCrestB: string;
  formationA: string;
  formationB: string;
  divisionLabel: string;
  stadiumName: string;
  matchPhase: string;
}

export interface Cs2MatchMeta {
  mapTag: string;
  modeVariant: string;
  scoreA: number;
  scoreB: number;
  economyAvg: string;
  serverRegion: string;
}

export interface CodMatchMeta {
  ruleset: string;
  squadSizeLabel: string;
  dropZone: string;
  pingMs: number;
  killTarget: string;
}

export interface MobaMatchMeta {
  draftMode: string;
  lanePriority: string;
  patchTag: string;
  pickPhaseA: string;
  pickPhaseB: string;
}

export interface FightingMatchMeta {
  setRule: string;
  styleA: string;
  styleB: string;
  streakA: number;
  streakB: number;
  stageName: string;
}

export interface CompetitionMatch {
  id: string;
  title: string;
  gameTitle: string;
  discipline: GameDiscipline;
  mode: CompetitionMode;
  status: TournamentStatus;
  scheduledAt: string;
  sideA: CompetitorEntry;
  sideB: CompetitorEntry;
  likesCount: number;
  userLiked: boolean;
  userJoined: boolean;
  fanSupport: FanSupportState;
  predictionOdds: PredictionOddsTelemetry;
  formatLabel: string;
  roundLabel?: string;
  stageLabel?: string;
  result?: MatchResult;
  fcMeta?: FcMatchMeta;
  cs2Meta?: Cs2MatchMeta;
  codMeta?: CodMatchMeta;
  mobaMeta?: MobaMatchMeta;
  fightingMeta?: FightingMatchMeta;
}

export interface MajorTournament {
  id: string;
  name: string;
  gameTitle: string;
  discipline: GameDiscipline;
  tier: string;
  status: TournamentStatus;
  startsAt: string;
  prizePool: string;
  region: string;
  registeredCount: number;
  fanCount: number;
  poolVolume: number;
  currencyUnit: string;
}

export interface PredictionSlip {
  id: string;
  matchId: string;
  matchTitle: string;
  discipline: GameDiscipline;
  side: 'A' | 'B';
  sideName: string;
  sideTag: string;
  odds: number;
  stake: number;
  potentialReturn: number;
  placedAt: string;
}

export interface CreateChallengePayload {
  title: string;
  discipline: GameDiscipline;
  mode: CompetitionMode;
  initialPoolStake: number;
  formatLabel?: string;
  /** The player who publishes it: the hub's own session, when one is signed in. */
  userId?: string;
  displayName?: string;
}

export interface CompetitionStreamEvent {
  type:
    | 'MATCH_UPDATED'
    | 'TOURNAMENT_UPDATED'
    | 'LIKES_UPDATED'
    | 'SUPPORT_UPDATED'
    | 'ODDS_UPDATED';
  matchId?: string;
  tournamentId?: string;
  patch: Partial<CompetitionMatch>;
}
