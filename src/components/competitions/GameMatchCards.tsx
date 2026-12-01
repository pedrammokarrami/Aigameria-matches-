import type { CompetitionMatch } from '../../types/competitions';
import { computeFanSplit, DISCIPLINE_THEMES } from '../../utils/competitionsLogic';
import { getActionButtonArt, getTeamCrestArt } from '../../utils/gameArtTextures';

interface GameMatchCardProps {
  match: CompetitionMatch;
  onJoinToggle: (matchId: string) => void;
  onLikeToggle: (matchId: string) => void;
  onOpenOddsSheet: (match: CompetitionMatch, focus: 'odds' | 'rally') => void;
}

function MatchCardActionBar({
  match,
  onJoinToggle,
  onLikeToggle,
  onOpenOddsSheet,
}: GameMatchCardProps) {
  return (
    <div className="flex items-center justify-between gap-2 pt-3 border-t-[0.5px] border-white/12">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          data-testid={`match-join-${match.id}`}
          aria-label={match.userJoined ? `Leave ${match.title}` : `Join ${match.title}`}
          title={match.userJoined ? 'Joined' : 'Join Match'}
          onClick={() => onJoinToggle(match.id)}
          className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
            match.userJoined
              ? 'border-emerald-300/75 bg-emerald-500/15 shadow-[0_0_16px_rgba(16,185,129,0.28)]'
              : 'border-white/20 bg-white/[0.04] hover:border-white/40'
          }`}
        >
          <img
            src={getActionButtonArt('join', match.userJoined)}
            alt=""
            className="w-full h-full rounded-[14px] object-cover pointer-events-none"
          />
        </button>
        <span className="text-xs font-medium text-slate-300 truncate">
          {match.userJoined ? 'Joined' : 'Join'}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          data-testid={`match-rally-${match.id}`}
          aria-label={`Open fan rally for ${match.title}`}
          title="Fan Rally"
          onClick={() => onOpenOddsSheet(match, 'rally')}
          className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
            match.fanSupport.userSupportedSide
              ? 'border-emerald-300/75 bg-emerald-500/15'
              : 'border-white/20 bg-white/[0.04] hover:border-white/40'
          }`}
        >
          <img
            src={getActionButtonArt('fan-rally', match.fanSupport.userSupportedSide !== null)}
            alt=""
            className="w-full h-full rounded-[14px] object-cover pointer-events-none"
          />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid={`match-like-${match.id}`}
            aria-label={`Like ${match.title}`}
            title="Like"
            onClick={() => onLikeToggle(match.id)}
            className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
              match.userLiked
                ? 'border-rose-300/80 bg-rose-500/15'
                : 'border-white/20 bg-white/[0.04] hover:border-white/40'
            }`}
          >
            <img
              src={getActionButtonArt('like', match.userLiked)}
              alt=""
              className="w-full h-full rounded-[14px] object-cover pointer-events-none"
            />
          </button>
          <span className="font-mono-tabular text-xs text-slate-300 hidden sm:inline">
            {match.likesCount.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          data-testid={`match-odds-${match.id}`}
          aria-label={`Open live odds and prediction for ${match.title}`}
          title="Live Odds & Prediction"
          onClick={() => onOpenOddsSheet(match, 'odds')}
          className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
            match.predictionOdds.userBackedSide
              ? 'border-amber-300/80 bg-amber-500/15'
              : 'border-white/20 bg-white/[0.04] hover:border-white/40'
          }`}
        >
          <img
            src={getActionButtonArt('odds', match.predictionOdds.userBackedSide !== null)}
            alt=""
            className="w-full h-full rounded-[14px] object-cover pointer-events-none"
          />
        </button>
      </div>
    </div>
  );
}

function FanCrowdBar({
  sideAFans,
  sideBFans,
  barColorA,
  barColorB,
}: {
  sideAFans: number;
  sideBFans: number;
  barColorA: string;
  barColorB: string;
}) {
  const split = computeFanSplit(sideAFans, sideBFans);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between font-mono-tabular text-[11px] text-slate-300">
        <span>
          {split.sideAPct}% · {sideAFans.toLocaleString()} {sideAFans === 1 ? 'fan' : 'fans'}
        </span>
        <span>
          {sideBFans.toLocaleString()} {sideBFans === 1 ? 'fan' : 'fans'} · {split.sideBPct}%
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden flex">
        <div
          className="h-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: `${split.sideAPct}%`, backgroundColor: barColorA }}
        />
        <div
          className="h-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: `${split.sideBPct}%`, backgroundColor: barColorB }}
        />
      </div>
    </div>
  );
}

export function GameMatchCard(props: GameMatchCardProps) {
  const { match } = props;
  const theme = DISCIPLINE_THEMES[match.discipline];

  // 1. EA Sports FC / FIFA — Football Broadcast Scorebug Card
  if (match.discipline === 'fc27') {
    const fc = match.fcMeta;
    return (
      <article
        data-testid={`competition-card-${match.id}`}
        data-card-variant="fc-scorebug"
        className="rounded-3xl border-[0.5px] border-emerald-300/25 bg-slate-950/60 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.5)] p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-mono-tabular font-semibold tracking-wider text-emerald-300 truncate">
              {fc?.divisionLabel ?? match.formatLabel}
            </span>
          </div>
          <span className="font-mono-tabular text-slate-300 shrink-0">
            {fc?.matchPhase ?? match.status}
          </span>
        </div>

        <div className="rounded-2xl border-[0.5px] border-white/12 bg-white/[0.04] p-3.5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={getTeamCrestArt(fc?.clubCrestA ?? match.sideA.tag, '#34d399', '#0284c7')}
                alt=""
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-bold text-slate-100 truncate">
                  {match.sideA.name}
                </p>
                <p className="font-mono-tabular text-[11px] text-emerald-300/90 truncate">
                  {fc?.formationA ?? '4-3-3'}
                </p>
              </div>
            </div>

            <div className="text-center px-2 py-1 rounded-xl bg-black/35 border-[0.5px] border-white/15 shrink-0">
              <p className="font-mono-tabular text-[11px] font-bold text-slate-100">
                {match.predictionOdds.sideAOdds.toFixed(2)}x · {match.predictionOdds.sideBOdds.toFixed(2)}x
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">{match.formatLabel}</p>
            </div>

            <div className="flex items-center justify-end gap-2 min-w-0 text-right">
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-bold text-slate-100 truncate">
                  {match.sideB.name}
                </p>
                <p className="font-mono-tabular text-[11px] text-sky-300/90 truncate">
                  {fc?.formationB ?? '4-2-3-1'}
                </p>
              </div>
              <img
                src={getTeamCrestArt(fc?.clubCrestB ?? match.sideB.tag, '#38bdf8', '#6366f1')}
                alt=""
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0"
              />
            </div>
          </div>
          {fc?.stadiumName && (
            <p className="text-[11px] text-slate-400 mt-2.5 text-center truncate">
              {match.title} · {fc.stadiumName}
            </p>
          )}
        </div>

        <FanCrowdBar
          sideAFans={match.fanSupport.sideAFans}
          sideBFans={match.fanSupport.sideBFans}
          barColorA="#34d399"
          barColorB="#38bdf8"
        />

        <MatchCardActionBar {...props} />
      </article>
    );
  }

  // 2. Counter-Strike 2 — Major Broadcast HUD Card
  if (match.discipline === 'cs2') {
    const cs = match.cs2Meta;
    return (
      <article
        data-testid={`competition-card-${match.id}`}
        data-card-variant="cs2-major-hud"
        className="rounded-3xl border-[0.5px] border-amber-300/25 bg-slate-950/60 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.5)] p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-tabular font-bold text-amber-300 uppercase">
              {cs?.mapTag ?? 'de_mirage'}
            </span>
            <span className="text-slate-400 truncate">
              · {cs?.modeVariant ?? match.formatLabel}
            </span>
          </div>
          <span className="font-mono-tabular text-cyan-300 shrink-0">
            {cs?.economyAvg ?? match.status}
          </span>
        </div>

        <div className="rounded-2xl border-[0.5px] border-white/12 bg-black/30 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-amber-200 truncate">
                {match.sideA.name}
              </p>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                {match.sideA.mmrOrRank} · {match.predictionOdds.sideAOdds.toFixed(2)}x
              </p>
            </div>

            <div className="px-3 py-1 rounded-xl bg-white/[0.06] border-[0.5px] border-amber-300/30 font-mono-tabular text-base font-bold text-slate-100 shrink-0">
              {cs ? `${cs.scoreA} : ${cs.scoreB}` : 'LIVE'}
            </div>

            <div className="min-w-0 flex-1 text-right">
              <p className="font-display text-sm font-bold text-cyan-200 truncate">
                {match.sideB.name}
              </p>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                {match.predictionOdds.sideBOdds.toFixed(2)}x · {match.sideB.mmrOrRank}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 text-center truncate">
            {match.title} · {cs?.serverRegion ?? '128-Tick Premier'}
          </p>
        </div>

        <FanCrowdBar
          sideAFans={match.fanSupport.sideAFans}
          sideBFans={match.fanSupport.sideBFans}
          barColorA="#f59e0b"
          barColorB="#22d3ee"
        />

        <MatchCardActionBar {...props} />
      </article>
    );
  }

  // 3. Call of Duty — Competitive Lobby Card
  if (match.discipline === 'cod') {
    const cod = match.codMeta;
    return (
      <article
        data-testid={`competition-card-${match.id}`}
        data-card-variant="cod-lobby"
        className="rounded-3xl border-[0.5px] border-cyan-300/25 bg-slate-950/60 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.5)] p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular font-semibold text-cyan-300 truncate">
            {cod?.ruleset ?? 'Competitive Lobby'} · {cod?.squadSizeLabel ?? match.formatLabel}
          </span>
          <span className="font-mono-tabular text-orange-300 shrink-0">
            {cod ? `${cod.pingMs}ms · ${cod.dropZone}` : match.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border-[0.5px] border-white/12 bg-white/[0.04] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] text-cyan-300">{match.sideA.tag}</span>
              <span className="font-mono-tabular text-xs font-semibold text-amber-300">
                {match.predictionOdds.sideAOdds.toFixed(2)}x
              </span>
            </div>
            <p className="font-display text-sm font-bold text-slate-100 truncate mt-1">
              {match.sideA.name}
            </p>
            <p className="font-mono-tabular text-[11px] text-slate-400 mt-0.5">
              {match.mode === 'squad' && match.sideA.rosterMax
                ? `Squad ${match.sideA.rosterFilled ?? 0}/${match.sideA.rosterMax}`
                : match.sideA.mmrOrRank}
            </p>
          </div>

          <div className="rounded-2xl border-[0.5px] border-white/12 bg-white/[0.04] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] text-orange-300">{match.sideB.tag}</span>
              <span className="font-mono-tabular text-xs font-semibold text-amber-300">
                {match.predictionOdds.sideBOdds.toFixed(2)}x
              </span>
            </div>
            <p className="font-display text-sm font-bold text-slate-100 truncate mt-1">
              {match.sideB.name}
            </p>
            <p className="font-mono-tabular text-[11px] text-slate-400 mt-0.5">
              {match.mode === 'squad' && match.sideB.rosterMax
                ? `Squad ${match.sideB.rosterFilled ?? 0}/${match.sideB.rosterMax}`
                : match.sideB.mmrOrRank}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 truncate">
          {match.title} · {cod?.killTarget ?? match.formatLabel}
        </p>

        <FanCrowdBar
          sideAFans={match.fanSupport.sideAFans}
          sideBFans={match.fanSupport.sideBFans}
          barColorA="#22d3ee"
          barColorB="#fb923c"
        />

        <MatchCardActionBar {...props} />
      </article>
    );
  }

  // 4. MOBA (Dota 2 / LoL) — Draft & Lane Control Card
  if (match.discipline === 'moba') {
    const moba = match.mobaMeta;
    return (
      <article
        data-testid={`competition-card-${match.id}`}
        data-card-variant="moba-draft"
        className="rounded-3xl border-[0.5px] border-amber-300/25 bg-slate-950/60 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.5)] p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular font-semibold text-amber-300 truncate">
            {moba?.draftMode ?? match.formatLabel}
          </span>
          <span className="font-mono-tabular text-emerald-300 shrink-0">
            {moba?.lanePriority ?? match.status} · {moba?.patchTag ?? 'Live Draft'}
          </span>
        </div>

        <div className="rounded-2xl border-[0.5px] border-amber-300/15 bg-white/[0.04] p-3.5 space-y-2.5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-emerald-200 truncate">
                {match.sideA.name}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {moba?.pickPhaseA ?? match.sideA.mmrOrRank}
              </p>
              <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                {match.predictionOdds.sideAOdds.toFixed(2)}x
              </p>
            </div>

            <span className="font-display text-xs font-bold text-amber-300 px-2">DRAFT</span>

            <div className="min-w-0 text-right">
              <p className="font-display text-sm font-bold text-rose-200 truncate">
                {match.sideB.name}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {moba?.pickPhaseB ?? match.sideB.mmrOrRank}
              </p>
              <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                {match.predictionOdds.sideBOdds.toFixed(2)}x
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 text-center truncate">{match.title}</p>
        </div>

        <FanCrowdBar
          sideAFans={match.fanSupport.sideAFans}
          sideBFans={match.fanSupport.sideBFans}
          barColorA="#10b981"
          barColorB="#fbbf24"
        />

        <MatchCardActionBar {...props} />
      </article>
    );
  }

  // 5. Fighting (Tekken / UFC) — Versus Split Card
  const fg = match.fightingMeta;
  return (
    <article
      data-testid={`competition-card-${match.id}`}
      data-card-variant="fighting-versus"
      className="rounded-3xl border-[0.5px] border-rose-300/25 bg-slate-950/60 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.5)] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono-tabular font-semibold text-rose-300 truncate">
          {fg?.setRule ?? match.formatLabel}
        </span>
        <span className="font-mono-tabular text-amber-300 shrink-0">
          {fg?.stageName ?? theme.subtitle}
        </span>
      </div>

      <div className="relative rounded-2xl border-[0.5px] border-white/12 bg-gradient-to-r from-rose-950/40 via-slate-950/70 to-amber-950/40 p-3.5 overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 relative z-10">
          <div className="min-w-0">
            <p className="font-display text-sm sm:text-base font-bold text-slate-100 truncate">
              {match.sideA.name}
            </p>
            <p className="text-[11px] text-rose-200/90 truncate">
              {fg ? `${fg.styleA} · ${fg.streakA}W Streak` : match.sideA.mmrOrRank}
            </p>
            <p className="font-mono-tabular text-xs font-semibold text-amber-300 mt-1">
              {match.predictionOdds.sideAOdds.toFixed(2)}x
            </p>
          </div>

          <div className="w-10 h-10 rounded-full border-[0.5px] border-rose-300/40 bg-black/50 flex items-center justify-center font-display text-xs font-extrabold text-amber-300 shrink-0">
            VS
          </div>

          <div className="min-w-0 text-right">
            <p className="font-display text-sm sm:text-base font-bold text-slate-100 truncate">
              {match.sideB.name}
            </p>
            <p className="text-[11px] text-amber-200/90 truncate">
              {fg ? `${fg.styleB} · ${fg.streakB}W Streak` : match.sideB.mmrOrRank}
            </p>
            <p className="font-mono-tabular text-xs font-semibold text-emerald-300 mt-1">
              {match.predictionOdds.sideBOdds.toFixed(2)}x
            </p>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 text-center mt-2 truncate">{match.title}</p>
      </div>

      <FanCrowdBar
        sideAFans={match.fanSupport.sideAFans}
        sideBFans={match.fanSupport.sideBFans}
        barColorA="#fb7185"
        barColorB="#f59e0b"
      />

      <MatchCardActionBar {...props} />
    </article>
  );
}
