import { useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { CompetitionMatch } from '../../types/competitions';
import {
  computeFanSplit,
  computePredictionReturn,
  DISCIPLINE_THEMES,
  formatCountdown,
  formatMatchClock,
  resolveMatchScore,
  STAKE_CHIP_VALUES,
  totalFanbase,
} from '../../utils/competitionsLogic';
import { getArenaBackdropUrl } from '../../utils/gameArtTextures';
import { worldFor, worldVars } from '../../utils/disciplineWorlds';
import { AaaButton, DisciplineEmblem, Meter, Segmented, StatusPill, TeamCrest } from '../ui/ArenaUI';
import { ArenaIcon } from '../ui/ArenaIcons';
import { WorldSignature } from '../worlds/WorldBackdrop';

type DetailTab = 'overview' | 'intel' | 'market';

export interface MatchDetailPanelProps {
  match: CompetitionMatch;
  nowMs: number;
  onClose: () => void;
  onJoinToggle: (matchId: string) => void;
  onLikeToggle: (matchId: string) => void;
  onRally: (matchId: string, side: 'A' | 'B') => void;
  onConfirmPrediction: (matchId: string, side: 'A' | 'B', stake: number) => void;
}

interface TelemetryRow {
  label: string;
  value: string;
}

function buildTelemetry(match: CompetitionMatch): TelemetryRow[] {
  const rows: TelemetryRow[] = [];
  if (match.cs2Meta) {
    rows.push(
      { label: 'Map', value: match.cs2Meta.mapTag },
      { label: 'Mode', value: match.cs2Meta.modeVariant },
      { label: 'Economy', value: match.cs2Meta.economyAvg },
      { label: 'Server', value: match.cs2Meta.serverRegion }
    );
  }
  if (match.fcMeta) {
    rows.push(
      { label: 'Division', value: match.fcMeta.divisionLabel },
      { label: 'Formation A', value: match.fcMeta.formationA },
      { label: 'Formation B', value: match.fcMeta.formationB },
      { label: 'Stadium', value: match.fcMeta.stadiumName }
    );
  }
  if (match.codMeta) {
    rows.push(
      { label: 'Ruleset', value: match.codMeta.ruleset },
      { label: 'Squad', value: match.codMeta.squadSizeLabel },
      { label: 'Drop Zone', value: match.codMeta.dropZone },
      { label: 'Ping', value: `${match.codMeta.pingMs}ms` },
      { label: 'Objective', value: match.codMeta.killTarget }
    );
  }
  if (match.mobaMeta) {
    rows.push(
      { label: 'Draft', value: match.mobaMeta.draftMode },
      { label: 'Lane', value: match.mobaMeta.lanePriority },
      { label: 'Picks A', value: match.mobaMeta.pickPhaseA },
      { label: 'Picks B', value: match.mobaMeta.pickPhaseB },
      { label: 'Patch', value: match.mobaMeta.patchTag }
    );
  }
  if (match.fightingMeta) {
    rows.push(
      { label: 'Set', value: match.fightingMeta.setRule },
      { label: 'Style A', value: match.fightingMeta.styleA },
      { label: 'Style B', value: match.fightingMeta.styleB },
      { label: 'Stage', value: match.fightingMeta.stageName },
      { label: 'Streaks', value: `${match.fightingMeta.streakA}W vs ${match.fightingMeta.streakB}W` }
    );
  }
  if (rows.length === 0) {
    rows.push({ label: 'Format', value: match.formatLabel });
  }
  return rows;
}

function buildPath(match: CompetitionMatch): { label: string; state: 'done' | 'now' | 'next' }[] {
  const current = match.status;
  const finalLabel = match.roundLabel ?? 'Grand Final';
  return [
    { label: 'Open Qualifier', state: 'done' },
    { label: 'Group Stage', state: 'done' },
    { label: 'Playoffs · Ro8', state: 'done' },
    { label: finalLabel, state: current === 'COMPLETED' ? 'done' : 'now' },
    { label: 'Trophy Lift', state: current === 'COMPLETED' ? 'now' : 'next' },
  ];
}

export function MatchDetailPanel({
  match,
  nowMs,
  onClose,
  onJoinToggle,
  onLikeToggle,
  onRally,
  onConfirmPrediction,
}: MatchDetailPanelProps) {
  const theme = DISCIPLINE_THEMES[match.discipline];
  const accent = theme.accentHex;
  const world = worldFor(match.discipline);
  const worldStyle = worldVars(world);
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<DetailTab>('overview');
  const [stake, setStake] = useState<number>(500);
  const [side, setSide] = useState<'A' | 'B'>(match.predictionOdds.userBackedSide ?? 'A');

  const split = computeFanSplit(match.fanSupport.sideAFans, match.fanSupport.sideBFans);
  const odds = side === 'A' ? match.predictionOdds.sideAOdds : match.predictionOdds.sideBOdds;
  const projectedReturn = computePredictionReturn(stake, odds);
  const telemetry = buildTelemetry(match);
  const path = buildPath(match);
  const resolvedScore = resolveMatchScore(match);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{ ...worldStyle, '--accent': accent } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={`${match.title} match details`}
      data-testid="match-detail-panel"
    >
      <button
        type="button"
        aria-label="Close match details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#02040a]/82 backdrop-blur-xl"
      />

      <motion.section
        initial={reduced ? false : { y: 28, scale: 0.985, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={reduced ? undefined : { y: 18, scale: 0.99, opacity: 0 }}
        transition={
          reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }
        }
        className="panel relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[22px] sm:max-h-[86dvh] sm:rounded-[22px]"
      >
        {/* Environment plate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.2]"
          style={{
            backgroundImage: `url(${getArenaBackdropUrl(match.discipline)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95), transparent 62%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95), transparent 62%)',
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70">
          <WorldSignature world={world} intensity={0.55} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{ background: `radial-gradient(60% 100% at 50% 0%, ${accent}30, transparent 72%)` }}
        />

        {/* Header */}
        <header
          className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3"
          style={{ background: world.panelFrom, borderColor: `${world.accent}2e` }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AaaButton
              variant="ghost"
              size="sm"
              iconOnly
              icon="back"
              accent={accent}
              aria-label="Back to match center"
              data-testid="match-detail-close"
              onClick={onClose}
            />
            <div className="min-w-0">
              <p className="t-stencil truncate text-[8.5px]" style={{ color: accent }}>
                {world.codename} · {match.formatLabel}
              </p>
              <h2 className="font-display truncate text-[15px] font-bold leading-tight text-slate-50">
                {match.title}
              </h2>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusPill status={match.status} />
            <span className="font-mono-tabular hidden items-center gap-1 text-[10.5px] text-slate-400 sm:flex">
              <ArenaIcon name="clock" size={11} />
              {match.status === 'COMPLETED'
                ? 'Result locked'
                : formatMatchClock(match, nowMs)}
            </span>
          </div>
        </header>

        <div className="arena-scroll relative min-h-0 flex-1 overflow-y-auto">
          {/* Scoreboard */}
          <section className="px-4 pb-4 pt-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
              <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
                <TeamCrest
                  tag={match.sideA.tag}
                  accent={accent}
                  accent2={theme.secondaryHex}
                  size={58}
                />
                <div className="min-w-0">
                  <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[15px]">
                    {match.sideA.name}
                  </p>
                  <p className="font-mono-tabular truncate text-[10px] text-slate-400">
                    {match.sideA.mmrOrRank}
                  </p>
                  {match.result?.winner === 'A' ? (
                    <span className="pill pill-accent mt-1 inline-flex">Winner</span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div className="chamfer chamfer-sm px-4 py-2">
                  <span className="font-mono-tabular relative z-[1] text-[24px] font-bold leading-none text-slate-50 sm:text-[30px]">
                    {resolvedScore ? `${resolvedScore.a} : ${resolvedScore.b}` : 'VS'}
                  </span>
                </div>
                <span className="font-mono-tabular mt-1.5 text-center text-[9.5px] uppercase tracking-[0.12em] text-slate-500">
                  {match.status === 'COMPLETED'
                    ? `Full time · ${match.formatLabel}`
                    : match.status === 'LIVE' || match.status === 'FINALS'
                      ? formatMatchClock(match, nowMs)
                      : `${formatCountdown(match.scheduledAt, nowMs)} · ${match.formatLabel}`}
                </span>
              </div>

              <div className="flex flex-col items-center gap-2 text-center sm:flex-row-reverse sm:text-right">
                <TeamCrest
                  tag={match.sideB.tag}
                  accent={theme.secondaryHex}
                  accent2={accent}
                  size={58}
                />
                <div className="min-w-0">
                  <p className="font-display truncate text-[13px] font-bold text-slate-50 sm:text-[15px]">
                    {match.sideB.name}
                  </p>
                  <p className="font-mono-tabular truncate text-[10px] text-slate-400">
                    {match.sideB.mmrOrRank}
                  </p>
                  {match.result?.winner === 'B' ? (
                    <span className="pill pill-accent mt-1 inline-flex">Winner</span>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <div className="px-4 pb-3">
            <Segmented<DetailTab>
              layoutKey="match-detail-tab"
              ariaLabel="Match detail sections"
              accent={accent}
              value={tab}
              onChange={setTab}
              options={[
                { id: 'overview', label: 'Overview', icon: 'layers' },
                { id: 'intel', label: 'Head to Head', icon: 'swords' },
                { id: 'market', label: 'Market', icon: 'chart' },
              ]}
              className="w-full"
            />
          </div>

          <div className="space-y-4 px-4 pb-6">
            {tab === 'overview' ? (
              <>
                {/* Live fan backing */}
                <div className="panel-flat rounded-[14px] p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="t-eyebrow">Fan Backing</span>
                    <span className="font-mono-tabular text-[10px] text-slate-400">
                      {totalFanbase(match).toLocaleString()} backers
                    </span>
                  </div>
                  <Meter
                    value={split.sideAPct}
                    colorFrom={accent}
                    colorTo={theme.secondaryHex}
                    height={7}
                  />
                  <div className="font-mono-tabular mt-2 flex justify-between text-[10px] text-slate-400">
                    <span style={{ color: accent }}>{split.sideAPct}% {match.sideA.tag}</span>
                    <span style={{ color: theme.secondaryHex }}>
                      {match.sideB.tag} {split.sideBPct}%
                    </span>
                  </div>
                </div>

                {/* Telemetry grid */}
                <div>
                  <p className="t-eyebrow mb-2">Match Telemetry</p>
                  <div className="grid grid-cols-2 gap-2">
                    {telemetry.map((row, i) => (
                      <div
                        key={`${row.label}-${i}`}
                        className="panel-flat flex flex-col gap-0.5 rounded-[11px] px-3 py-2"
                      >
                        <span className="text-[9px] uppercase tracking-[0.12em] text-slate-500">
                          {row.label}
                        </span>
                        <span className="font-mono-tabular text-[11.5px] leading-tight text-slate-100">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tournament path */}
                <div>
                  <p className="t-eyebrow mb-2">Competition Path</p>
                  <ol className="relative space-y-2 pl-4">
                    <span
                      aria-hidden="true"
                      className="absolute left-[5px] top-1.5 bottom-1.5 w-[1px] bg-white/10"
                    />
                    {path.map((step) => (
                      <li key={step.label} className="relative flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="absolute -left-4 h-[11px] w-[11px] rounded-full border"
                          style={{
                            borderColor:
                              step.state === 'next' ? 'rgba(255,255,255,0.2)' : accent,
                            background:
                              step.state === 'done'
                                ? accent
                                : step.state === 'now'
                                  ? accent
                                  : '#05080f',
                            boxShadow: step.state === 'now' ? `0 0 14px 1px ${accent}` : 'none',
                          }}
                        />
                        <span
                          className={`text-[11.5px] ${
                            step.state === 'next' ? 'text-slate-500' : 'text-slate-200'
                          }`}
                        >
                          {step.label}
                        </span>
                        {step.state === 'now' ? (
                          <span className="pill pill-accent ml-auto">Now</span>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </div>
              </>
            ) : null}

            {tab === 'intel' ? (
              <div className="space-y-3">
                <CompareRow
                  label="Win Rate"
                  a={`${match.sideA.winRatePct}%`}
                  b={`${match.sideB.winRatePct}%`}
                  aPct={match.sideA.winRatePct}
                  bPct={match.sideB.winRatePct}
                  accent={accent}
                  accent2={theme.secondaryHex}
                />
                <CompareRow
                  label="Fan Base"
                  a={match.fanSupport.sideAFans.toLocaleString()}
                  b={match.fanSupport.sideBFans.toLocaleString()}
                  aPct={split.sideAPct}
                  bPct={split.sideBPct}
                  accent={accent}
                  accent2={theme.secondaryHex}
                />
                <CompareRow
                  label="Odds"
                  a={`${match.predictionOdds.sideAOdds.toFixed(2)}x`}
                  b={`${match.predictionOdds.sideBOdds.toFixed(2)}x`}
                  aPct={Math.round((1 / match.predictionOdds.sideAOdds) * 100)}
                  bPct={Math.round((1 / match.predictionOdds.sideBOdds) * 100)}
                  accent={accent}
                  accent2={theme.secondaryHex}
                />
                {match.sideA.rosterMax ? (
                  <CompareRow
                    label="Roster Filled"
                    a={`${match.sideA.rosterFilled ?? 0}/${match.sideA.rosterMax}`}
                    b={`${match.sideB.rosterFilled ?? 0}/${match.sideB.rosterMax ?? 0}`}
                    aPct={Math.round(((match.sideA.rosterFilled ?? 0) / match.sideA.rosterMax) * 100)}
                    bPct={Math.round(
                      ((match.sideB.rosterFilled ?? 0) / (match.sideB.rosterMax ?? 1)) * 100
                    )}
                    accent={accent}
                    accent2={theme.secondaryHex}
                  />
                ) : null}

                <div className="panel-flat rounded-[14px] p-3.5">
                  <p className="t-eyebrow mb-2">Roster Intelligence</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[match.sideA, match.sideB].map((sideEntry, i) => (
                      <div key={sideEntry.id} className="space-y-1">
                        <p
                          className="font-display truncate text-[11.5px] font-bold"
                          style={{ color: i === 0 ? accent : theme.secondaryHex }}
                        >
                          {sideEntry.tag} · {sideEntry.name}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-slate-400">
                          {sideEntry.mmrOrRank}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-slate-500">
                          {sideEntry.winRatePct}% win rate
                          {sideEntry.rosterMax
                            ? ` · ${sideEntry.rosterFilled ?? 0}/${sideEntry.rosterMax} slots`
                            : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {tab === 'market' ? (
              <div className="space-y-3">
                <div className="panel-flat rounded-[14px] p-3.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="t-eyebrow">Prediction Pool</span>
                    <span className="font-mono-tabular text-[12px] font-bold text-amber-300">
                      {match.predictionOdds.totalPoolVolume.toLocaleString()}{' '}
                      {match.predictionOdds.currencyUnit}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['A', 'B'] as const).map((s) => {
                      const entry = s === 'A' ? match.sideA : match.sideB;
                      const value =
                        s === 'A'
                          ? match.predictionOdds.sideAOdds
                          : match.predictionOdds.sideBOdds;
                      const active = side === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSide(s)}
                          data-testid={`detail-pick-${s.toLowerCase()}`}
                          className={`rounded-[12px] border p-3 text-left transition-all duration-200 ${
                            active
                              ? 'border-amber-300/70 bg-amber-500/10'
                              : 'border-white/10 bg-black/25 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-[11.5px] font-bold text-slate-100">
                              {entry.tag}
                            </span>
                            <span className="font-mono-tabular text-[13px] font-bold text-amber-300">
                              {value.toFixed(2)}x
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[10px] text-slate-400">{entry.name}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3">
                    <p className="t-eyebrow mb-1.5">Stake</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STAKE_CHIP_VALUES.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setStake(value)}
                          data-testid={`detail-stake-${value}`}
                          className={`font-mono-tabular h-9 rounded-[9px] border text-[11.5px] transition-all duration-200 ${
                            stake === value
                              ? 'border-amber-300/80 bg-amber-500/15 text-amber-200'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25'
                          }`}
                        >
                          {value >= 1000 ? `${value / 1000}K` : value}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div>
                      <p className="text-[10px] text-slate-500">
                        Backing {side === 'A' ? match.sideA.tag : match.sideB.tag}
                        {' \u00b7 '}
                        {stake.toLocaleString()} PTS
                      </p>
                      <p className="font-mono-tabular text-[13px] font-bold text-emerald-300">
                        Est. return {projectedReturn.toLocaleString()} PTS
                      </p>
                    </div>
                    <AaaButton
                      variant="primary"
                      size="sm"
                      accent="#34d399"
                      icon="check"
                      data-testid="detail-confirm-prediction"
                      onClick={() => onConfirmPrediction(match.id, side, stake)}
                    >
                      Back odds
                    </AaaButton>
                  </div>
                </div>

                <div className="panel-flat rounded-[14px] p-3.5">
                  <p className="t-eyebrow mb-2">Fan Rally</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['A', 'B'] as const).map((s) => {
                      const entry = s === 'A' ? match.sideA : match.sideB;
                      const supported = match.fanSupport.userSupportedSide === s;
                      return (
                        <AaaButton
                          key={s}
                          variant={supported ? 'secondary' : 'ghost'}
                          size="sm"
                          accent={s === 'A' ? accent : theme.secondaryHex}
                          selected={supported}
                          icon="megaphone"
                          data-testid={`detail-rally-${s.toLowerCase()}`}
                          onClick={() => onRally(match.id, s)}
                        >
                          Rally {entry.tag}
                        </AaaButton>
                      );
                    })}
                  </div>
                </div>

                <p className="font-mono-tabular text-center text-[10px] text-slate-500">
                  {match.status === 'UPCOMING'
                    ? `Market closes in ${formatCountdown(match.scheduledAt, nowMs)}`
                    : match.status === 'COMPLETED'
                      ? 'Market settled · payouts distributed'
                      : 'Market live · odds update every 30 seconds'}
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sticky actions */}
        <footer className="relative flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.08] bg-[#070c15] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3">
          <div className="flex items-center gap-2">
            <AaaButton
              variant={match.userJoined ? 'secondary' : 'primary'}
              size="md"
              accent={match.userJoined ? '#34d399' : accent}
              selected={match.userJoined}
              icon={match.userJoined ? 'check' : 'plus'}
              data-testid={`detail-join-${match.id}`}
              onClick={() => onJoinToggle(match.id)}
            >
              {match.userJoined ? 'Joined' : 'Join match'}
            </AaaButton>
            <AaaButton
              variant="ghost"
              size="md"
              iconOnly
              icon="heart"
              accent="#fb7185"
              selected={match.userLiked}
              aria-label={`Like ${match.title}`}
              onClick={() => onLikeToggle(match.id)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <DisciplineEmblem discipline={match.discipline} size={20} className="text-slate-500" />
            <span className="font-mono-tabular text-[10px] text-slate-500">
              {match.likesCount.toLocaleString()} likes
            </span>
          </div>
        </footer>
      </motion.section>
    </motion.div>
  );
}

function CompareRow({
  label,
  a,
  b,
  aPct,
  bPct,
  accent,
  accent2,
}: {
  label: string;
  a: string;
  b: string;
  aPct: number;
  bPct: number;
  accent: string;
  accent2: string;
}) {
  const total = Math.max(1, aPct + bPct);
  return (
    <div className="panel-flat rounded-[12px] px-3 py-2.5">
      <div className="font-mono-tabular mb-1.5 flex items-center justify-between text-[11px]">
        <span style={{ color: accent }}>{a}</span>
        <span className="text-[9.5px] uppercase tracking-[0.14em] text-slate-500">{label}</span>
        <span style={{ color: accent2 }}>{b}</span>
      </div>
      <div className="flex h-[5px] gap-[2px] overflow-hidden rounded-full bg-black/50">
        <div
          className="h-full rounded-l-full transition-[width] duration-500"
          style={{ width: `${(aPct / total) * 100}%`, background: accent }}
        />
        <div
          className="h-full rounded-r-full transition-[width] duration-500"
          style={{ width: `${(bPct / total) * 100}%`, background: accent2 }}
        />
      </div>
    </div>
  );
}
