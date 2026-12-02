import { memo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import type { CompetitionMatch } from '../../types/competitions';
import {
  computeFanSplit,
  formatMatchClock,
  resolveMatchScore,
  totalFanbase,
} from '../../utils/competitionsLogic';
import { worldFor, type DisciplineWorld } from '../../utils/disciplineWorlds';
import { ArenaIcon } from '../ui/ArenaIcons';
import { AaaButton, Meter, StatusPill, TeamCrest } from '../ui/ArenaUI';

export interface GameMatchCardProps {
  match: CompetitionMatch;
  nowMs?: number;
  index?: number;
  onJoinToggle: (matchId: string) => void;
  onLikeToggle: (matchId: string) => void;
  onOpenOddsSheet: (match: CompetitionMatch, focus: 'odds' | 'rally') => void;
  onInspect?: (match: CompetitionMatch) => void;
}

/* ------------------------------------------------------------------ shared */

function ActionRail({
  match,
  world,
  onJoinToggle,
  onLikeToggle,
  onOpenOddsSheet,
}: GameMatchCardProps & { world: DisciplineWorld }) {
  return (
    <div className="relative flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2.5">
      <AaaButton
        variant={match.userJoined ? 'secondary' : 'primary'}
        size="sm"
        accent={match.userJoined ? '#34d399' : world.accent}
        selected={match.userJoined}
        icon={match.userJoined ? 'check' : 'plus'}
        data-testid={`match-join-${match.id}`}
        aria-label={match.userJoined ? `Leave ${match.title}` : `Join ${match.title}`}
        aria-pressed={match.userJoined}
        onClick={(event) => {
          event.stopPropagation();
          onJoinToggle(match.id);
        }}
      >
        {match.userJoined ? 'In lobby' : 'Join'}
      </AaaButton>

      <div className="flex items-center gap-1.5" onClick={(event) => event.stopPropagation()}>
        <AaaButton
          variant="ghost"
          size="sm"
          iconOnly
          icon="heart"
          accent="#fb7185"
          selected={match.userLiked}
          data-testid={`match-like-${match.id}`}
          aria-label={`Like ${match.title}`}
          aria-pressed={match.userLiked}
          onClick={() => onLikeToggle(match.id)}
        />
        <AaaButton
          variant="ghost"
          size="sm"
          iconOnly
          icon="megaphone"
          accent={world.accent2}
          selected={match.fanSupport.userSupportedSide !== null}
          data-testid={`match-rally-${match.id}`}
          aria-label={`Open fan rally for ${match.title}`}
          onClick={() => onOpenOddsSheet(match, 'rally')}
        />
        <AaaButton
          variant="ghost"
          size="sm"
          iconOnly
          icon="chart"
          accent={world.hot}
          selected={match.predictionOdds.userBackedSide != null}
          data-testid={`match-odds-${match.id}`}
          aria-label={`Open live odds and prediction for ${match.title}`}
          onClick={() => onOpenOddsSheet(match, 'odds')}
        />
        <span className="font-mono-tabular ml-0.5 hidden text-[10px] text-slate-500 sm:inline">
          {match.likesCount.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function CardShell({
  match,
  world,
  index = 0,
  children,
  onInspect,
}: {
  match: CompetitionMatch;
  world: DisciplineWorld;
  index?: number;
  children: ReactNode;
  onInspect?: (m: CompetitionMatch) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.article
      data-testid={`competition-card-${match.id}`}
      data-card-variant={world.hud}
      data-match-status={match.status}
      style={{ '--accent': world.accent } as CSSProperties}
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.5, delay: Math.min(index * 0.06, 0.4), ease: [0.16, 1, 0.3, 1] }
      }
      className="world-panel group cursor-pointer"
      onClick={onInspect ? () => onInspect(match) : undefined}
    >
      {children}
    </motion.article>
  );
}

/* --------------------------------------------------------------- football */

function FootballCard(props: GameMatchCardProps & { world: DisciplineWorld }) {
  const { match, world, nowMs = Date.now() } = props;
  const fc = match.fcMeta;
  const score = resolveMatchScore(match);
  const split = computeFanSplit(match.fanSupport.sideAFans, match.fanSupport.sideBFans);
  const live = match.status === 'LIVE' || match.status === 'FINALS';

  return (
    <>
      <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/30 px-3 py-1.5">
        <span className="t-stencil truncate text-[9px]" style={{ color: world.accent }}>
          {fc?.divisionLabel ?? match.formatLabel}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono-tabular text-[9px] uppercase tracking-[0.12em] text-slate-400">
            {live ? (fc?.matchPhase ?? 'LIVE') : formatMatchClock(match, nowMs)}
          </span>
          <StatusPill status={match.status} />
        </span>
      </div>

      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-3">
        {[match.sideA, match.sideB].map((team, idx) => {
          const isA = idx === 0;
          const tone = isA ? world.accent : world.accent2;
          return (
            <div
              key={team.id}
              className={`flex min-w-0 items-center gap-2 ${isA ? '' : 'order-2 flex-row-reverse text-right'}`}
            >
              <TeamCrest
                tag={team.tag}
                accent={tone}
                accent2={isA ? world.accent2 : world.accent}
                size={36}
              />
              <div className="min-w-0">
                <p className="font-display line-clamp-2 text-[12px] font-bold leading-tight text-white">
                  {team.name}
                </p>
                <p
                  className="font-mono-tabular truncate text-[9px] uppercase tracking-[0.1em]"
                  style={{ color: tone }}
                >
                  {isA ? fc?.formationA : fc?.formationB}
                </p>
              </div>
            </div>
          );
        })}

        <div
          className="order-1 flex shrink-0 items-baseline gap-1.5 bg-black/45 px-2.5 py-1"
          style={{
            border: `1px solid ${world.accent}4d`,
            borderRadius: '2px 10px 2px 10px',
          }}
        >
          <span className="t-slab text-[21px] leading-none text-white">{score?.a ?? '–'}</span>
          <span className="text-[10px] text-slate-600">:</span>
          <span className="t-slab text-[21px] leading-none text-white">{score?.b ?? '–'}</span>
        </div>
      </div>

      <div className="pitch-stripes h-1.5 w-full opacity-70" aria-hidden="true" />

      <div className="relative px-3 py-2">
        <div className="flex items-center justify-between">
          <span className="font-mono-tabular truncate text-[9px] uppercase tracking-[0.1em] text-slate-400">
            {fc?.stadiumName ?? match.title}
          </span>
          <span className="font-mono-tabular shrink-0 text-[9px] text-slate-500">
            {totalFanbase(match).toLocaleString()}
          </span>
        </div>
        <Meter
          value={split.sideAPct}
          colorFrom={world.accent}
          colorTo={world.accent2}
          height={3}
          className="mt-1.5"
        />
      </div>

      <ActionRail {...props} />
    </>
  );
}

/* ------------------------------------------------------------------- CS2 */

function TacticalCard(props: GameMatchCardProps & { world: DisciplineWorld }) {
  const { match, world, nowMs = Date.now() } = props;
  const cs = match.cs2Meta;
  const score = resolveMatchScore(match);
  const round = Number(score?.a ?? 0) + Number(score?.b ?? 0) + 1;
  const bankA = `$${(18 + Number(score?.a ?? 0) * 0.6).toFixed(1)}k`;
  const bankB = `$${(18 + Number(score?.b ?? 0) * 0.6).toFixed(1)}k`;

  return (
    <>
      <span className="scan-bar" aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/50 px-3 py-1.5">
        <span className="t-stencil truncate text-[9.5px]" style={{ color: world.accent }}>
          {cs?.mapTag ?? 'de_mirage'} · {cs?.modeVariant ?? '5v5'}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span
            className="font-mono-tabular text-[9px] uppercase tracking-[0.12em]"
            style={{ color: world.accent2 }}
          >
            R{round}
          </span>
          <StatusPill status={match.status} />
        </span>
      </div>

      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center">
        {[match.sideA, match.sideB].map((team, idx) => {
          const isA = idx === 0;
          const tone = isA ? world.accent : world.accent2;
          return (
            <div
              key={team.id}
              className={`flex min-w-0 items-center gap-2 px-3 py-2.5 ${
                isA ? '' : 'order-2 flex-row-reverse text-right'
              }`}
            >
              <TeamCrest
                tag={team.tag}
                accent={tone}
                accent2={isA ? world.accent2 : world.accent}
                size={30}
              />
              <div className="min-w-0">
                <p className="t-stencil truncate text-[11px] text-white">{team.tag}</p>
                <p className="font-mono-tabular truncate text-[9px] text-slate-500">
                  {isA ? bankA : bankB} bank
                </p>
              </div>
            </div>
          );
        })}

        <div className="order-1 flex shrink-0 flex-col items-center border-x border-white/10 bg-black/40 px-2.5 py-1.5">
          <div className="flex items-baseline gap-1">
            <span className="t-stencil text-[20px] leading-none" style={{ color: world.accent }}>
              {score?.a ?? 0}
            </span>
            <span className="text-[9px] text-slate-600">:</span>
            <span className="t-stencil text-[20px] leading-none" style={{ color: world.accent2 }}>
              {score?.b ?? 0}
            </span>
          </div>
          <span className="font-mono-tabular text-[8px] uppercase tracking-[0.14em] text-slate-500">
            {formatMatchClock(match, nowMs)}
          </span>
        </div>
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 px-3 py-1.5">
        <span className="font-mono-tabular truncate text-[9px] uppercase tracking-[0.1em] text-slate-500">
          {cs?.serverRegion ?? '128 tick'} · {cs?.economyAvg ?? 'live'}
        </span>
        <span className="font-mono-tabular shrink-0 text-[9px] text-slate-500">
          {totalFanbase(match).toLocaleString()} watching
        </span>
      </div>

      <ActionRail {...props} />
    </>
  );
}

/* -------------------------------------------------------------------- COD */

function OpsCard(props: GameMatchCardProps & { world: DisciplineWorld }) {
  const { match, world } = props;
  const cod = match.codMeta;

  return (
    <>
      <div className="hazard-strip h-1 w-full" aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5">
        <span className="t-impact truncate text-[11px]" style={{ color: world.accent }}>
          {cod?.ruleset ?? 'OPS'} · {cod?.squadSizeLabel ?? match.formatLabel}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono-tabular text-[9px]" style={{ color: world.accent2 }}>
            {cod?.pingMs ?? 16}ms
          </span>
          <StatusPill status={match.status} />
        </span>
      </div>

      <div className="relative grid grid-cols-2 divide-x divide-white/10">
        {[match.sideA, match.sideB].map((team, idx) => {
          const tone = idx === 0 ? world.accent : world.accent2;
          const filled = team.rosterFilled ?? 4;
          const max = team.rosterMax ?? 4;
          return (
            <div key={team.id} className="flex min-w-0 flex-col gap-1.5 p-2.5">
              <div className="flex items-center gap-2">
                <TeamCrest
                  tag={team.tag}
                  accent={tone}
                  accent2={idx === 0 ? world.accent2 : world.accent}
                  size={26}
                />
                <p className="t-impact truncate text-[12px] text-white">{team.tag}</p>
              </div>
              <div className="flex gap-1" aria-hidden="true">
                {Array.from({ length: max }).map((_, slot) => (
                  <span
                    key={slot}
                    className="h-1.5 flex-1 rounded-[1px]"
                    style={{ background: slot < filled ? tone : 'rgba(255,255,255,0.13)' }}
                  />
                ))}
              </div>
              <p className="font-mono-tabular truncate text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                {filled}/{max} · {team.winRatePct}% WR
              </p>
            </div>
          );
        })}
      </div>

      <div className="relative flex items-center justify-between gap-2 border-t border-white/10 px-3 py-1.5">
        <span className="t-impact truncate text-[10px] text-slate-300">
          {cod?.killTarget ?? match.title}
        </span>
        <span className="font-mono-tabular shrink-0 text-[9px]" style={{ color: world.accent }}>
          {cod?.dropZone ?? 'Verdansk'}
        </span>
      </div>

      <ActionRail {...props} />
    </>
  );
}

/* ------------------------------------------------------------------- MOBA */

function DraftCard(props: GameMatchCardProps & { world: DisciplineWorld }) {
  const { match, world } = props;
  const moba = match.mobaMeta;
  const picksA = (moba?.pickPhaseA ?? 'Invoker · Faceless').split('·');
  const picksB = (moba?.pickPhaseB ?? 'Storm · Morphling').split('·');

  return (
    <>
      <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/35 px-3 py-1.5">
        <span className="t-stencil truncate text-[9px]" style={{ color: world.accent }}>
          {moba?.draftMode ?? "Captain's Mode"} · {moba?.patchTag ?? '7.38'}
        </span>
        <StatusPill status={match.status} />
      </div>

      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-1 px-2 py-2.5">
        {[match.sideA, match.sideB].map((team, idx) => {
          const isA = idx === 0;
          const tone = isA ? world.accent : world.accent2;
          const picks = isA ? picksA : picksB;
          return (
            <div
              key={team.id}
              className={`flex min-w-0 flex-col gap-1 ${isA ? '' : 'order-2 items-end text-right'}`}
            >
              <div className={`flex items-center gap-1.5 ${isA ? '' : 'flex-row-reverse'}`}>
                <TeamCrest
                  tag={team.tag}
                  accent={tone}
                  accent2={isA ? world.accent2 : world.accent}
                  size={24}
                />
                <p className="font-display truncate text-[11px] font-bold text-white">{team.tag}</p>
              </div>
              {picks.map((pick) => (
                <span
                  key={pick}
                  className="w-full truncate rounded-[2px] border px-1 py-0.5 text-[8.5px] uppercase tracking-[0.06em]"
                  style={{ borderColor: `${tone}44`, background: `${tone}14`, color: `${tone}cc` }}
                >
                  {pick.trim()}
                </span>
              ))}
            </div>
          );
        })}

        <span
          className="order-1 mx-1 flex h-8 w-8 rotate-45 items-center justify-center border"
          style={{ borderColor: `${world.accent}66`, background: `${world.accent}12` }}
          aria-hidden="true"
        >
          <span
            className="-rotate-45 font-display text-[8px] font-bold"
            style={{ color: world.accent }}
          >
            VS
          </span>
        </span>
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 px-3 py-1.5">
        <span className="font-mono-tabular truncate text-[9px] uppercase tracking-[0.1em] text-slate-500">
          {moba?.lanePriority ?? 'Mid prio'}
        </span>
        <span className="font-mono-tabular shrink-0 text-[9px] text-slate-500">
          {totalFanbase(match).toLocaleString()} fans
        </span>
      </div>

      <ActionRail {...props} />
    </>
  );
}

/* --------------------------------------------------------------- fighting */

function VersusCard(props: GameMatchCardProps & { world: DisciplineWorld }) {
  const { match, world } = props;
  const fg = match.fightingMeta;

  return (
    <>
      <div
        className="absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background: `linear-gradient(115deg, ${world.accent}1f, transparent 48%, ${world.accent2}1f)`,
        }}
      />
      <div className="relative flex items-center justify-between border-b border-white/10 px-3 py-1.5">
        <span className="t-impact truncate text-[10px]" style={{ color: world.accent }}>
          {fg?.setRule ?? 'FT3'}
        </span>
        <StatusPill status={match.status} />
      </div>

      <div className="relative grid grid-cols-2">
        {[match.sideA, match.sideB].map((team, idx) => {
          const isA = idx === 0;
          const tone = isA ? world.accent : world.accent2;
          return (
            <div
              key={team.id}
              className={`flex flex-col gap-0.5 p-2.5 ${isA ? 'items-start' : 'items-end text-right'}`}
            >
              <p
                className="t-impact max-w-full truncate text-[13px] leading-tight text-white"
                style={{ textShadow: `0 0 18px ${tone}77` }}
              >
                {team.name}
              </p>
              <p
                className="font-mono-tabular text-[8.5px] uppercase tracking-[0.1em]"
                style={{ color: tone }}
              >
                {isA ? (fg?.styleA ?? 'Rush') : (fg?.styleB ?? 'Counter')} ·{' '}
                {isA ? (fg?.streakA ?? 0) : (fg?.streakB ?? 0)}W
              </p>
            </div>
          );
        })}
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-[10px] font-extrabold italic text-white"
          style={{
            background: '#0a0508',
            border: `1px solid ${world.accent}77`,
            clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
          }}
          aria-hidden="true"
        >
          VS
        </span>
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 px-3 py-1.5">
        <span className="font-mono-tabular truncate text-[9px] uppercase tracking-[0.1em] text-slate-500">
          {fg?.stageName ?? 'Main stage'}
        </span>
        <span className="font-mono-tabular shrink-0 text-[9px] text-slate-500">
          {totalFanbase(match).toLocaleString()}
        </span>
      </div>

      <ActionRail {...props} />
    </>
  );
}

/* ------------------------------------------------------------------ export */

export const GameMatchCard = memo(function GameMatchCard(props: GameMatchCardProps) {
  const world = worldFor(props.match.discipline);
  return (
    <CardShell world={world} match={props.match} index={props.index} onInspect={props.onInspect}>
      {world.hud === 'broadcast' ? <FootballCard {...props} world={world} /> : null}
      {world.hud === 'tactical' ? <TacticalCard {...props} world={world} /> : null}
      {world.hud === 'ops' ? <OpsCard {...props} world={world} /> : null}
      {world.hud === 'arcane' ? <DraftCard {...props} world={world} /> : null}
      {world.hud === 'versus' ? <VersusCard {...props} world={world} /> : null}
    </CardShell>
  );
});

/** Compact world-tinted card used by the command-deck rail. */
export function GameMatchMiniCard({
  match,
  onInspect,
}: {
  match: CompetitionMatch;
  onInspect: (match: CompetitionMatch) => void;
}) {
  const world = worldFor(match.discipline);
  const score = resolveMatchScore(match);

  return (
    <button
      type="button"
      onClick={() => onInspect(match)}
      style={{ '--accent': world.accent } as CSSProperties}
      className="stage-tile group w-[220px] shrink-0 snap-start bg-[linear-gradient(160deg,var(--world-panel-from),var(--world-panel-to))] p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10"
        style={{ background: `linear-gradient(180deg, ${world.accent}26, transparent)` }}
      />
      <span className="relative flex items-center justify-between">
        <span className="t-stencil text-[8px]" style={{ color: world.accent }}>
          {world.codename}
        </span>
        <StatusPill status={match.status} />
      </span>
      <span className="relative mt-2 flex items-baseline justify-between gap-1">
        <span className="font-display truncate text-[12px] font-bold text-white">
          {match.sideA.tag} {score ? score.a : ''}
        </span>
        <span className="font-mono-tabular text-[9px] text-slate-500">vs</span>
        <span className="font-display truncate text-[12px] font-bold text-white">
          {score ? score.b : ''} {match.sideB.tag}
        </span>
      </span>
      <span className="relative mt-1 block truncate text-[9.5px] text-slate-400">{match.title}</span>
      <span className="relative mt-1.5 flex items-center justify-between">
        <span className="font-mono-tabular text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
          {match.formatLabel}
        </span>
        <ArenaIcon
          name="arrowRight"
          size={12}
          className="text-slate-500 transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </span>
    </button>
  );
}
