import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  fetchArenaBundle,
  hubPlayer,
  publishQuickChallenge,
  sendFanRally,
  sendJoinToggle,
  sendLikeToggle,
  sendPrediction,
  subscribeArenaStream,
} from '../../services/competitionsService';
import type {
  ArenaBackdropKey,
  CompetitionMatch,
  CompetitionMode,
  CreateChallengePayload,
  GameDiscipline,
  MajorTournament,
  MatchSortKey,
  MatchStatusFilter,
  PredictionSlip,
} from '../../types/competitions';
import {
  computePredictionReturn,
  countMatchesByStatus,
  DISCIPLINE_ORDER,
  DISCIPLINE_THEMES,
  findFeaturedMatch,
  formatCountdown,
  matchesForStatusFilter,
  rankHeroMajors,
  searchMatches,
  sortMatches,
  summarizeUserActivity,
  totalFanbase,
  wrapCarouselIndex,
  worldProgressLabel,
} from '../../utils/competitionsLogic';
import { getArenaBackdropUrl } from '../../utils/arenaBackdrops';
import { worldFor, worldVars } from '../../utils/disciplineWorlds';
import { playPsBack, playPsNavigate, playPsSelect } from '../../utils/psMenuAudio';
import { ArenaIcon } from '../ui/ArenaIcons';
import {
  AaaButton,
  DisciplineEmblem,
  Meter,
  SectionHeading,
  Segmented,
  StatusPill,
  TeamCrest,
} from '../ui/ArenaUI';
import { WorldBackdrop, WorldSweep } from '../worlds/WorldBackdrop';
import { WorldHero } from '../worlds/WorldHero';
import { LiveOddsBackingSheet, QuickMatchCreatorSheet } from './ArenaModalSheets';
import { GameMatchCard } from './WorldMatchCards';
import { MatchDetailPanel } from './MatchDetailPanel';

type ArenaSection = 'matches' | 'tournaments' | 'activity';
type DisciplineFilter = GameDiscipline | 'all';
type ModeFilter = 'all' | CompetitionMode;

interface CompetitionsArenaHostProps {
  origin: { x: number; y: number };
  closing: boolean;
  onExit: () => void;
  onThemeChange?: (backdropIndex: number, accentHex: string) => void;
  initialMatchId?: string | null;
  initialDiscipline?: GameDiscipline | null;
}

const SORT_OPTIONS: { id: MatchSortKey; label: string }[] = [
  { id: 'status', label: 'Priority' },
  { id: 'volume', label: 'Pool size' },
  { id: 'fanbase', label: 'Fan base' },
  { id: 'soonest', label: 'Soonest' },
  { id: 'prize', label: 'Closest odds' },
];

const STATUS_OPTIONS: { id: MatchStatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Results' },
];

function backdropKeyFor(
  discipline: DisciplineFilter,
  section: ArenaSection,
  initialDiscipline: GameDiscipline | null
): ArenaBackdropKey {
  if (discipline !== 'all') return discipline;
  if (section === 'tournaments' && initialDiscipline) return initialDiscipline;
  return 'landing';
}

export function CompetitionsArenaHost({
  origin,
  closing,
  onExit,
  onThemeChange,
  initialMatchId = null,
  initialDiscipline = null,
}: CompetitionsArenaHostProps) {
  const reduced = useReducedMotion();

  const [section, setSection] = useState<ArenaSection>('matches');
  const [statusFilter, setStatusFilter] = useState<MatchStatusFilter>('all');
  const [disciplineFilter, setDisciplineFilter] = useState<DisciplineFilter>(
    initialDiscipline ?? 'all'
  );
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const [sortKey, setSortKey] = useState<MatchSortKey>('status');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const [carouselIdx, setCarouselIdx] = useState(0);

  const [matches, setMatches] = useState<CompetitionMatch[]>([]);
  // The card moves only after the arena accepted the write, so the match as the
  // screen has it now is read here rather than guessed from a tap.
  const matchesRef = useRef<CompetitionMatch[]>([]);
  const [arenaNotice, setArenaNotice] = useState('');
  useEffect(() => {
    matchesRef.current = matches;
  }, [matches]);
  const [tournaments, setTournaments] = useState<MajorTournament[]>([]);
  const [slips, setSlips] = useState<PredictionSlip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const handleRefresh = useCallback(async () => {
    playPsSelect();
    setRefreshing(true);
    const bundle = await fetchArenaBundle();
    setMatches(bundle.matches);
    setTournaments(bundle.tournaments);
    setLoading(false);
    setRefreshing(false);
  }, []);

  const [detailMatchId, setDetailMatchId] = useState<string | null>(initialMatchId);
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [submittingCreate, setSubmittingCreate] = useState(false);
  const [oddsSheetMatchId, setOddsSheetMatchId] = useState<string | null>(null);

  const mainScrollRef = useRef<HTMLElement | null>(null);
  const lastScrollRef = useRef(0);
  const [dockHidden, setDockHidden] = useState(false);

  const handleMainScroll = () => {
    const el = mainScrollRef.current;
    if (!el) return;
    const y = el.scrollTop;
    const dy = y - lastScrollRef.current;
    if (Math.abs(dy) < 10) return;
    const atBottom = y + el.clientHeight >= el.scrollHeight - 64;
    setDockHidden(dy > 0 && !atBottom && y > 90);
    lastScrollRef.current = y;
  };

  const activeTheme = disciplineFilter === 'all' ? null : DISCIPLINE_THEMES[disciplineFilter];
  const themeBackdropIndex = activeTheme ? activeTheme.backdropIndex : 0;
  const activeBackdropKey = backdropKeyFor(disciplineFilter, section, initialDiscipline);
  const backdropUrl = getArenaBackdropUrl(activeBackdropKey);
  const accent = activeTheme?.accentHex ?? '#58d8ff';
  const secondary = activeTheme?.secondaryHex ?? '#7c9cff';

  const world = worldFor(disciplineFilter);
  const worldStyle = worldVars(world);

  /* plays the light-sweep wipe whenever the player changes game world */
  const [shiftKey, setShiftKey] = useState(0);
  useEffect(() => {
    setShiftKey((key) => key + 1);
  }, [disciplineFilter, section]);

  const worldLiveMatch = useMemo(() => {
    if (disciplineFilter === 'all') return null;
    const pool = matches.filter(
      (m) => m.discipline === disciplineFilter && (m.status === 'LIVE' || m.status === 'FINALS')
    );
    if (pool.length > 0) return pool.reduce((a, b) => (totalFanbase(b) > totalFanbase(a) ? b : a));
    return matches.find((m) => m.discipline === disciplineFilter) ?? null;
  }, [matches, disciplineFilter]);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [section]);

  useEffect(() => {
    onThemeChange?.(themeBackdropIndex, accent);
  }, [themeBackdropIndex, accent, onThemeChange]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void fetchArenaBundle().then((bundle) => {
      if (!alive) return;
      setMatches(bundle.matches);
      setTournaments(bundle.tournaments);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return subscribeArenaStream((event) => {
      if (!event.matchId) return;
      setMatches((prev) => prev.map((m) => (m.id === event.matchId ? { ...m, ...event.patch } : m)));
    });
  }, []);

  const heroMajors = useMemo(() => rankHeroMajors(tournaments), [tournaments]);
  const activeMajor = heroMajors[wrapCarouselIndex(carouselIdx, heroMajors.length)] ?? null;

  const filteredMatches = useMemo(() => {
    let list = matchesForStatusFilter(matches, statusFilter);
    if (disciplineFilter !== 'all') {
      list = list.filter((m) => m.discipline === disciplineFilter);
    }
    if (modeFilter !== 'all') {
      list = list.filter((m) => m.mode === modeFilter);
    }
    list = searchMatches(list, query);
    return sortMatches(list, sortKey);
  }, [matches, statusFilter, disciplineFilter, modeFilter, query, sortKey]);

  const featuredMatch = useMemo(
    () => findFeaturedMatch(matchesForStatusFilter(matches, 'live')),
    [matches]
  );

  const counts = useMemo(() => countMatchesByStatus(matches), [matches]);
  const activitySummary = useMemo(() => summarizeUserActivity(matches, slips), [matches, slips]);

  const detailMatch = useMemo(
    () => matches.find((m) => m.id === detailMatchId) ?? null,
    [matches, detailMatchId]
  );

  const oddsSheetMatch = useMemo(
    () => matches.find((m) => m.id === oddsSheetMatchId) ?? null,
    [matches, oddsSheetMatchId]
  );

  const disciplineCounts = useMemo(() => {
    const map: Record<string, number> = { all: matches.length };
    for (const id of DISCIPLINE_ORDER) {
      map[id] = matches.filter((m) => m.discipline === id).length;
    }
    return map;
  }, [matches]);

  const activeFilters =
    statusFilter !== 'all' ||
    disciplineFilter !== 'all' ||
    modeFilter !== 'all' ||
    query.trim() !== '';

  const resetFilters = useCallback(() => {
    playPsBack();
    setStatusFilter('all');
    setDisciplineFilter('all');
    setModeFilter('all');
    setQuery('');
  }, []);

  const handleEnterDiscipline = useCallback((discipline: GameDiscipline) => {
    playPsNavigate();
    setDisciplineFilter(discipline);
    setSection('matches');
  }, []);

  const handleHeaderBack = () => {
    playPsBack();
    if (section !== 'matches') {
      setSection('matches');
      return;
    }
    onExit();
  };

  const handleJoinToggle = useCallback((matchId: string) => {
    playPsSelect();
    const target = matchesRef.current.find((m) => m.id === matchId);
    if (!target) return;
    const nextJoined = !target.userJoined;
    // The seat is shown as taken only after the arena took it.
    void sendJoinToggle(matchId, nextJoined).then((ok) => {
      if (!ok) {
        setArenaNotice('The arena did not take that seat: the match is unchanged.');
        return;
      }
      setArenaNotice('');
      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== matchId) return m;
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
    });
  }, []);

  const handleLikeToggle = useCallback((matchId: string) => {
    playPsSelect();
    const target = matchesRef.current.find((m) => m.id === matchId);
    if (!target) return;
    const liked = !target.userLiked;
    void sendLikeToggle(matchId, liked).then((ok) => {
      if (!ok) {
        setArenaNotice('The arena did not take that like: the count is unchanged.');
        return;
      }
      setArenaNotice('');
      setMatches((prev) =>
        prev.map((m) =>
          m.id === matchId
            ? { ...m, userLiked: liked, likesCount: Math.max(0, m.likesCount + (liked ? 1 : -1)) }
            : m
        )
      );
    });
  }, []);

  const handleFanRally = useCallback((matchId: string, side: 'A' | 'B') => {
    playPsSelect();
    const target = matchesRef.current.find((m) => m.id === matchId);
    if (!target || target.fanSupport.userSupportedSide === side) return;
    void sendFanRally(matchId, side).then((ok) => {
      if (!ok) {
        setArenaNotice('The arena did not take that fan pick: the stands are unchanged.');
        return;
      }
      setArenaNotice('');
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
    });
  }, []);

  const handleConfirmPrediction = (matchId: string, side: 'A' | 'B', stake: number) => {
    const target = matchesRef.current.find((m) => m.id === matchId);
    if (!target) return;

    const entry = side === 'A' ? target.sideA : target.sideB;
    const odds = side === 'A' ? target.predictionOdds.sideAOdds : target.predictionOdds.sideBOdds;

    // No slip is written for a stake the arena did not take.
    void sendPrediction(matchId, side, stake).then((ok) => {
      if (!ok) {
        setArenaNotice('The arena did not take that prediction: no coins were staked.');
        return;
      }
      setArenaNotice('');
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
    });
  };

  const handleCreateSubmit = async (payload: CreateChallengePayload) => {
    setSubmittingCreate(true);
    // The match is published as the player the hub signed in, when it has one.
    const me = await hubPlayer().catch(() => null);
    const res = await publishQuickChallenge(
      me ? { ...payload, userId: me.userId, displayName: me.displayName } : payload
    );
    setSubmittingCreate(false);
    if (!res.ok || !res.match) {
      setArenaNotice(res.error || 'The arena did not publish that match: nothing was created.');
      return;
    }

    setArenaNotice('');
    setMatches((prev) => [res.match!, ...prev]);
    setDisciplineFilter(payload.discipline);
    setModeFilter(payload.mode);
    setSection('matches');
    setShowCreateSheet(false);
    setDetailMatchId(res.match.id);
  };

  const openDetail = useCallback((match: CompetitionMatch) => {
    playPsSelect();
    setDetailMatchId(match.id);
  }, []);

  const openOdds = useCallback((match: CompetitionMatch) => {
    playPsSelect();
    setOddsSheetMatchId(match.id);
  }, []);

  return (
    <section
      aria-label="Global Competitions and Esports Arena"
      data-testid="competitions-arena-host"
      data-arena-view={section}
      data-arena-discipline={disciplineFilter}
      style={
        {
          ...worldStyle,
          '--portal-x': `${origin.x}px`,
          '--portal-y': `${origin.y}px`,
          background: world.pageTint,
        } as CSSProperties
      }
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden ${
        closing ? 'portal-warp-exit' : 'portal-warp-enter'
      }`}
    >
      <div aria-hidden="true" className="absolute inset-0">
        <WorldBackdrop world={world} plateUrl={backdropUrl} />
      </div>
      <WorldSweep world={world} playKey={`${disciplineFilter}-${section}-${shiftKey}`} />

      <header
        className="relative z-20 flex shrink-0 items-center gap-2 border-b border-white/[0.07] px-3 pt-safe pb-2.5 sm:px-5"
        style={{ background: `${world.pageTint}ee`, borderColor: `${world.accent}26` }}
      >
        <AaaButton
          variant="ghost"
          size="md"
          iconOnly
          icon={section !== 'matches' ? 'back' : 'close'}
          data-testid={section === 'matches' ? 'exit-competitions-portal' : 'arena-back-to-landing'}
          aria-label={section === 'matches' ? 'Exit Competitions Arena' : 'Back to Match Center'}
          onClick={handleHeaderBack}
        />

        <div className="min-w-0 flex-1 px-1">
          <p
            className="t-stencil flex items-center gap-1.5 truncate text-[9px]"
            style={{ color: world.accent }}
          >
            {counts.live > 0 ? <span className="live-dot" aria-hidden="true" /> : null}
            {world.codename} · {worldProgressLabel(matches, world.id)}
          </p>
          <h1
            className={`truncate text-[15px] font-bold leading-tight text-slate-50 sm:text-[17px] ${
              world.numeral === 'impact' ? 't-impact' : 'font-display'
            }`}
          >
            {activeTheme ? activeTheme.label : 'Arena Hub'}
          </h1>
        </div>

        <span
          className="font-mono-tabular hidden shrink-0 items-center gap-1 rounded-[3px_9px_3px_9px] border px-2 py-1 text-[9px] uppercase tracking-[0.1em] sm:flex"
          style={{ borderColor: `${world.accent}44`, color: world.accent }}
        >
          {world.nativeLabel}
        </span>

        <AaaButton
          variant="ghost"
          size="md"
          iconOnly
          icon="activity"
          accent={accent}
          selected={refreshing}
          aria-label="Refresh arena feed"
          data-testid="arena-refresh-btn"
          onClick={() => void handleRefresh()}
        />
        <AaaButton
          variant={searchOpen ? 'secondary' : 'ghost'}
          size="md"
          iconOnly
          icon="search"
          selected={searchOpen}
          accent={accent}
          aria-label="Toggle match search"
          data-testid="arena-search-toggle"
          onClick={() => {
            playPsNavigate();
            setSearchOpen((v) => !v);
          }}
        />
        <AaaButton
          variant="primary"
          size="md"
          iconOnly
          icon="plus"
          accent={world.accent}
          data-testid="quick-create-open-btn"
          aria-label="Open Quick Match Creator"
          onClick={() => {
            playPsSelect();
            setShowCreateSheet(true);
          }}
        />
      </header>

      <AnimatePresence initial={false}>
        {searchOpen ? (
          <motion.div
            key="search"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 overflow-hidden px-3 sm:px-5"
          >
            <div className="relative mb-2">
              <ArenaIcon
                name="search"
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={query}
                autoFocus
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search teams, maps, rounds or formats..."
                aria-label="Search matches"
                data-testid="arena-search-input"
                className="h-11 w-full rounded-xl border border-white/12 bg-black/45 pl-9 pr-9 text-[14px] text-slate-100 placeholder:text-slate-500 focus:border-white/35 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-200"
                >
                  <ArenaIcon name="close" size={14} />
                </button>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <main
        ref={mainScrollRef}
        onScroll={handleMainScroll}
        className="arena-scroll relative z-10 min-h-0 flex-1 overflow-y-auto px-3 pb-32 sm:px-5"
      >
        <div className="mx-auto w-full max-w-5xl space-y-4 pb-4">
          <div className="pt-1">
            <div
              role="tablist"
              aria-label="Arena sections"
              className="grid grid-cols-3 gap-1 border p-1"
              style={{
                borderColor: `${world.accent}2e`,
                background: `${world.panelTo}d9`,
                borderRadius: '3px 14px 3px 14px',
              }}
            >
              {(
                [
                  { id: 'matches', label: 'Match Center', icon: 'swords', count: counts.all },
                  { id: 'tournaments', label: 'Tournaments', icon: 'trophy', count: tournaments.length },
                  { id: 'activity', label: 'My Arena', icon: 'activity', count: slips.length },
                ] as const
              ).map((tab) => {
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`arena-tab-${tab.id}`}
                    onClick={() => {
                      playPsNavigate();
                      setSection(tab.id);
                    }}
                    className="relative flex flex-col items-center gap-0.5 px-2 py-1.5 transition-colors duration-200"
                    style={{
                      background: active ? `${world.accent}1f` : 'transparent',
                      border: `1px solid ${active ? `${world.accent}5c` : 'transparent'}`,
                      borderRadius: '2px 9px 2px 9px',
                    }}
                  >
                    <ArenaIcon
                      name={tab.icon}
                      size={15}
                      style={{ color: active ? world.accent : '#5b6779' }}
                    />
                    <span
                      className={`${world.numeral === 'impact' ? 't-impact' : 't-stencil'} truncate text-[8px]`}
                      style={{ color: active ? '#f4f8ff' : '#5b6779' }}
                    >
                      {tab.label}
                    </span>
                    <span
                      className="font-mono-tabular text-[8px] leading-none"
                      style={{ color: active ? world.accent2 : '#3f4a5b' }}
                    >
                      {tab.count}
                    </span>
                    {active ? (
                      <motion.span
                        layoutId="arena-tab-underline"
                        className="absolute inset-x-2 -bottom-[1px] h-[2px]"
                        style={{ background: world.accent, boxShadow: `0 0 8px ${world.accent}` }}
                        transition={
                          reduced ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 34 }
                        }
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={section}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {section === 'matches' ? (
                <>
                  {disciplineFilter !== 'all' ? (
                    <WorldHero
                      world={world}
                      match={worldLiveMatch}
                      nowMs={nowMs}
                      onOpen={openDetail}
                      onOdds={openOdds}
                    />
                  ) : featuredMatch ? (
                    <FeaturedMatchBanner
                      match={featuredMatch}
                      nowMs={nowMs}
                      accent={accent}
                      secondary={secondary}
                      onOpen={() => openDetail(featuredMatch)}
                      onOdds={() => openOdds(featuredMatch)}
                    />
                  ) : null}

                  <div className="space-y-2.5">
                    <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
                      <DisciplineChip
                        active={disciplineFilter === 'all'}
                        label="All"
                        count={disciplineCounts.all ?? 0}
                        accent={accent}
                        onClick={() => {
                          playPsNavigate();
                          setDisciplineFilter('all');
                        }}
                        testId="discipline-filter-all"
                      />
                      {DISCIPLINE_ORDER.map((id) => {
                        const info = DISCIPLINE_THEMES[id];
                        return (
                          <DisciplineChip
                            key={id}
                            active={disciplineFilter === id}
                            label={info.shortTag}
                            count={disciplineCounts[id] ?? 0}
                            accent={info.accentHex}
                            emblem={id}
                            onClick={() => handleEnterDiscipline(id)}
                            testId={`discipline-card-${id}`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Segmented<MatchStatusFilter>
                        layoutKey="arena-status-tab"
                        ariaLabel="Match status"
                        accent={accent}
                        value={statusFilter}
                        onChange={(next) => {
                          playPsNavigate();
                          setStatusFilter(next);
                        }}
                        options={STATUS_OPTIONS.map((option) => ({
                          ...option,
                          count: counts[option.id],
                        }))}
                        style={{
                          borderColor: `${world.accent}30`,
                          background: `${world.panelTo}cc`,
                          borderRadius: '3px 12px 3px 12px',
                        }}
                      />

                      <div className="ml-auto flex items-center gap-1.5">
                        <Segmented<ModeFilter>
                          layoutKey="arena-mode-tab"
                          ariaLabel="Match format"
                          accent={accent}
                          value={modeFilter}
                          onChange={(next) => {
                            playPsNavigate();
                            setModeFilter(next);
                          }}
                          options={[
                            { id: 'all', label: 'Any' },
                            { id: 'solo', label: '1v1' },
                            { id: 'squad', label: 'Squad' },
                          ]}
                          style={{
                            borderColor: `${world.accent}30`,
                            background: `${world.panelTo}cc`,
                            borderRadius: '3px 12px 3px 12px',
                          }}
                        />
                        <label className="relative">
                          <span className="sr-only">Sort matches</span>
                          <select
                            data-testid="match-sort-select"
                            aria-label="Sort matches"
                            value={sortKey}
                            onChange={(e) => {
                              playPsNavigate();
                              setSortKey(e.target.value as MatchSortKey);
                            }}
                            className="h-9 cursor-pointer appearance-none border bg-black/45 pl-8 pr-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-200 focus:outline-none"
                            style={{
                              borderColor: `${world.accent}33`,
                              borderRadius: '2px 9px 2px 9px',
                            }}
                          >
                            {SORT_OPTIONS.map((option) => (
                              <option key={option.id} value={option.id} className="bg-[#0a0f19]">
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <ArenaIcon
                            name="sort"
                            size={13}
                            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                          />
                        </label>
                      </div>
                    </div>

                    {activeFilters ? (
                      <div
                        className="flex items-center justify-between gap-2 border px-2.5 py-1.5"
                        style={{
                          borderColor: `${world.accent}26`,
                          background: `${world.accent}0d`,
                          borderRadius: '2px 10px 2px 10px',
                        }}
                      >
                        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.1em] text-slate-400">
                          {filteredMatches.length} match{filteredMatches.length === 1 ? '' : 'es'} in
                          view
                        </span>
                        <AaaButton
                          variant="quiet"
                          size="sm"
                          icon="close"
                          accent={accent}
                          onClick={resetFilters}
                          data-testid="reset-match-filters"
                        >
                          Reset
                        </AaaButton>
                      </div>
                    ) : null}
                  </div>

                  {arenaNotice ? (
                    <p
                      role="status"
                      data-testid="arena-write-notice"
                      className="rounded-xl border px-3 py-2 text-[11.5px] leading-snug text-slate-100"
                      style={{ borderColor: `${world.accent}44`, background: `${world.accent}12` }}
                    >
                      {arenaNotice}
                    </p>
                  ) : null}

                  {loading ? (
                    <MatchSkeletons />
                  ) : filteredMatches.length === 0 ? (
                    <EmptyMatches onReset={resetFilters} accent={accent} />
                  ) : (
                    <div
                      data-testid="match-center-grid"
                      className={`grid gap-3 ${world.gridClass}`}
                    >
                      {filteredMatches.map((match, index) => (
                        <GameMatchCard
                          key={match.id}
                          match={match}
                          index={index}
                          nowMs={nowMs}
                          onJoinToggle={handleJoinToggle}
                          onLikeToggle={handleLikeToggle}
                          onOpenOddsSheet={openOdds}
                          onInspect={openDetail}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : null}

              {section === 'tournaments' ? (
                <>
                  <section
                    aria-label="World Majors Carousel"
                    data-testid="world-majors-carousel"
                    className="panel relative overflow-hidden rounded-[18px] p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="t-eyebrow" style={{ color: accent }}>
                          World Majors Showcase
                        </p>
                        <h2 className="font-display mt-1 truncate text-[17px] font-bold text-slate-50 sm:text-[20px]">
                          {loading ? 'Loading Major Stage...' : (activeMajor?.name ?? 'Global Major')}
                        </h2>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <AaaButton
                          variant="ghost"
                          size="sm"
                          iconOnly
                          icon="chevronLeft"
                          accent={accent}
                          data-testid="carousel-prev-btn"
                          aria-label="Previous World Major"
                          onClick={() => {
                            playPsNavigate();
                            setCarouselIdx((i) => wrapCarouselIndex(i - 1, heroMajors.length));
                          }}
                        />
                        <AaaButton
                          variant="ghost"
                          size="sm"
                          iconOnly
                          icon="chevronRight"
                          accent={accent}
                          data-testid="carousel-next-btn"
                          aria-label="Next World Major"
                          onClick={() => {
                            playPsNavigate();
                            setCarouselIdx((i) => wrapCarouselIndex(i + 1, heroMajors.length));
                          }}
                        />
                      </div>
                    </div>

                    {activeMajor ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                        <div className="min-w-0">
                          <div className="mb-3 flex flex-wrap items-center gap-1.5">
                            <StatusPill status={activeMajor.status} />
                            <span className="pill">{activeMajor.tier}</span>
                            <span className="font-mono-tabular text-[10px] text-slate-400">
                              {activeMajor.region}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <Metric
                              label="Prize Pool"
                              value={activeMajor.prizePool}
                              tone="#34d399"
                            />
                            <Metric
                              label="Starts In"
                              value={formatCountdown(activeMajor.startsAt, nowMs)}
                              tone="#f4f8ff"
                            />
                            <Metric
                              label="Fan Backing"
                              value={activeMajor.fanCount.toLocaleString()}
                              tone="#58d8ff"
                            />
                            <Metric
                              label="Prediction Pool"
                              value={`${activeMajor.poolVolume.toLocaleString()} ${activeMajor.currencyUnit}`}
                              tone="#fbbf24"
                            />
                          </div>
                        </div>
                        <AaaButton
                          variant="primary"
                          size="md"
                          icon="arrowRight"
                          accent={DISCIPLINE_THEMES[activeMajor.discipline].accentHex}
                          data-testid="carousel-enter-arena-btn"
                          aria-label={`Enter ${activeMajor.gameTitle} Arena`}
                          onClick={() => handleEnterDiscipline(activeMajor.discipline)}
                        >
                          Enter arena
                        </AaaButton>
                      </div>
                    ) : null}

                    <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
                      {heroMajors.map((maj, idx) => {
                        const on = idx === wrapCarouselIndex(carouselIdx, heroMajors.length);
                        return (
                          <span
                            key={maj.id}
                            className="h-1 rounded-full transition-all duration-300"
                            style={{
                              width: on ? 22 : 6,
                              background: on ? accent : 'rgba(255,255,255,0.22)',
                              boxShadow: on ? `0 0 10px ${accent}` : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  </section>

                  <section
                    aria-label="Game Disciplines"
                    data-testid="game-discipline-selector"
                    className="space-y-2.5"
                  >
                    <SectionHeading
                      eyebrow="Discipline Stages"
                      title="Choose your arena"
                      accent={accent}
                      right={
                        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-slate-500">
                          5 dedicated stages
                        </span>
                      }
                    />
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                      {DISCIPLINE_ORDER.map((id) => {
                        const info = DISCIPLINE_THEMES[id];
                        const liveCount = matches.filter(
                          (m) =>
                            m.discipline === id && (m.status === 'LIVE' || m.status === 'FINALS')
                        ).length;
                        return (
                          <button
                            key={id}
                            type="button"
                            data-testid={`discipline-stage-${id}`}
                            aria-label={`Enter ${info.label} Arena`}
                            onClick={() => handleEnterDiscipline(id)}
                            style={{ '--accent': info.accentHex } as CSSProperties}
                            className="panel group relative overflow-hidden rounded-[14px] p-3 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 opacity-[0.18] transition-opacity duration-500 group-hover:opacity-30"
                              style={{
                                backgroundImage: `url(${getArenaBackdropUrl(id)})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                              }}
                            />
                            <div className="relative flex items-center justify-between">
                              <DisciplineEmblem
                                discipline={id}
                                size={30}
                                className="transition-transform duration-500 group-hover:scale-110"
                              />
                              {liveCount > 0 ? (
                                <span className="pill pill-live">
                                  <span className="live-dot" aria-hidden="true" />
                                  {liveCount}
                                </span>
                              ) : null}
                            </div>
                            <p className="font-display relative mt-6 truncate text-[12.5px] font-bold text-slate-50">
                              {info.label}
                            </p>
                            <p className="relative mt-0.5 truncate text-[10px] text-slate-400">
                              {info.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="space-y-2.5">
                    <SectionHeading
                      eyebrow="Full Calendar"
                      title="All majors & world series"
                      accent={accent}
                    />
                    {heroMajors.length === 0 ? (
                      <div className="panel-flat rounded-[12px] px-3 py-5 text-center">
                        <p className="text-[11.5px] text-slate-300">No majors scheduled yet</p>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          World stages appear here once the API responds.
                        </p>
                      </div>
                    ) : null}
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {heroMajors.map((major) => {
                        const majorTheme = DISCIPLINE_THEMES[major.discipline];
                        return (
                          <article
                            key={major.id}
                            className="panel-flat flex items-center gap-3 rounded-[14px] p-3 transition-colors duration-300 hover:border-white/25"
                          >
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
                              style={{
                                background: `${majorTheme.accentHex}1f`,
                                border: `1px solid ${majorTheme.accentHex}59`,
                                color: majorTheme.accentHex,
                              }}
                            >
                              <DisciplineEmblem discipline={major.discipline} size={22} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <StatusPill status={major.status} />
                                <span className="font-mono-tabular truncate text-[9.5px] uppercase tracking-[0.1em] text-slate-500">
                                  {major.tier}
                                </span>
                              </div>
                              <p className="font-display mt-1 truncate text-[12.5px] font-bold text-slate-100">
                                {major.name}
                              </p>
                              <p className="truncate text-[10px] text-slate-400">{major.region}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-mono-tabular text-[12px] font-bold text-emerald-300">
                                {major.prizePool}
                              </p>
                              <p className="font-mono-tabular text-[9.5px] text-slate-500">
                                {major.registeredCount} teams
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                </>
              ) : null}

              {section === 'activity' ? (
                <section
                  aria-label="My Arena Activity"
                  data-testid="my-activity-view"
                  className="space-y-4"
                >
                  <div
                    className="relative overflow-hidden border p-3"
                    style={{
                      borderColor: `${world.accent}33`,
                      background: `linear-gradient(120deg, ${world.accent}1a, transparent 60%), ${world.panelFrom}`,
                      borderRadius: '3px 16px 3px 16px',
                    }}
                  >
                    <p className="t-stencil text-[8.5px]" style={{ color: world.accent }}>
                      {world.codename} · PERSONAL RECORD
                    </p>
                    <p className="font-display mt-1 text-[15px] font-bold text-white">
                      {activeTheme ? `Your ${activeTheme.label} season` : 'Your arena season'}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">
                      Joined lobbies, fan rallies and prediction slips stay pinned to this world.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <StatCard
                      label="Joined Matches"
                      value={String(activitySummary.joinedMatches.length)}
                      tone="#34d399"
                      icon="swords"
                    />
                    <StatCard
                      label="Fan Rallies"
                      value={String(activitySummary.ralliedCount)}
                      tone="#58d8ff"
                      icon="megaphone"
                    />
                    <StatCard
                      label="Total Staked"
                      value={`${activitySummary.totalStaked.toLocaleString()} PTS`}
                      tone="#fbbf24"
                      icon="chart"
                    />
                    <StatCard
                      label="Potential Return"
                      value={`${activitySummary.totalPotentialReturn.toLocaleString()} PTS`}
                      tone="#f4f8ff"
                      icon="bolt"
                    />
                  </div>

                  <div className="panel rounded-[16px] p-3.5">
                    <SectionHeading
                      eyebrow="Prediction Slips"
                      title="Active positions"
                      accent={accent}
                      right={
                        <span className="font-mono-tabular text-[10px] text-slate-500">
                          {slips.length} open
                        </span>
                      }
                    />
                    <div className="mt-3 space-y-2">
                      {slips.length === 0 ? (
                        <div
                          className="border px-3 py-6 text-center"
                          style={{
                            borderColor: `${world.accent}26`,
                            background: `radial-gradient(90% 120% at 50% 0%, ${world.accent}14, transparent 70%)`,
                            borderRadius: '3px 12px 3px 12px',
                          }}
                        >
                          <span
                            className="mx-auto flex h-10 w-10 rotate-45 items-center justify-center border"
                            style={{ borderColor: `${world.accent}55`, background: `${world.accent}14` }}
                            aria-hidden="true"
                          >
                            <span className="-rotate-45" style={{ color: world.accent }}>
                              <ArenaIcon name="chart" size={16} />
                            </span>
                          </span>
                          <p className="font-display mt-3 text-[12.5px] font-bold text-white">
                            No open positions
                          </p>
                          <p className="mx-auto mt-1 max-w-[260px] text-[10.5px] text-slate-400">
                            Back live odds on any {world.nativeLabel.toLowerCase()} match, or forge a
                            challenge to open the first pool.
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                            <AaaButton
                              variant="secondary"
                              size="sm"
                              icon="swords"
                              accent={world.accent}
                              onClick={() => setSection('matches')}
                            >
                              Browse matches
                            </AaaButton>
                            <AaaButton
                              variant="primary"
                              size="sm"
                              icon="plus"
                              accent={world.accent}
                              onClick={() => {
                                playPsSelect();
                                setShowCreateSheet(true);
                              }}
                            >
                              Forge challenge
                            </AaaButton>
                          </div>
                        </div>
                      ) : (
                        slips.map((slip) => (
                          <div
                            key={slip.id}
                            className="panel-flat flex items-center justify-between gap-3 rounded-[12px] px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="font-display truncate text-[12px] font-semibold text-slate-100">
                                {slip.matchTitle}
                              </p>
                              <p className="truncate text-[10px] text-slate-400">
                                {slip.sideTag} · {slip.odds.toFixed(2)}x ·{' '}
                                {new Date(slip.placedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-mono-tabular text-[11px] text-amber-300">
                                {slip.stake.toLocaleString()} PTS
                              </p>
                              <p className="font-mono-tabular text-[11px] font-bold text-emerald-300">
                                {slip.potentialReturn.toLocaleString()} return
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {activitySummary.joinedMatches.length > 0 ? (
                    <div className="space-y-2.5">
                      <SectionHeading eyebrow="Matched" title="Joined lobbies" accent={accent} />
                      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                        {activitySummary.joinedMatches.map((match, index) => (
                          <GameMatchCard
                            key={match.id}
                            match={match}
                            index={index}
                            nowMs={nowMs}
                            onJoinToggle={handleJoinToggle}
                            onLikeToggle={handleLikeToggle}
                            onOpenOddsSheet={openOdds}
                            onInspect={openDetail}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </section>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-20"
        style={{
          background: `linear-gradient(to top, ${world.pageTint} 12%, ${world.pageTint}cc 55%, transparent)`,
        }}
      />

      <nav
        aria-label="Arena Floating Dock"
        data-testid="arena-floating-dock"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.7rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: dockHidden ? 'translateY(150%)' : 'translateY(0)' }}
      >
        <div
          className="pointer-events-auto flex items-center gap-1 border p-1"
          style={{
            borderColor: `${world.accent}33`,
            background: `${world.panelTo}f2`,
            borderRadius: '3px 14px 3px 14px',
            boxShadow: `0 18px 40px -22px rgba(0,0,0,0.95), 0 0 22px -14px ${world.accent}`,
          }}
        >
          {(
            [
              { id: 'matches', label: 'Matches', icon: 'swords' },
              { id: 'tournaments', label: 'Majors', icon: 'trophy' },
              { id: 'activity', label: 'My Arena', icon: 'activity' },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`dock-tab-${tab.id}`}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  playPsNavigate();
                  setSection(tab.id);
                }}
                className="relative flex items-center gap-1.5 px-2.5 py-1.5 transition-all duration-300"
                style={{
                  background: active ? `${world.accent}24` : 'transparent',
                  border: `1px solid ${active ? `${world.accent}5c` : 'transparent'}`,
                  borderRadius: '2px 9px 2px 9px',
                }}
              >
                <ArenaIcon
                  name={tab.icon}
                  size={15}
                  style={{ color: active ? world.accent : '#5b6779' }}
                />
                <span
                  className={`${world.numeral === 'impact' ? 't-impact' : 't-stencil'} text-[8.5px]`}
                  style={{ color: active ? '#f4f8ff' : '#5b6779' }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {detailMatch ? (
          <MatchDetailPanel
            key={detailMatch.id}
            match={detailMatch}
            nowMs={nowMs}
            onClose={() => {
              playPsBack();
              setDetailMatchId(null);
            }}
            onJoinToggle={handleJoinToggle}
            onLikeToggle={handleLikeToggle}
            onRally={handleFanRally}
            onConfirmPrediction={handleConfirmPrediction}
          />
        ) : null}
      </AnimatePresence>

      {showCreateSheet ? (
        <QuickMatchCreatorSheet
          initialDiscipline={disciplineFilter === 'all' ? 'fc27' : disciplineFilter}
          initialMode={modeFilter === 'all' ? 'solo' : modeFilter}
          submitting={submittingCreate}
          onClose={() => setShowCreateSheet(false)}
          onSubmit={handleCreateSubmit}
        />
      ) : null}

      {oddsSheetMatch ? (
        <LiveOddsBackingSheet
          match={oddsSheetMatch}
          onClose={() => setOddsSheetMatchId(null)}
          onRallySide={handleFanRally}
          onConfirmPrediction={handleConfirmPrediction}
        />
      ) : null}
    </section>
  );
}


/* ------------------------------------------------------------- fragments --- */

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p
        className="font-mono-tabular mt-0.5 truncate text-[12.5px] font-bold"
        style={{ color: tone }}
      >
        {value}
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: string;
  icon: 'swords' | 'megaphone' | 'chart' | 'bolt';
}) {
  return (
    <div className="panel-flat rounded-[14px] p-3">
      <div className="flex items-center justify-between">
        <span className="text-[9.5px] uppercase tracking-[0.12em] text-slate-500">{label}</span>
        <ArenaIcon name={icon} size={13} style={{ color: tone }} />
      </div>
      <p className="font-mono-tabular mt-1.5 truncate text-[16px] font-bold" style={{ color: tone }}>
        {value}
      </p>
    </div>
  );
}

function DisciplineChip({
  active,
  label,
  count,
  accent,
  emblem,
  onClick,
  testId,
}: {
  active: boolean;
  label: string;
  count: number;
  accent: string;
  emblem?: GameDiscipline;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      aria-pressed={active}
      style={
        {
          '--accent': accent,
          borderColor: active ? `${accent}85` : 'rgba(255,255,255,0.09)',
          background: active ? `${accent}20` : 'rgba(0,0,0,0.3)',
          borderRadius: '2px 9px 2px 9px',
          boxShadow: active ? `0 0 18px -9px ${accent}` : 'none',
        } as CSSProperties
      }
      className="flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 transition-all duration-200 active:scale-95"
    >
      <span style={{ color: active ? accent : '#64748b' }}>
        {emblem ? (
          <DisciplineEmblem discipline={emblem} size={14} />
        ) : (
          <ArenaIcon name="grid" size={13} />
        )}
      </span>
      <span
        className="t-stencil text-[8.5px]"
        style={{ color: active ? '#f4f8ff' : '#7c8a9e' }}
      >
        {label}
      </span>
      <span
        className="font-mono-tabular text-[8.5px]"
        style={{ color: active ? accent : '#4a5769' }}
      >
        {count}
      </span>
    </button>
  );
}

function FeaturedMatchBanner({
  match,
  nowMs,
  accent,
  secondary,
  onOpen,
  onOdds,
}: {
  match: CompetitionMatch;
  nowMs: number;
  accent: string;
  secondary: string;
  onOpen: () => void;
  onOdds: () => void;
}) {
  const scoreText = match.cs2Meta
    ? `${match.cs2Meta.scoreA}:${match.cs2Meta.scoreB}`
    : match.fcMeta?.matchPhase?.includes('·')
      ? (match.fcMeta.matchPhase.split('·').pop()?.trim().replace(/\s/g, '') ?? 'VS')
      : 'VS';

  return (
    <section
      aria-label="Featured live match"
      className="chamfer relative overflow-hidden p-4 sm:p-5"
      style={{ '--accent': accent, '--chamfer-size': '22px' } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage: `url(${getArenaBackdropUrl(match.discipline)})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maskImage: 'linear-gradient(120deg, rgba(0,0,0,0.85), transparent 78%)',
          WebkitMaskImage: 'linear-gradient(120deg, rgba(0,0,0,0.85), transparent 78%)',
        }}
      />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill status={match.status} />
          <span className="pill pill-accent">Featured</span>
          <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.14em] text-slate-400">
            {match.roundLabel ?? match.formatLabel}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5">
          <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
            <TeamCrest tag={match.sideA.tag} accent={accent} accent2={secondary} size={52} />
            <div className="min-w-0">
              <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[16px]">
                {match.sideA.name}
              </p>
              <p className="font-mono-tabular truncate text-[9.5px] text-slate-400">
                {match.sideA.mmrOrRank}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="font-mono-tabular text-[26px] font-bold leading-none text-slate-50 sm:text-[34px]">
              {scoreText}
            </span>
            <span className="font-mono-tabular mt-1.5 rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-slate-400">
              {formatCountdown(match.scheduledAt, nowMs) === 'LIVE'
                ? 'In progress'
                : match.formatLabel}
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row-reverse sm:text-right">
            <TeamCrest tag={match.sideB.tag} accent={secondary} accent2={accent} size={52} />
            <div className="min-w-0">
              <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[16px]">
                {match.sideB.name}
              </p>
              <p className="font-mono-tabular truncate text-[9.5px] text-slate-400">
                {match.sideB.mmrOrRank}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="t-eyebrow">Live fan split</span>
            <span className="font-mono-tabular text-[10px] text-slate-400">
              {totalFanbase(match).toLocaleString()} backers
            </span>
          </div>
          <Meter
            value={match.fanSupport.sideAFans}
            max={Math.max(1, totalFanbase(match))}
            colorFrom={accent}
            colorTo={secondary}
            height={7}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AaaButton variant="primary" size="md" icon="play" accent={accent} onClick={onOpen}>
            Match center
          </AaaButton>
          <AaaButton variant="secondary" size="md" icon="chart" accent="#fbbf24" onClick={onOdds}>
            Live odds
          </AaaButton>
          <span className="font-mono-tabular ml-auto text-[10px] text-slate-500">
            {match.predictionOdds.totalPoolVolume.toLocaleString()} PTS pool
          </span>
        </div>
      </div>
    </section>
  );
}

function MatchSkeletons() {
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="panel h-[268px] animate-pulse rounded-[18px] opacity-60" />
      ))}
    </div>
  );
}

function EmptyMatches({ onReset, accent }: { onReset: () => void; accent: string }) {
  return (
    <div className="panel flex flex-col items-center gap-3 rounded-[18px] px-6 py-12 text-center">
      <ArenaIcon name="target" size={30} className="text-slate-600" />
      <p className="font-display text-[14px] font-bold text-slate-200">No matches on this filter</p>
      <p className="max-w-xs text-[11.5px] text-slate-500">
        Widen the discipline, format or status filter to see scheduled lobbies again.
      </p>
      <AaaButton variant="secondary" size="sm" icon="close" accent={accent} onClick={onReset}>
        Clear filters
      </AaaButton>
    </div>
  );
}
