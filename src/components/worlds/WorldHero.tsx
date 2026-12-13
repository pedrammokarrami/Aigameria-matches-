import type { CSSProperties } from 'react';
import type { CompetitionMatch } from '../../types/competitions';
import {
  computeFanSplit,
  formatMatchClock,
  resolveMatchScore,
  totalFanbase,
} from '../../utils/competitionsLogic';
import type { DisciplineWorld } from '../../utils/disciplineWorlds';
import { AaaButton, Meter, TeamCrest } from '../ui/ArenaUI';

interface WorldHeroProps {
  world: DisciplineWorld;
  match: CompetitionMatch | null;
  nowMs: number;
  onOpen: (match: CompetitionMatch) => void;
  onOdds: (match: CompetitionMatch) => void;
}

const edge = { borderRadius: '4px 26px 4px 26px' } as CSSProperties;

function FormDots({ wins = 0, tone }: { wins: number; tone: string }) {
  const pattern = ['#ffffff', tone, '#ffffff', tone === '#34d399' ? '#f87171' : '#ffffff', tone];
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {pattern.map((c, i) => (
        <span
          key={i}
          className="h-[7px] w-[7px] rounded-full"
          style={{
            background: i < Math.max(2, Math.round(wins / 20)) ? c : 'rgba(255,255,255,0.16)',
            boxShadow: i < Math.max(2, Math.round(wins / 20)) ? `0 0 6px ${c}88` : 'none',
          }}
        />
      ))}
    </span>
  );
}

/** The match's own round or stage; nothing is drawn when the API has none. */
function RoundLabel({ label, className }: { label: string; className: string }) {
  if (!label) return null;
  return <span className={className}>{label}</span>;
}

function HeroActions({
  match,
  world,
  onOpen,
  onOdds,
}: {
  match: CompetitionMatch;
  world: DisciplineWorld;
  onOpen: (m: CompetitionMatch) => void;
  onOdds: (m: CompetitionMatch) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <AaaButton
        variant="primary"
        size="md"
        icon="play"
        accent={world.accent}
        onClick={() => onOpen(match)}
        data-testid="hero-open-match"
      >
        Enter {world.hud === 'broadcast' ? 'matchday' : world.hud === 'tactical' ? 'server' : 'match'}
      </AaaButton>
      <AaaButton
        variant="secondary"
        size="md"
        icon="chart"
        accent={world.accent2}
        onClick={() => onOdds(match)}
        data-testid="hero-live-odds"
      >
        Live market
      </AaaButton>
      <span className="font-mono-tabular ml-auto hidden text-[10px] text-slate-500 sm:inline">
        {match.predictionOdds.totalPoolVolume.toLocaleString()} PTS pool
      </span>
    </div>
  );
}

/**
 * Discipline-native lobby hero. Each game renders its own framing: a football
 * broadcast scorebug, a CS2 tactical briefing, a COD deployment board, a MOBA
 * draft room, or a fighting-game versus split.
 */
export function WorldHero({ world, match, nowMs, onOpen, onOdds }: WorldHeroProps) {
  if (!match) {
    return (
      <section
        style={{ ...edge, borderColor: `${world.accent}44`, background: world.panelFrom }}
        className="border p-5 text-center"
      >
        <p className="t-stencil text-[10px]" style={{ color: world.accent }}>
          {world.codename}
        </p>
        <p className="font-display mt-1 text-[15px] font-bold text-slate-100">
          No live action in this world yet
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          Schedule a challenge or switch world to see open lobbies.
        </p>
      </section>
    );
  }

  const score = resolveMatchScore(match);
  const split = computeFanSplit(match.fanSupport.sideAFans, match.fanSupport.sideBFans);
  const clock = formatMatchClock(match, nowMs);
  const roundLabel = match.roundLabel ?? match.stageLabel ?? '';

  if (world.hud === 'broadcast') {
    const fc = match.fcMeta;
    return (
      <section
        aria-label="Matchday lobby"
        data-world="fc27"
        style={{ ...edge, '--accent': world.accent } as CSSProperties}
        className="world-panel relative p-0"
      >
        <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/35 px-3 py-2">
          <span className="t-stencil text-[9.5px]" style={{ color: world.accent }}>
            {fc?.divisionLabel ?? 'MATCHDAY'}
          </span>
          <span className="flex items-center gap-2">
            <span className="pill pill-live">
              <span className="live-dot" aria-hidden="true" />
              {clock}
            </span>
            <RoundLabel
              className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] text-slate-400"
              label={roundLabel}
            />
          </span>
        </div>

        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-4">
          <div className="flex min-w-0 flex-col items-center gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <TeamCrest tag={match.sideA.tag} accent={world.accent} accent2={world.accent2} size={50} />
            <div className="min-w-0 text-center sm:text-left">
              <p className="font-display truncate text-[13px] font-bold text-white sm:text-[16px]">
                {match.sideA.name}
              </p>
              <p className="font-mono-tabular text-[9px] uppercase tracking-[0.12em] text-slate-400">
                {fc?.formationA ?? '4-3-3'} · {match.sideA.winRatePct}% WR
              </p>
              <span className="mt-1 hidden sm:block">
                <FormDots wins={match.sideA.winRatePct} tone={world.accent} />
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="flex items-baseline gap-2 px-4 py-1.5"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.1), rgba(0,0,0,0.5))',
                border: `1px solid ${world.accent}55`,
                borderRadius: '3px 12px 3px 12px',
              }}
            >
              <span className="t-slab text-[30px] leading-none text-white">{score?.a ?? '–'}</span>
              <span className="text-[13px] font-bold text-slate-500">:</span>
              <span className="t-slab text-[30px] leading-none text-white">{score?.b ?? '–'}</span>
            </div>
            <span className="font-mono-tabular mt-1.5 text-[9px] uppercase tracking-[0.16em] text-slate-400">
              {fc?.stadiumName ?? match.formatLabel}
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-3">
            <TeamCrest tag={match.sideB.tag} accent={world.accent2} accent2={world.accent} size={50} />
            <div className="min-w-0 text-center sm:text-right">
              <p className="font-display truncate text-[13px] font-bold text-white sm:text-[16px]">
                {match.sideB.name}
              </p>
              <p className="font-mono-tabular text-[9px] uppercase tracking-[0.12em] text-slate-400">
                {fc?.formationB ?? '4-2-3-1'} · {match.sideB.winRatePct}% WR
              </p>
              <span className="mt-1 hidden justify-end sm:flex">
                <FormDots wins={match.sideB.winRatePct} tone={world.accent2} />
              </span>
            </div>
          </div>
        </div>

        <div className="pitch-stripes absolute inset-x-0 bottom-[74px] h-10 opacity-60" aria-hidden="true" />
        <div className="relative border-t border-white/10 px-3 py-3">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
              {match.title}
            </span>
            <span className="font-mono-tabular text-[9.5px] text-slate-400">
              {totalFanbase(match).toLocaleString()} in the stands
            </span>
          </div>
          <Meter value={split.sideAPct} colorFrom={world.accent} colorTo={world.accent2} height={4} className="mt-2" />
          <HeroActions match={match} world={world} onOpen={onOpen} onOdds={onOdds} />
        </div>
      </section>
    );
  }

  if (world.hud === 'tactical') {
    const cs = match.cs2Meta;
    return (
      <section
        aria-label="Tactical briefing"
        data-world="cs2"
        style={{ '--accent': world.accent } as CSSProperties}
        className="world-panel relative p-0"
      >
        <span className="scan-bar" aria-hidden="true" />
        <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/55 px-3 py-2">
          <span className="t-stencil text-[10px]" style={{ color: world.accent }}>
            {cs?.mapTag ?? 'de_mirage'} · {cs?.modeVariant ?? match.formatLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="pill" style={{ borderColor: `${world.accent2}66`, color: world.accent2 }}>
              {cs?.serverRegion ?? '128 tick'}
            </span>
            <span className="pill pill-live">
              <span className="live-dot" aria-hidden="true" />
              {clock}
            </span>
          </span>
        </div>

        <div className="relative grid grid-cols-[1fr_auto_1fr] items-stretch">
          {[match.sideA, match.sideB].map((team, idx) => {
            const isA = idx === 0;
            const money = isA ? '$24.6k' : '$19.8k';
            const tone = isA ? world.accent : world.accent2;
            return (
              <div
                key={team.id}
                className={`flex min-w-0 flex-col gap-2 p-3 ${isA ? '' : 'items-end text-right'}`}
                style={{ order: isA ? 0 : 2 }}
              >
                <div className={`flex items-center gap-2 ${isA ? '' : 'flex-row-reverse'}`}>
                  <TeamCrest tag={team.tag} accent={tone} accent2={isA ? world.accent2 : world.accent} size={34} />
                  <div className="min-w-0">
                    <p className="t-stencil truncate text-[11px]" style={{ color: tone }}>
                      {team.tag}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">{team.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[9px] uppercase tracking-[0.1em] text-slate-500">
                    BANK {money}
                  </span>
                </div>
                <div className="flex w-full flex-col gap-1">
                  {[0, 1].map((bar) => (
                    <span
                      key={bar}
                      className="block h-[3px] w-full overflow-hidden rounded-sm bg-white/10"
                    >
                      <span
                        className="block h-full"
                        style={{
                          width: bar === 0 ? '68%' : '42%',
                          background: bar === 0 ? tone : `${tone}66`,
                        }}
                      />
                    </span>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="order-1 flex flex-col items-center justify-center gap-1 border-x border-white/10 bg-black/45 px-3">
            <span className="t-stencil text-[9px] text-slate-500">SCORE</span>
            <div className="flex items-baseline gap-1.5">
              <span className="t-stencil text-[26px] leading-none" style={{ color: world.accent }}>
                {score?.a ?? 0}
              </span>
              <span className="text-[11px] text-slate-600">:</span>
              <span className="t-stencil text-[26px] leading-none" style={{ color: world.accent2 }}>
                {score?.b ?? 0}
              </span>
            </div>
            <RoundLabel
              className="font-mono-tabular text-[8.5px] uppercase tracking-[0.14em] text-slate-500"
              label={roundLabel}
            />
          </div>
        </div>

        <div className="relative border-t border-white/10 px-3 py-3">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
              {match.title} · {cs?.economyAvg ?? 'live economy'}
            </span>
            <span className="font-mono-tabular text-[9.5px] text-slate-400">
              {totalFanbase(match).toLocaleString()} watching
            </span>
          </div>
          <HeroActions match={match} world={world} onOpen={onOpen} onOdds={onOdds} />
        </div>
      </section>
    );
  }

  if (world.hud === 'ops') {
    const cod = match.codMeta;
    return (
      <section
        aria-label="Deployment briefing"
        data-world="cod"
        style={{ '--accent': world.accent } as CSSProperties}
        className="world-panel relative p-0"
      >
        <div className="hazard-strip h-1.5 w-full" aria-hidden="true" />
        <div className="relative flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
          <span className="t-impact text-[12px]" style={{ color: world.accent }}>
            {cod?.ruleset ?? 'OPS'} · {cod?.squadSizeLabel ?? match.formatLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="pill" style={{ borderColor: `${world.accent2}66`, color: world.accent2 }}>
              {cod?.pingMs ?? 16}ms
            </span>
            <span className="pill pill-live">
              <span className="live-dot" aria-hidden="true" />
              {clock}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-2 divide-x divide-white/10">
          {[match.sideA, match.sideB].map((team, idx) => {
            const tone = idx === 0 ? world.accent : world.accent2;
            const filled = team.rosterFilled ?? 4;
            const max = team.rosterMax ?? 4;
            return (
              <div key={team.id} className="flex flex-col gap-2 p-3">
                <div className="flex items-center gap-2">
                  <TeamCrest tag={team.tag} accent={tone} accent2={idx === 0 ? world.accent2 : world.accent} size={30} />
                  <div className="min-w-0">
                    <p className="t-impact truncate text-[13px] text-white">{team.name}</p>
                    <p className="font-mono-tabular text-[9px] uppercase tracking-[0.1em] text-slate-500">
                      {team.mmrOrRank}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: max }).map((_, slot) => (
                    <span
                      key={slot}
                      className="h-4 flex-1 rounded-[2px] border"
                      style={{
                        borderColor: slot < filled ? tone : 'rgba(255,255,255,0.14)',
                        background: slot < filled ? `${tone}55` : 'transparent',
                      }}
                    />
                  ))}
                </div>
                <span className="font-mono-tabular text-[9px] uppercase tracking-[0.1em] text-slate-500">
                  {filled}/{max} operators · {team.winRatePct}% WR
                </span>
              </div>
            );
          })}
        </div>

        <div className="relative grid grid-cols-2 gap-2 border-t border-white/10 px-3 py-2.5">
          <div>
            <p className="font-mono-tabular text-[8.5px] uppercase tracking-[0.14em] text-slate-500">
              Objective
            </p>
            <p className="t-impact mt-0.5 text-[12px] text-white">
              {cod?.killTarget ?? match.formatLabel}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono-tabular text-[8.5px] uppercase tracking-[0.14em] text-slate-500">
              Drop zone
            </p>
            <p className="t-impact mt-0.5 text-[12px]" style={{ color: world.accent }}>
              {cod?.dropZone ?? 'Verdansk'}
            </p>
          </div>
        </div>

        <div className="relative px-3 pb-3">
          <HeroActions match={match} world={world} onOpen={onOpen} onOdds={onOdds} />
        </div>
      </section>
    );
  }

  if (world.hud === 'arcane') {
    const moba = match.mobaMeta;
    const bans = ['Invoker', 'Storm', 'Morphling', 'Faceless', 'Puck'];
    return (
      <section
        aria-label="Draft room"
        data-world="moba"
        style={{ '--accent': world.accent } as CSSProperties}
        className="world-panel relative p-0"
      >
        <div className="relative flex items-center justify-between gap-2 border-b border-white/10 bg-black/40 px-3 py-2">
          <span className="t-stencil text-[9.5px]" style={{ color: world.accent }}>
            {moba?.draftMode ?? "Captain's Mode"} · {moba?.patchTag ?? 'Patch 7.38'}
          </span>
          <span className="pill pill-live">
            <span className="live-dot" aria-hidden="true" />
            {clock}
          </span>
        </div>

        <div className="border-b border-white/10 px-3 py-2">
          <p className="font-mono-tabular text-[8.5px] uppercase tracking-[0.16em] text-slate-500">
            Bans
          </p>
          <div className="mt-1 flex gap-1">
            {bans.map((hero) => (
              <span
                key={hero}
                className="flex-1 truncate rounded-[2px] border border-white/10 bg-black/50 px-1 py-1 text-center text-[8.5px] uppercase tracking-[0.06em] text-slate-500 line-through"
              >
                {hero}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-1 px-2 py-3">
          {[match.sideA, match.sideB].map((team, idx) => {
            const isA = idx === 0;
            const tone = isA ? world.accent : world.accent2;
            const picks = isA
              ? (moba?.pickPhaseA ?? 'Invoker · Faceless').split('·')
              : (moba?.pickPhaseB ?? 'Storm · Morphling').split('·');
            return (
              <div
                key={team.id}
                className={`flex min-w-0 flex-col gap-1.5 ${isA ? 'order-0' : 'order-2 items-end text-right'}`}
              >
                <div className={`flex items-center gap-2 ${isA ? '' : 'flex-row-reverse'}`}>
                  <TeamCrest tag={team.tag} accent={tone} accent2={isA ? world.accent2 : world.accent} size={30} />
                  <p className="font-display truncate text-[11.5px] font-bold text-white">{team.tag}</p>
                </div>
                {picks.map((pick) => (
                  <span
                    key={pick}
                    className="w-full truncate rounded-[3px] border px-1.5 py-1 text-[9.5px] uppercase tracking-[0.08em]"
                    style={{ borderColor: `${tone}55`, background: `${tone}18`, color: `${tone}dd` }}
                  >
                    {pick.trim()}
                  </span>
                ))}
              </div>
            );
          })}

          <div className="order-1 flex flex-col items-center justify-center px-2">
            <span
              className="flex h-11 w-11 items-center justify-center rotate-45 border"
              style={{ borderColor: `${world.accent}66`, background: `${world.accent}14` }}
              aria-hidden="true"
            >
              <span className="-rotate-45 font-display text-[10px] font-bold" style={{ color: world.accent }}>
                VS
              </span>
            </span>
            <span className="font-mono-tabular mt-2 text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
              {moba?.lanePriority ?? 'Mid prio'}
            </span>
          </div>
        </div>

        <div className="relative border-t border-white/10 px-3 py-3">
          <HeroActions match={match} world={world} onOpen={onOpen} onOdds={onOdds} />
        </div>
      </section>
    );
  }

  /* versus */
  const fg = match.fightingMeta;
  return (
    <section
      aria-label="Versus main stage"
      data-world="fighting"
      style={{ '--accent': world.accent } as CSSProperties}
      className="world-panel relative p-0"
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: `linear-gradient(112deg, ${world.accent}26 0%, transparent 46%, ${world.accent2}26 100%)`,
        }}
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="t-impact text-[11px]" style={{ color: world.accent }}>
          {fg?.setRule ?? 'FT3 · MAIN EVENT'}
        </span>
        <span className="pill pill-live">
          <span className="live-dot" aria-hidden="true" />
          {clock}
        </span>
      </div>

      <div className="relative grid grid-cols-2">
        {[match.sideA, match.sideB].map((team, idx) => {
          const isA = idx === 0;
          const tone = isA ? world.accent : world.accent2;
          return (
            <div
              key={team.id}
              className={`flex flex-col gap-1 p-3 ${isA ? 'items-start' : 'items-end text-right'}`}
            >
              <p
                className="t-impact truncate text-[16px] leading-none text-white"
                style={{ textShadow: `0 0 22px ${tone}88` }}
              >
                {team.name}
              </p>
              <p className="font-mono-tabular text-[9px] uppercase tracking-[0.12em]" style={{ color: tone }}>
                {isA ? (fg?.styleA ?? 'Rushdown') : (fg?.styleB ?? 'Counter')} ·{' '}
                {isA ? fg?.streakA ?? 0 : fg?.streakB ?? 0}W
              </p>
              <span className="mt-1 flex items-center gap-1">
                {Array.from({ length: 3 }).map((_, pip) => (
                  <span
                    key={pip}
                    className="h-2 w-5 skew-x-[-16deg]"
                    style={{ background: pip === 0 ? tone : `${tone}33` }}
                  />
                ))}
              </span>
            </div>
          );
        })}

        <span
          className="pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border text-[13px] font-extrabold italic"
          style={{
            borderColor: `${world.accent}77`,
            background: '#0a0508',
            color: '#fff',
            boxShadow: `0 0 26px -6px ${world.accent}`,
            clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
          }}
          aria-hidden="true"
        >
          VS
        </span>
      </div>

      <div className="relative border-t border-white/10 px-3 py-3">
        <div className="flex items-center justify-between">
          <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
            {fg?.stageName ?? 'Main stage'}
          </span>
          <RoundLabel
            className="font-mono-tabular text-[9.5px] text-slate-400"
            label={roundLabel}
          />
        </div>
        <HeroActions match={match} world={world} onOpen={onOpen} onOdds={onOdds} />
      </div>
    </section>
  );
}


