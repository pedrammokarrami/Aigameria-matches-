import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type UIEvent,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CompetitionsArenaHost } from './components/competitions/CompetitionsArenaHost';
import { GameMatchMiniCard } from './components/competitions/WorldMatchCards';
import { MobileHeader } from './components/layout/MobileHeader';
import { ExternalRepoModuleHost } from './components/modules/ExternalRepoModuleHost';
import { FloatingPortalsDock, type PortalTarget } from './components/portals/FloatingPortalsDock';
import { GameChatRepoHost } from './components/social/GameChatRepoHost';
import { HolographicBackdropStage } from './components/stage/HolographicBackdropStage';
import { ArenaIcon } from './components/ui/ArenaIcons';
import {
  AaaButton,
  DisciplineEmblem,
  SectionHeading,
  StatusPill,
  TeamCrest,
} from './components/ui/ArenaUI';
import { WorldSignature } from './components/worlds/WorldBackdrop';
import { WORLD_ORDER, worldFor } from './utils/disciplineWorlds';
import {
  BackKeycap,
  LiveVoiceKeycap,
  MediaVisionKeycap,
  ModuleEmblemIcon,
} from './components/ui/TactileKeycaps';
import { LiveVoiceHologramHost } from './components/voice/LiveVoiceHologramHost';
import { fetchArenaBundle } from './services/competitionsService';
import { analyzeGameMediaClientSide } from './services/localVisionAgent';
import type { CompetitionMatch, GameDiscipline, MajorTournament } from './types/competitions';
import {
  DISCIPLINE_THEMES,
  findFeaturedMatch,
  formatCountdown,
  matchesForStatusFilter,
  rankHeroMajors,
  sortMatches,
  totalFanbase,
  worldProgressLabel,
} from './utils/competitionsLogic';
import { getArenaBackdropUrl } from './utils/arenaBackdrops';
import {
  initPsAudioUnlock,
  playPsBack,
  playPsNavigate,
  playPsPortalWhoosh,
  playPsSelect,
} from './utils/psMenuAudio';
import {
  BACKDROP_SCENES,
  buildStep2Suggestions,
  selectBackdropForQuery,
  type RepoModuleId,
  type VisionScenePayload,
} from './utils/visionLogic';

type ActiveRepoModule = Exclude<RepoModuleId, 'CompetitionsArena'>;

export default function App() {
  const reduced = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState('');
  // The command modules' own filter: the header names a field to type into, so
  // there is one, and the cards show only the modules it matches.
  const [moduleQuery, setModuleQuery] = useState('');
  const [visionPayload, setVisionPayload] = useState<VisionScenePayload | null>(null);
  const [visionProgress, setVisionProgress] = useState<string | null>(null);
  const [visionError, setVisionError] = useState<string | null>(null);

  const [activeModule, setActiveModule] = useState<ActiveRepoModule | null>(null);
  const [moduleExpanded, setModuleExpanded] = useState(false);

  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);

  const [activePortal, setActivePortal] = useState<PortalTarget | null>(null);
  const [portalClosing, setPortalClosing] = useState(false);
  const [portalOrigin, setPortalOrigin] = useState({ x: 52, y: 760 });
  const [arenaLaunch, setArenaLaunch] = useState<{
    matchId: string | null;
    discipline: GameDiscipline | null;
  }>({ matchId: null, discipline: null });

  const [arenaBackdropOverride, setArenaBackdropOverride] = useState<{
    index: number;
    accentHex: string;
  } | null>(null);

  const [deckMatches, setDeckMatches] = useState<CompetitionMatch[]>([]);
  const [deckMajors, setDeckMajors] = useState<MajorTournament[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastTypeSoundRef = useRef<number>(0);
  const lastDeckScrollRef = useRef(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const handleDeckScroll = (event: UIEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const y = el.scrollTop;
    const dy = y - lastDeckScrollRef.current;
    if (Math.abs(dy) < 12) return;
    const atBottom = y + el.clientHeight >= el.scrollHeight - 72;
    setDockCollapsed(dy > 0 && !atBottom && y > 60);
    lastDeckScrollRef.current = y;
  };

  useEffect(() => initPsAudioUnlock(), []);

  useEffect(() => {
    let alive = true;
    void fetchArenaBundle().then((bundle) => {
      if (!alive) return;
      setDeckMatches(bundle.matches);
      setDeckMajors(bundle.tournaments);
    });
    return () => {
      alive = false;
    };
  }, []);

  const querySceneIndex = useMemo(() => selectBackdropForQuery(searchQuery), [searchQuery]);
  const activeSceneIndex =
    activePortal === 'competitions-arena' && arenaBackdropOverride
      ? arenaBackdropOverride.index
      : querySceneIndex;
  const activeAccentHex =
    activePortal === 'competitions-arena' && arenaBackdropOverride
      ? arenaBackdropOverride.accentHex
      : (BACKDROP_SCENES[activeSceneIndex]?.accentHex ?? '#58d8ff');

  const hasSearchOrVision = searchQuery.trim().length > 0 || visionPayload !== null;
  const suggestions = useMemo(
    () => buildStep2Suggestions(searchQuery, visionPayload !== null),
    [searchQuery, visionPayload]
  );

  // The modules the filter matches, by the module's own title and subtitle.
  const filteredModules = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    const cards = buildStep2Suggestions(moduleQuery.trim(), visionPayload !== null);
    return q ? cards.filter((card) => `${card.title} ${card.subtitle}`.toLowerCase().includes(q)) : cards;
  }, [moduleQuery, visionPayload]);

  const liveMatches = useMemo(
    () => matchesForStatusFilter(deckMatches, 'live'),
    [deckMatches]
  );
  const featuredMatch = useMemo(() => findFeaturedMatch(liveMatches), [liveMatches]);
  const liveCount = liveMatches.length;

  // Live and upcoming matches come first; finished ones fill the rest of the
  // row. Dropping every COMPLETED match left an arena whose only match was
  // finished looking empty although the API had answered with it.
  const railMatches = useMemo(() => {
    const running = sortMatches(
      deckMatches.filter((m) => m.status !== 'COMPLETED'),
      'status'
    );
    const finished = sortMatches(
      deckMatches.filter((m) => m.status === 'COMPLETED'),
      'status'
    );
    return [...running, ...finished].slice(0, 8);
  }, [deckMatches]);

  const topMajors = useMemo(() => rankHeroMajors(deckMajors).slice(0, 3), [deckMajors]);

  /* ------------------------------------------------------------- handlers */

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (activeModule) {
      setActiveModule(null);
      setModuleExpanded(false);
    }
    const now = performance.now();
    if (now - lastTypeSoundRef.current > 90) {
      lastTypeSoundRef.current = now;
      playPsNavigate();
    }
  };

  const handleResetToStep1 = () => {
    playPsBack();
    setSearchQuery('');
    setVisionPayload(null);
    setVisionError(null);
    setActiveModule(null);
    setModuleExpanded(false);
  };

  const handleTriggerMediaScan = () => {
    playPsSelect();
    fileInputRef.current?.click();
  };

  const handleMediaFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setVisionError(null);
    setVisionProgress('Initializing client-side vision...');
    setActiveModule(null);

    try {
      const payload = await analyzeGameMediaClientSide(file, (stage) => {
        setVisionProgress(stage);
      });
      setVisionPayload(payload);
      setVisionProgress(null);
      playPsSelect();
    } catch (err) {
      setVisionProgress(null);
      setVisionError(err instanceof Error ? err.message : 'Unable to analyze media file.');
      playPsBack();
    }
  };

  const handleOpenLiveVoice = () => {
    playPsPortalWhoosh();
    setLiveVoiceOpen(true);
  };

  const openPortalAt = useCallback(
    (target: PortalTarget, origin: { x: number; y: number }) => {
      playPsPortalWhoosh();
      setPortalOrigin(origin);
      setPortalClosing(false);
      setActivePortal(target);
    },
    []
  );

  const handleOpenArena = useCallback(
    (opts?: { matchId?: string | null; discipline?: GameDiscipline | null }) => {
      setArenaLaunch({
        matchId: opts?.matchId ?? null,
        discipline: opts?.discipline ?? null,
      });
      openPortalAt('competitions-arena', {
        x: Math.round(window.innerWidth * 0.5),
        y: Math.round(window.innerHeight * 0.65),
      });
    },
    [openPortalAt]
  );

  const handleExitPortal = useCallback(() => {
    playPsPortalWhoosh();
    setPortalClosing(true);
    window.setTimeout(() => {
      setActivePortal(null);
      setPortalClosing(false);
      setArenaBackdropOverride(null);
      setArenaLaunch({ matchId: null, discipline: null });
    }, 820);
  }, []);

  const handleArenaThemeChange = useCallback((index: number, accentHex: string) => {
    setArenaBackdropOverride({ index, accentHex });
  }, []);

  const handleSelectSuggestion = (id: RepoModuleId) => {
    if (id === 'CompetitionsArena') {
      handleOpenArena();
      return;
    }
    playPsSelect();
    setActiveModule(id);
  };

  const handleOpenMatch = useCallback(
    (match: CompetitionMatch) => {
      playPsSelect();
      handleOpenArena({ matchId: match.id, discipline: match.discipline });
    },
    [handleOpenArena]
  );

  /* ------------------------------------------------------------------ view */

  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden overflow-x-hidden"
      style={
        {
          '--accent': activeAccentHex,
          '--accent-soft': `${activeAccentHex}24`,
          '--accent-line': `${activeAccentHex}6b`,
          '--accent-glow': `${activeAccentHex}8c`,
        } as CSSProperties
      }
    >
      <HolographicBackdropStage
        sceneIndex={activeSceneIndex}
        accentHex={activeAccentHex}
        active={!activePortal && !liveVoiceOpen}
      />

      {!activePortal && !liveVoiceOpen ? (
        <MobileHeader liveCount={liveCount} onOpenArena={() => handleOpenArena()} />
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        className="sr-only"
        aria-label="Upload game screenshot or gameplay video"
        onChange={handleMediaFileSelected}
      />

      {!activePortal && !liveVoiceOpen ? (
        <main
          onScroll={handleDeckScroll}
          className="arena-scroll relative z-10 min-h-0 flex-1 overflow-y-auto px-3 pt-3 pb-32 sm:px-5"
        >
          <div className="mx-auto w-full max-w-5xl space-y-4">
            {/* ---------------------------------------------- command bar */}
            <section
              aria-label="Command bar"
              className="panel relative overflow-hidden rounded-[16px] p-2.5"
            >
              <div className="flex items-center gap-2">
                {hasSearchOrVision ? (
                  <div className="shrink-0">
                    <BackKeycap onClick={handleResetToStep1} data-testid="search-back-btn" />
                  </div>
                ) : null}

                <div className="relative min-w-0 flex-1">
                  <label htmlFor="aigameria-search" className="sr-only">
                    Search game, boss or match
                  </label>
                  <ArenaIcon
                    name="search"
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="aigameria-search"
                    data-testid="main-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search game, boss or match..."
                    autoComplete="off"
                    className="h-11 w-full rounded-xl border border-white/12 bg-black/45 pl-9 pr-3 text-[15px] leading-normal text-slate-100 placeholder:text-slate-400 focus:border-white/35 focus:outline-none"
                  />
                </div>

                <MediaVisionKeycap onClick={handleTriggerMediaScan} data-testid="media-vision-btn" />
                <LiveVoiceKeycap onClick={handleOpenLiveVoice} data-testid="live-voice-btn" />
              </div>

              {visionProgress ? (
                <div
                  role="status"
                  className="mt-2 flex items-center gap-2 rounded-[10px] border border-cyan-400/30 bg-cyan-500/[0.07] px-3 py-2"
                >
                  <span className="live-dot" aria-hidden="true" />
                  <span className="font-mono-tabular text-[10.5px] text-cyan-200">
                    {visionProgress}
                  </span>
                </div>
              ) : null}

              {visionError ? (
                <div
                  role="alert"
                  className="mt-2 rounded-[10px] border border-rose-400/35 bg-rose-500/[0.08] px-3 py-2 text-[11px] text-rose-300"
                >
                  {visionError}
                </div>
              ) : null}

              {visionPayload && !visionProgress ? (
                <div
                  data-testid="vision-scene-summary"
                  className="mt-2 space-y-1 rounded-[10px] border border-cyan-400/25 bg-black/35 px-3 py-2"
                >
                  <p className="font-mono-tabular text-[9.5px] uppercase tracking-[0.1em] text-cyan-300">
                    {visionPayload.engineMode === 'low-memory-ocr'
                      ? 'Client vision · low-memory OCR'
                      : 'Client vision · OCR + Florence-2'}{' '}
                    · {visionPayload.keyframeCount} frame(s)
                  </p>
                  <p className="line-clamp-2 text-[11px] text-slate-300">{visionPayload.summary}</p>
                </div>
              ) : null}
            </section>

            {/* --------------------------------------- search result / decks */}
            {hasSearchOrVision && !activeModule ? (
              <section
                aria-label="Module Options"
                data-testid="step2-suggestion-grid"
                className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4"
              >
                {suggestions.map((card, index) => (
                  <motion.div
                    key={card.id}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      data-testid={`suggestion-card-${card.id}`}
                      aria-label={card.title}
                      onClick={() => handleSelectSuggestion(card.id)}
                      style={{ '--accent': card.accentHex } as CSSProperties}
                      className="panel group relative flex w-full flex-col items-center gap-2 overflow-hidden rounded-[14px] px-2 py-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-40"
                        style={{
                          background: `radial-gradient(60% 100% at 50% 0%, ${card.accentHex}40, transparent 70%)`,
                        }}
                      />
                      <ModuleEmblemIcon moduleId={card.id} />
                      <span className="font-display relative text-center text-[11.5px] font-bold leading-tight text-slate-100">
                        {card.title}
                      </span>
                      <span className="relative line-clamp-1 text-center text-[10px] text-slate-400">
                        {card.subtitle}
                      </span>
                    </button>
                  </motion.div>
                ))}
              </section>
            ) : null}

            {activeModule ? (
              <div className="pt-1">
                <ExternalRepoModuleHost
                  repoName={activeModule}
                  expanded={moduleExpanded}
                  onToggleExpand={() => setModuleExpanded((prev) => !prev)}
                  onBack={() => {
                    setActiveModule(null);
                    setModuleExpanded(false);
                  }}
                  searchQuery={searchQuery}
                  visionPayload={visionPayload}
                />
              </div>
            ) : null}

            {!hasSearchOrVision && !activeModule ? (
              <>
                {featuredMatch ? (
                  <DeckHero
                    match={featuredMatch}
                    onOpen={() => handleOpenMatch(featuredMatch)}
                    onEnterArena={() => handleOpenArena({ discipline: featuredMatch.discipline })}
                  />
                ) : null}

                <section aria-label="Game worlds" className="space-y-2">
                  <SectionHeading
                    eyebrow="Enter a world"
                    title="Pick your arena"
                    accent={activeAccentHex}
                    right={
                      <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                        5 worlds
                      </span>
                    }
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {WORLD_ORDER.map((id) => {
                      const w = worldFor(id);
                      const info = DISCIPLINE_THEMES[id];
                      const live = deckMatches.filter(
                        (m) => m.discipline === id && (m.status === 'LIVE' || m.status === 'FINALS')
                      ).length;
                      return (
                        <button
                          key={id}
                          type="button"
                          data-testid={`world-stage-${id}`}
                          aria-label={`Enter the ${info.label} world`}
                          onClick={() => handleOpenArena({ discipline: id })}
                          style={
                            {
                              ...{ '--accent': w.accent, '--world-panel-from': w.panelFrom, '--world-panel-to': w.panelTo },
                            } as CSSProperties
                          }
                          className="stage-tile bg-[linear-gradient(170deg,var(--world-panel-from),var(--world-panel-to))] p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-[0.28]"
                            style={{
                              backgroundImage: `url(${getArenaBackdropUrl(id)})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              maskImage: 'linear-gradient(180deg, #000, transparent 88%)',
                              WebkitMaskImage: 'linear-gradient(180deg, #000, transparent 88%)',
                            }}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-12"
                            style={{ background: `linear-gradient(180deg, ${w.accent}33, transparent)` }}
                          />
                          <span className="relative flex items-start justify-between">
                            <span style={{ color: w.accent }}>
                              <DisciplineEmblem discipline={id} size={24} />
                            </span>
                            {live > 0 ? (
                              <span className="pill pill-live">{live}</span>
                            ) : (
                              <span className="font-mono-tabular text-[8px] uppercase tracking-[0.12em] text-slate-500">
                                {worldProgressLabel(deckMatches, id)}
                              </span>
                            )}
                          </span>
                          <span className="relative mt-7 block">
                            <span
                              className="t-stencil block text-[8px]"
                              style={{ color: w.accent }}
                            >
                              {w.codename}
                            </span>
                            <span className="font-display mt-0.5 block truncate text-[12px] font-bold text-white">
                              {info.label}
                            </span>
                            <span className="mt-0.5 block truncate text-[9px] text-slate-400">
                              {w.nativeLabel}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section aria-label="Live and upcoming matches" className="space-y-2">
                  <SectionHeading
                    eyebrow="Match Center"
                    title="Live and upcoming"
                    accent={activeAccentHex}
                    right={
                      <AaaButton
                        variant="quiet"
                        size="sm"
                        icon="arrowRight"
                        accent={activeAccentHex}
                        onClick={() => handleOpenArena()}
                        data-testid="deck-open-arena"
                      >
                        All matches
                      </AaaButton>
                    }
                  />
                  <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-3 pb-1 sm:-mx-5 sm:px-5">
                    {railMatches.map((match) => (
                      <GameMatchMiniCard
                        key={match.id}
                        match={match}
                        onInspect={handleOpenMatch}
                      />
                    ))}
                  </div>
                  {railMatches.length === 0 ? (
                    <div className="panel-flat rounded-[12px] px-3 py-4 text-center">
                      <p className="text-[11.5px] text-slate-300">No matches yet</p>
                      <p className="mt-0.5 text-[10.5px] text-slate-500">
                        Matches appear here as soon as one is scheduled.
                      </p>
                      <AaaButton
                        variant="ghost"
                        size="sm"
                        icon="activity"
                        accent={activeAccentHex}
                        className="mt-2"
                        onClick={() => handleOpenArena()}
                      >
                        Open match center
                      </AaaButton>
                    </div>
                  ) : null}
                </section>

                <section aria-label="World majors" className="space-y-2">
                  <SectionHeading
                    eyebrow="Tournaments"
                    title="World majors in play"
                    accent={activeAccentHex}
                  />
                  {topMajors.length === 0 ? (
                    <div className="panel-flat rounded-[12px] px-3 py-4 text-center">
                      <p className="text-[11.5px] text-slate-300">No majors scheduled yet</p>
                      <p className="mt-0.5 text-[10.5px] text-slate-500">
                        Tournament stages appear here once a major is announced.
                      </p>
                    </div>
                  ) : null}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {topMajors.map((major) => {
                      const theme = DISCIPLINE_THEMES[major.discipline];
                      return (
                        <button
                          key={major.id}
                          type="button"
                          onClick={() => handleOpenArena({ discipline: major.discipline })}
                          style={{ '--accent': theme.accentHex } as CSSProperties}
                          className="panel group relative overflow-hidden rounded-[14px] p-3 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 opacity-[0.16] transition-opacity duration-500 group-hover:opacity-30"
                            style={{
                              backgroundImage: `url(${getArenaBackdropUrl(major.discipline)})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          />
                          <div className="relative flex items-center justify-between">
                            <span style={{ color: theme.accentHex }}>
                              <DisciplineEmblem discipline={major.discipline} size={22} />
                            </span>
                            <StatusPill status={major.status} />
                          </div>
                          <p className="font-display relative mt-3 truncate text-[12px] font-bold text-slate-100">
                            {major.name}
                          </p>
                          <p className="relative truncate text-[10px] text-slate-400">
                            {major.region}
                          </p>
                          <div className="relative mt-2 flex items-end justify-between">
                            <span className="font-mono-tabular text-[11px] font-bold text-emerald-300">
                              {major.prizePool}
                            </span>
                            <span className="font-mono-tabular text-[9.5px] text-slate-500">
                              {formatCountdown(major.startsAt)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section aria-label="Command modules" className="space-y-2">
                  <SectionHeading
                    eyebrow="Modules"
                    title="Command modules"
                    accent={activeAccentHex}
                    right={
                      <span className="flex items-center gap-2">
                        <label className="sr-only" htmlFor="arena-module-filter">
                          Type to filter the command modules
                        </label>
                        <input
                          id="arena-module-filter"
                          type="search"
                          value={moduleQuery}
                          onChange={(event) => setModuleQuery(event.target.value)}
                          placeholder="Type to filter"
                          autoComplete="off"
                          spellCheck={false}
                          className="w-36 rounded-lg border border-white/10 bg-black/40 px-2 py-1 font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-slate-200 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        />
                      </span>
                    }
                  />
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {filteredModules.map((card) => (
                      <button
                        key={`module-${card.id}`}
                        type="button"
                        onClick={() => handleSelectSuggestion(card.id)}
                        style={{ '--accent': card.accentHex } as CSSProperties}
                        className="panel group flex items-center gap-2.5 rounded-[13px] p-2.5 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                      >
                        <span className="shrink-0">
                          <ModuleEmblemIcon moduleId={card.id} />
                        </span>
                        <span className="min-w-0">
                          <span className="font-display line-clamp-2 block text-[11px] font-bold leading-tight text-slate-100">
                            {card.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[9.5px] text-slate-500">
                            {card.subtitle}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {filteredModules.length === 0 ? (
                    <p className="px-1 text-[11px] leading-relaxed text-slate-400">
                      No module matches “{moduleQuery.trim()}”. Clear the filter to see them all.
                    </p>
                  ) : null}
                </section>
              </>
            ) : null}
          </div>
        </main>
      ) : null}

      {!activePortal && !liveVoiceOpen ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-t from-[#04070e] via-[#04070e]/85 to-transparent"
        />
      ) : null}

      {!activePortal && !liveVoiceOpen ? (
        <FloatingPortalsDock onOpenPortal={openPortalAt} collapsed={dockCollapsed} />
      ) : null}

      {activePortal === 'social-world' ? (
        <GameChatRepoHost
          origin={portalOrigin}
          closing={portalClosing}
          onExit={handleExitPortal}
        />
      ) : null}

      {activePortal === 'competitions-arena' ? (
        <CompetitionsArenaHost
          origin={portalOrigin}
          closing={portalClosing}
          onExit={handleExitPortal}
          onThemeChange={handleArenaThemeChange}
          initialMatchId={arenaLaunch.matchId}
          initialDiscipline={arenaLaunch.discipline}
        />
      ) : null}

      {liveVoiceOpen ? <LiveVoiceHologramHost onClose={() => setLiveVoiceOpen(false)} /> : null}
    </div>
  );
}

function DeckHero({
  match,
  onOpen,
  onEnterArena,
}: {
  match: CompetitionMatch;
  onOpen: () => void;
  onEnterArena: () => void;
}) {
  const theme = DISCIPLINE_THEMES[match.discipline];
  const accent = theme.accentHex;

  return (
    <section
      aria-label="Featured live match"
      style={{ '--accent': accent, '--chamfer-size': '22px' } as CSSProperties}
      className="chamfer relative overflow-hidden p-4 sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage: `url(${getArenaBackdropUrl(match.discipline)})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maskImage: 'linear-gradient(115deg, rgba(0,0,0,0.9), transparent 76%)',
          WebkitMaskImage: 'linear-gradient(115deg, rgba(0,0,0,0.9), transparent 76%)',
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 opacity-80">
        <WorldSignature world={worldFor(match.discipline)} intensity={0.8} />
      </div>

      <div className="relative">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill status={match.status} />
          <span className="pill pill-accent">Featured match</span>
          <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.14em] text-slate-400">
            {theme.label} · {match.roundLabel ?? match.formatLabel}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
            <TeamCrest tag={match.sideA.tag} accent={accent} accent2={theme.secondaryHex} size={48} />
            <div className="min-w-0">
              <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[15px]">
                {match.sideA.name}
              </p>
              <p className="font-mono-tabular truncate text-[9.5px] text-slate-400">
                {match.sideA.winRatePct}% win rate
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="font-mono-tabular text-[24px] font-bold leading-none text-slate-50 sm:text-[30px]">
              {match.cs2Meta
                ? `${match.cs2Meta.scoreA}:${match.cs2Meta.scoreB}`
                : (match.fcMeta?.matchPhase?.split('·').pop()?.trim().replace(/\s/g, '') ?? 'VS')}
            </span>
            <span className="font-mono-tabular mt-1.5 rounded-md border border-white/10 bg-black/45 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-slate-400">
              {totalFanbase(match).toLocaleString()} backers
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row-reverse sm:text-right">
            <TeamCrest
              tag={match.sideB.tag}
              accent={theme.secondaryHex}
              accent2={accent}
              size={48}
            />
            <div className="min-w-0">
              <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[15px]">
                {match.sideB.name}
              </p>
              <p className="font-mono-tabular truncate text-[9.5px] text-slate-400">
                {match.sideB.winRatePct}% win rate
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AaaButton variant="primary" size="md" icon="play" accent={accent} onClick={onOpen}>
            Open match
          </AaaButton>
          <AaaButton variant="secondary" size="md" icon="trophy" accent={accent} onClick={onEnterArena}>
            Enter arena
          </AaaButton>
          <span className="font-mono-tabular ml-auto hidden text-[10px] text-slate-500 sm:inline">
            Pool {match.predictionOdds.totalPoolVolume.toLocaleString()} PTS
          </span>
        </div>
      </div>
    </section>
  );
}
