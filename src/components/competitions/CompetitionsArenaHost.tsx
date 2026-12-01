import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchArenaBundle,
  publishQuickChallenge,
  sendFanRally,
  sendJoinToggle,
  sendLikeToggle,
  sendPrediction,
  subscribeArenaStream,
} from '../../services/competitionsService';
import type {
  ArenaBackdropKey,
  ArenaDockTab,
  ArenaView,
  CompetitionMatch,
  CompetitionMode,
  CreateChallengePayload,
  GameDiscipline,
  MajorTournament,
  PredictionSlip,
} from '../../types/competitions';
import {
  computePredictionReturn,
  DISCIPLINE_ORDER,
  DISCIPLINE_THEMES,
  filterMatchesByDisciplineAndMode,
  formatCountdown,
  rankHeroMajors,
  summarizeUserActivity,
  wrapCarouselIndex,
} from '../../utils/competitionsLogic';
import {
  getActionButtonArt,
  getArenaBackdropUrl,
  getDisciplineCardArt,
  getDockButtonArt,
  getModeCardArt,
} from '../../utils/gameArtTextures';
import { playPsBack, playPsNavigate, playPsSelect } from '../../utils/psMenuAudio';
import { LiveOddsBackingSheet, QuickMatchCreatorSheet } from './ArenaModalSheets';
import { GameMatchCard } from './GameMatchCards';

interface CompetitionsArenaHostProps {
  origin: { x: number; y: number };
  closing: boolean;
  onExit: () => void;
  onThemeChange?: (backdropIndex: number, accentHex: string) => void;
}

export function CompetitionsArenaHost({
  origin,
  closing,
  onExit,
  onThemeChange,
}: CompetitionsArenaHostProps) {
  const [view, setView] = useState<ArenaView>('landing');
  const [dockTab, setDockTab] = useState<ArenaDockTab>('majors');
  const [selectedDiscipline, setSelectedDiscipline] = useState<GameDiscipline>('fc27');
  const [mode, setMode] = useState<CompetitionMode>('solo');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const [matches, setMatches] = useState<CompetitionMatch[]>([]);
  const [tournaments, setTournaments] = useState<MajorTournament[]>([]);
  const [slips, setSlips] = useState<PredictionSlip[]>([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // View 3 & View 4 modal sheets
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [submittingCreate, setSubmittingCreate] = useState(false);
  const [oddsSheetMatchId, setOddsSheetMatchId] = useState<string | null>(null);

  const mainScrollRef = useRef<HTMLElement | null>(null);

  const activeBackdropKey: ArenaBackdropKey =
    view === 'game-arena' ? selectedDiscipline : 'landing';
  const backdropUrl = getArenaBackdropUrl(activeBackdropKey);
  const activeTheme = DISCIPLINE_THEMES[selectedDiscipline];

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [view, dockTab, selectedDiscipline, mode]);

  useEffect(() => {
    if (view === 'game-arena') {
      onThemeChange?.(activeTheme.backdropIndex, activeTheme.accentHex);
    } else {
      onThemeChange?.(0, '#38bdf8');
    }
  }, [view, activeTheme.backdropIndex, activeTheme.accentHex, onThemeChange]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchArenaBundle().then((bundle) => {
      if (!active) return;
      setMatches(bundle.matches);
      setTournaments(bundle.tournaments);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribeArenaStream((event) => {
      if (!event.matchId) return;
      setMatches((prev) =>
        prev.map((m) => (m.id === event.matchId ? { ...m, ...event.patch } : m))
      );
    });
  }, []);

  const heroMajors = useMemo(() => rankHeroMajors(tournaments), [tournaments]);
  const activeMajor = heroMajors[wrapCarouselIndex(carouselIdx, heroMajors.length)] ?? null;

  const gameArenaMatches = useMemo(
    () => filterMatchesByDisciplineAndMode(matches, selectedDiscipline, mode),
    [matches, selectedDiscipline, mode]
  );

  const openLobbyMatches = useMemo(
    () => filterMatchesByDisciplineAndMode(matches, 'all', mode),
    [matches, mode]
  );

  const activitySummary = useMemo(
    () => summarizeUserActivity(matches, slips),
    [matches, slips]
  );

  const oddsSheetMatch = useMemo(
    () => matches.find((m) => m.id === oddsSheetMatchId) ?? null,
    [matches, oddsSheetMatchId]
  );

  const handleEnterGameArena = (discipline: GameDiscipline) => {
    playPsNavigate();
    setSelectedDiscipline(discipline);
    setView('game-arena');
  };

  const handleHeaderBack = () => {
    playPsBack();
    if (view === 'game-arena') {
      setView('landing');
      return;
    }
    onExit();
  };

  const handleJoinToggle = (matchId: string) => {
    playPsSelect();
    let nextJoined = false;
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        nextJoined = !m.userJoined;
        const delta = nextJoined ? 1 : -1;
        return {
          ...m,
          userJoined: nextJoined,
          sideA:
            m.mode === 'squad' && m.sideA.rosterMax
              ? {
                  ...m.sideA,
                  rosterFilled: Math.max(
                    0,
                    Math.min(m.sideA.rosterMax, (m.sideA.rosterFilled ?? 0) + delta)
                  ),
                }
              : m.sideA,
        };
      })
    );
    void sendJoinToggle(matchId, nextJoined);
  };

  const handleLikeToggle = (matchId: string) => {
    playPsSelect();
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              userLiked: !m.userLiked,
              likesCount: m.likesCount + (m.userLiked ? -1 : 1),
            }
          : m
      )
    );
    void sendLikeToggle(matchId);
  };

  const handleFanRally = (matchId: string, side: 'A' | 'B') => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId || m.fanSupport.userSupportedSide === side) return m;
        return {
          ...m,
          fanSupport: {
            sideAFans: m.fanSupport.sideAFans + (side === 'A' ? 1 : 0),
            sideBFans: m.fanSupport.sideBFans + (side === 'B' ? 1 : 0),
            userSupportedSide: side,
          },
        };
      })
    );
    void sendFanRally(matchId, side);
  };

  const handleConfirmPrediction = (matchId: string, side: 'A' | 'B', stake: number) => {
    const target = matches.find((m) => m.id === matchId);
    if (!target) return;

    const entry = side === 'A' ? target.sideA : target.sideB;
    const odds =
      side === 'A' ? target.predictionOdds.sideAOdds : target.predictionOdds.sideBOdds;

    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              predictionOdds: {
                ...m.predictionOdds,
                totalPoolVolume: m.predictionOdds.totalPoolVolume + stake,
                userBackedSide: side,
              },
            }
          : m
      )
    );

    const slip: PredictionSlip = {
      id: `slip-${Date.now()}`,
      matchId: target.id,
      matchTitle: target.title,
      discipline: target.discipline,
      side,
      sideName: entry.name,
      sideTag: entry.tag,
      odds,
      stake,
      potentialReturn: computePredictionReturn(stake, odds),
      placedAt: new Date().toISOString(),
    };
    setSlips((prev) => [slip, ...prev]);
    void sendPrediction(matchId, side, stake);
  };

  const handleCreateSubmit = async (payload: CreateChallengePayload) => {
    setSubmittingCreate(true);
    const res = await publishQuickChallenge(payload);
    setSubmittingCreate(false);
    if (!res.ok || !res.match) return;

    setMatches((prev) => [res.match!, ...prev]);
    setSelectedDiscipline(payload.discipline);
    setMode(payload.mode);
    setShowCreateSheet(false);
    setView('game-arena');
  };

  return (
    <section
      aria-label="Global Competitions and Esports Arena"
      data-testid="competitions-arena-host"
      data-arena-view={view}
      data-arena-discipline={view === 'game-arena' ? selectedDiscipline : 'landing'}
      style={
        {
          '--portal-x': `${origin.x}px`,
          '--portal-y': `${origin.y}px`,
        } as React.CSSProperties
      }
      className={`fixed inset-0 z-50 h-[100dvh] w-full bg-[#050811] flex flex-col overflow-hidden ${closing ? 'portal-warp-exit' : 'portal-warp-enter'}`}
    >
      {/* Full-Bleed Photorealistic Arena Backdrop with Cross-Fade */}
      <img
        key={activeBackdropKey}
        src={backdropUrl}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040710]/78 via-[#040710]/48 to-[#040710]/90"
      />

      {/* Minimal Apple iOS 27 Top Spatial Header */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 pt-safe pb-3 shrink-0">
        <button
          type="button"
          data-testid={view === 'game-arena' ? 'arena-back-to-landing' : 'exit-competitions-portal'}
          aria-label={view === 'game-arena' ? 'Back to Arena Landing' : 'Exit Competitions Arena'}
          title={view === 'game-arena' ? 'Back to Arena' : 'Exit Arena'}
          onClick={handleHeaderBack}
          className="w-11 h-11 rounded-2xl border-[0.5px] border-white/20 bg-slate-950/60 backdrop-blur-2xl p-0.5 cursor-pointer shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <img
            src={getActionButtonArt('back')}
            alt=""
            className="w-full h-full rounded-[14px] object-cover pointer-events-none"
          />
        </button>

        <div className="text-center min-w-0">
          <h1 className="font-display text-sm sm:text-base font-bold tracking-wide text-slate-100 truncate">
            {view === 'landing' ? 'Aigameria Arena' : activeTheme.label}
          </h1>
          <p className="text-[11px] text-slate-300/85 truncate">
            {view === 'landing'
              ? dockTab === 'majors'
                ? 'World Majors & Disciplines'
                : dockTab === 'lobbies'
                  ? 'Live Open Lobbies'
                  : 'My Arena Activity'
              : `${activeTheme.subtitle} · ${mode === 'solo' ? '1v1' : 'Squad'}`}
          </p>
        </div>

        <button
          type="button"
          data-testid="quick-create-open-btn"
          aria-label="Open Quick Match Creator"
          title="Quick Match Creator"
          onClick={() => {
            playPsSelect();
            setShowCreateSheet(true);
          }}
          className="w-11 h-11 rounded-2xl border-[0.5px] border-emerald-300/45 bg-slate-950/60 backdrop-blur-2xl p-0.5 cursor-pointer shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <img
            src={getActionButtonArt('create', true)}
            alt=""
            className="w-full h-full rounded-[14px] object-cover pointer-events-none"
          />
        </button>
      </header>

      {/* Main Scrollable Spatial Content */}
      <main
        ref={mainScrollRef}
        className="relative z-10 flex-1 overflow-y-auto arena-scroll px-4 sm:px-6 pb-28"
      >
        <div className="max-w-5xl mx-auto space-y-5 py-2">
          {/* VIEW 1: ARENA LANDING */}
          {view === 'landing' && dockTab === 'majors' && (
            <>
              {/* Hero World Majors Carousel */}
              <section
                aria-label="World Majors Carousel"
                data-testid="world-majors-carousel"
                className="rounded-3xl border-[0.5px] border-white/18 bg-slate-950/55 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_24px_60px_rgba(0,0,0,0.55)] p-4 sm:p-6 space-y-3 sm:space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-amber-300">
                      World Majors Showcase
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-100 mt-0.5">
                      {loading ? 'Loading Major Stage...' : activeMajor?.name ?? 'Global Major'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="carousel-prev-btn"
                      aria-label="Previous World Major"
                      onClick={() => {
                        playPsNavigate();
                        setCarouselIdx((i) => wrapCarouselIndex(i - 1, heroMajors.length));
                      }}
                      className="w-11 h-11 rounded-2xl border-[0.5px] border-white/18 bg-white/[0.04] p-0.5 cursor-pointer transition-transform active:scale-95"
                    >
                      <img
                        src={getActionButtonArt('prev')}
                        alt=""
                        className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                      />
                    </button>
                    <button
                      type="button"
                      data-testid="carousel-next-btn"
                      aria-label="Next World Major"
                      onClick={() => {
                        playPsNavigate();
                        setCarouselIdx((i) => wrapCarouselIndex(i + 1, heroMajors.length));
                      }}
                      className="w-11 h-11 rounded-2xl border-[0.5px] border-white/18 bg-white/[0.04] p-0.5 cursor-pointer transition-transform active:scale-95"
                    >
                      <img
                        src={getActionButtonArt('next')}
                        alt=""
                        className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                      />
                    </button>
                  </div>
                </div>

                {activeMajor && (
                  <div className="rounded-2xl border-[0.5px] border-white/12 bg-white/[0.04] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-0.5 sm:gap-2 text-xs">
                        <span className="font-semibold text-slate-100">
                          {activeMajor.gameTitle}
                        </span>
                        <span className="text-slate-400">
                          <span className="hidden sm:inline">· </span>
                          {activeMajor.tier} · {activeMajor.region}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Prize Pool
                          </p>
                          <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                            {activeMajor.prizePool}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Countdown
                          </p>
                          <p className="font-mono-tabular text-sm font-bold text-slate-100">
                            {formatCountdown(activeMajor.startsAt, nowMs)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Fan Backing
                          </p>
                          <p className="font-mono-tabular text-sm font-bold text-sky-300">
                            {activeMajor.fanCount.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Prediction Pool
                          </p>
                          <p className="font-mono-tabular text-sm font-bold text-amber-300">
                            {activeMajor.poolVolume.toLocaleString()} {activeMajor.currencyUnit}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-xs font-medium text-slate-300">
                        Enter {DISCIPLINE_THEMES[activeMajor.discipline].shortTag} Arena
                      </span>
                      <button
                        type="button"
                        data-testid="carousel-enter-arena-btn"
                        aria-label={`Enter ${activeMajor.gameTitle} Arena`}
                        onClick={() => handleEnterGameArena(activeMajor.discipline)}
                        className="w-11 h-11 rounded-2xl border-[0.5px] border-sky-300/60 bg-sky-500/15 p-0.5 cursor-pointer transition-transform active:scale-95"
                      >
                        <img
                          src={getActionButtonArt('enter', true)}
                          alt=""
                          className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* Carousel Indicators */}
                <div className="flex items-center justify-center gap-1.5 pt-1" aria-hidden="true">
                  {heroMajors.map((maj, idx) => (
                    <span
                      key={maj.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === wrapCarouselIndex(carouselIdx, heroMajors.length)
                          ? 'w-6 bg-white/85'
                          : 'w-1.5 bg-white/25'
                      }`}
                    />
                  ))}
                </div>
              </section>

              {/* Game Discipline Selector Grid */}
              <section
                aria-label="Game Disciplines"
                data-testid="game-discipline-selector"
                className="space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-sm sm:text-base font-bold text-slate-100">
                    Choose Your Arena
                  </h2>
                  <span className="text-xs text-slate-300/80">5 Dedicated Stages</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {DISCIPLINE_ORDER.map((id) => {
                    const info = DISCIPLINE_THEMES[id];
                    const matchCount = matches.filter((m) => m.discipline === id).length;
                    return (
                      <div
                        key={id}
                        className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/55 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_16px_38px_rgba(0,0,0,0.45)] p-3 flex flex-col gap-2.5"
                      >
                        <button
                          type="button"
                          data-testid={`discipline-card-${id}`}
                          aria-label={`Enter ${info.label} Arena`}
                          title={info.label}
                          onClick={() => handleEnterGameArena(id)}
                          className="w-full aspect-[16/10] rounded-2xl border-[0.5px] border-white/20 overflow-hidden cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                        >
                          <img
                            src={getDisciplineCardArt(id, false)}
                            alt=""
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        </button>
                        <div className="px-1">
                          <p className="font-display text-sm font-bold text-slate-100 truncate">
                            {info.label}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {info.subtitle} · {matchCount} Live
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* VIEW 1 DOCK TAB: OPEN LOBBIES */}
          {view === 'landing' && dockTab === 'lobbies' && (
            <section aria-label="All Open Lobbies" data-testid="open-lobbies-view" className="space-y-4">
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                {(['solo', 'squad'] as const).map((m) => (
                  <div key={m} className="flex flex-col items-center gap-1">
                    <button
                      type="button"
                      data-testid={`lobbies-mode-${m}`}
                      aria-label={m === 'solo' ? 'Filter Solo 1v1 Lobbies' : 'Filter Squad Lobbies'}
                      onClick={() => {
                        playPsNavigate();
                        setMode(m);
                      }}
                      className={`w-full h-14 rounded-2xl border-[0.5px] p-0.5 cursor-pointer overflow-hidden transition-all active:scale-95 ${
                        mode === m ? 'border-cyan-300/75' : 'border-white/15 opacity-75'
                      }`}
                    >
                      <img
                        src={getModeCardArt(m, mode === m)}
                        alt=""
                        className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                      />
                    </button>
                    <span className="text-xs font-medium text-slate-200">
                      {m === 'solo' ? 'Solo 1v1' : 'Squads & Clubs'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {openLobbyMatches.map((m) => (
                  <GameMatchCard
                    key={m.id}
                    match={m}
                    onJoinToggle={handleJoinToggle}
                    onLikeToggle={handleLikeToggle}
                    onOpenOddsSheet={(target) => {
                      playPsSelect();
                      setOddsSheetMatchId(target.id);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* VIEW 1 DOCK TAB: MY ACTIVITY */}
          {view === 'landing' && dockTab === 'activity' && (
            <section aria-label="My Arena Activity" data-testid="my-activity-view" className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-4">
                  <p className="text-[11px] text-slate-400">Joined Matches</p>
                  <p className="font-mono-tabular text-xl font-bold text-emerald-300 mt-1">
                    {activitySummary.joinedMatches.length}
                  </p>
                </div>
                <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-4">
                  <p className="text-[11px] text-slate-400">Fan Rallies</p>
                  <p className="font-mono-tabular text-xl font-bold text-sky-300 mt-1">
                    {activitySummary.ralliedCount}
                  </p>
                </div>
                <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-4">
                  <p className="text-[11px] text-slate-400">Total Staked</p>
                  <p className="font-mono-tabular text-xl font-bold text-amber-300 mt-1">
                    {activitySummary.totalStaked.toLocaleString()} PTS
                  </p>
                </div>
                <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-4">
                  <p className="text-[11px] text-slate-400">Potential Return</p>
                  <p className="font-mono-tabular text-xl font-bold text-slate-100 mt-1">
                    {activitySummary.totalPotentialReturn.toLocaleString()} PTS
                  </p>
                </div>
              </div>

              {/* Active Prediction Slips */}
              <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-slate-100">
                  Active Prediction Slips
                </h2>
                {slips.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No prediction slips placed yet. Open any match card to back live odds.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {slips.map((slip) => (
                      <div
                        key={slip.id}
                        className="rounded-2xl border-[0.5px] border-white/12 bg-white/[0.04] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-slate-100 truncate">
                            {slip.matchTitle}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            Backed {slip.sideName} ({slip.sideTag}) · {slip.odds.toFixed(2)}x
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono-tabular text-xs text-amber-300">
                            {slip.stake.toLocaleString()} PTS
                          </p>
                          <p className="font-mono-tabular text-xs font-bold text-emerald-300">
                            → {slip.potentialReturn.toLocaleString()} PTS
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Joined Lobbies */}
              {activitySummary.joinedMatches.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-display text-base font-bold text-slate-100 px-1">
                    Joined Match Lobbies
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {activitySummary.joinedMatches.map((m) => (
                      <GameMatchCard
                        key={m.id}
                        match={m}
                        onJoinToggle={handleJoinToggle}
                        onLikeToggle={handleLikeToggle}
                        onOpenOddsSheet={(target) => {
                          playPsSelect();
                          setOddsSheetMatchId(target.id);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* VIEW 2: DEDICATED GAME ARENA */}
          {view === 'game-arena' && (
            <section
              aria-label={`${activeTheme.label} Arena`}
              data-testid="dedicated-game-arena"
              className="space-y-5"
            >
              {/* Graphical Solo (1v1) vs Squad Mode Cards */}
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                {(['solo', 'squad'] as const).map((m) => {
                  const active = mode === m;
                  return (
                    <div key={m} className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`arena-mode-${m}`}
                        aria-label={m === 'solo' ? 'Select Solo 1v1 Mode' : 'Select Squad Mode'}
                        title={m === 'solo' ? 'Solo 1v1' : 'Squad'}
                        onClick={() => {
                          playPsNavigate();
                          setMode(m);
                        }}
                        className={`w-full h-14 rounded-2xl border-[0.5px] p-0.5 cursor-pointer overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 ${
                          active
                            ? 'border-white/75 shadow-[0_0_24px_rgba(255,255,255,0.18)]'
                            : 'border-white/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={getModeCardArt(m, active)}
                          alt=""
                          className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                        />
                      </button>
                      <span className="text-xs font-medium text-slate-200">
                        {m === 'solo' ? 'Solo 1v1' : 'Squads & Clubs'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {gameArenaMatches.length === 0 ? (
                <div className="rounded-3xl border-[0.5px] border-white/15 bg-slate-950/60 backdrop-blur-2xl p-6 text-center space-y-3">
                  <p className="text-sm text-slate-200">
                    No active {mode === 'solo' ? '1v1' : 'Squad'} matches in {activeTheme.label} yet.
                  </p>
                </div>
              ) : (
                <div
                  className={
                    gameArenaMatches.length === 1
                      ? 'max-w-xl mx-auto'
                      : 'grid grid-cols-1 lg:grid-cols-2 gap-4'
                  }
                >
                  {gameArenaMatches.map((m) => (
                    <GameMatchCard
                      key={m.id}
                      match={m}
                      onJoinToggle={handleJoinToggle}
                      onLikeToggle={handleLikeToggle}
                      onOpenOddsSheet={(target) => {
                        playPsSelect();
                        setOddsSheetMatchId(target.id);
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Apple Floating Bottom Dock (View 1 Landing Navigation) */}
      {view === 'landing' && (
        <nav
          aria-label="Arena Floating Dock"
          data-testid="arena-floating-dock"
          className="fixed bottom-4 inset-x-0 z-20 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-4 sm:gap-5 rounded-3xl border-[0.5px] border-white/20 bg-slate-950/65 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_50px_rgba(0,0,0,0.7)] px-4 py-2">
            {(
              [
                { id: 'majors', label: 'Majors' },
                { id: 'lobbies', label: 'Open Lobbies' },
                { id: 'activity', label: 'My Activity' },
              ] as const
            ).map((tab) => {
              const active = dockTab === tab.id;
              return (
                <div key={tab.id} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    data-testid={`dock-tab-${tab.id}`}
                    aria-label={tab.label}
                    title={tab.label}
                    onClick={() => {
                      playPsNavigate();
                      setDockTab(tab.id);
                    }}
                    className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 ${
                      active
                        ? 'border-white/75 scale-105 shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                        : 'border-white/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={getDockButtonArt(tab.id, active)}
                      alt=""
                      className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                    />
                  </button>
                  <span
                    className={`text-[10px] font-medium ${
                      active ? 'text-slate-100' : 'text-slate-400'
                    }`}
                  >
                    {tab.label}
                  </span>
                </div>
              );
            })}
          </div>
        </nav>
      )}

      {/* VIEW 3: QUICK MATCH CREATOR SHEET */}
      {showCreateSheet && (
        <QuickMatchCreatorSheet
          initialDiscipline={selectedDiscipline}
          initialMode={mode}
          submitting={submittingCreate}
          onClose={() => setShowCreateSheet(false)}
          onSubmit={handleCreateSubmit}
        />
      )}

      {/* VIEW 4: LIVE ODDS & FAN BACKING SHEET */}
      {oddsSheetMatch && (
        <LiveOddsBackingSheet
          match={oddsSheetMatch}
          onClose={() => setOddsSheetMatchId(null)}
          onRallySide={handleFanRally}
          onConfirmPrediction={handleConfirmPrediction}
        />
      )}
    </section>
  );
}
