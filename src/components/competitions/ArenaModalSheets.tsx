import { useState, type FormEvent } from 'react';
import type {
  CompetitionMatch,
  CompetitionMode,
  CreateChallengePayload,
  GameDiscipline,
} from '../../types/competitions';
import {
  computeFanSplit,
  computePredictionReturn,
  DISCIPLINE_ORDER,
  DISCIPLINE_THEMES,
  STAKE_CHIP_VALUES,
  validateQuickChallenge,
} from '../../utils/competitionsLogic';
import {
  getActionButtonArt,
  getDisciplineIconArt,
  getModeCardArt,
  getStakeChipArt,
} from '../../utils/gameArtTextures';
import { playPsBack, playPsNavigate, playPsSelect } from '../../utils/psMenuAudio';

interface QuickMatchCreatorSheetProps {
  initialDiscipline: GameDiscipline;
  initialMode: CompetitionMode;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateChallengePayload) => Promise<void>;
}

export function QuickMatchCreatorSheet({
  initialDiscipline,
  initialMode,
  submitting,
  onClose,
  onSubmit,
}: QuickMatchCreatorSheetProps) {
  const [discipline, setDiscipline] = useState<GameDiscipline>(initialDiscipline);
  const [mode, setMode] = useState<CompetitionMode>(initialMode);
  const [title, setTitle] = useState('');
  const [stakeText, setStakeText] = useState('1000');
  const [error, setError] = useState<string | null>(null);

  const selectedTheme = DISCIPLINE_THEMES[discipline];

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericStake = Number(stakeText);
    const payload: CreateChallengePayload = {
      title: title.trim(),
      discipline,
      mode,
      initialPoolStake: numericStake,
    };
    const check = validateQuickChallenge(payload);
    if (!check.valid) {
      playPsBack();
      setError(check.error);
      return;
    }
    setError(null);
    playPsSelect();
    await onSubmit(payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Match Creator"
      data-testid="quick-match-creator-sheet"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-5"
    >
      <form
        onSubmit={handleFormSubmit}
        className="w-full max-w-md rounded-3xl border-[0.5px] border-white/20 bg-slate-950/80 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_70px_rgba(0,0,0,0.75)] p-5 space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            data-testid="creator-close-btn"
            aria-label="Close Quick Match Creator"
            title="Cancel"
            onClick={() => {
              playPsBack();
              onClose();
            }}
            className="w-11 h-11 rounded-2xl border-[0.5px] border-white/20 bg-white/[0.04] p-0.5 cursor-pointer transition-transform active:scale-95"
          >
            <img
              src={getActionButtonArt('back')}
              alt=""
              className="w-full h-full rounded-[14px] object-cover pointer-events-none"
            />
          </button>

          <div className="text-center min-w-0">
            <h2 className="font-display text-base font-bold text-slate-100">
              Quick Match Creator
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              {selectedTheme.label} · {mode === 'solo' ? '1v1' : 'Squad'}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="creator-submit-btn"
            aria-label="Confirm and Publish Match"
            title="Confirm & Publish"
            className="w-11 h-11 rounded-2xl border-[0.5px] border-emerald-300/60 bg-emerald-500/15 p-0.5 cursor-pointer transition-transform active:scale-95"
          >
            <img
              src={getActionButtonArt('confirm', true)}
              alt=""
              className="w-full h-full rounded-[14px] object-cover pointer-events-none"
            />
          </button>
        </div>

        {/* Graphical Game Discipline Selector */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-300">Select Discipline</p>
          <div className="grid grid-cols-5 gap-2">
            {DISCIPLINE_ORDER.map((id) => {
              const active = discipline === id;
              const info = DISCIPLINE_THEMES[id];
              return (
                <div key={id} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    data-testid={`creator-disc-${id}`}
                    aria-label={`Select ${info.label}`}
                    title={info.label}
                    onClick={() => {
                      playPsNavigate();
                      setDiscipline(id);
                    }}
                    className={`w-12 h-12 rounded-2xl border-[0.5px] p-0.5 cursor-pointer transition-all duration-300 active:scale-95 ${
                      active
                        ? 'border-white/75 scale-105 shadow-[0_0_18px_rgba(255,255,255,0.2)]'
                        : 'border-white/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={getDisciplineIconArt(id, active)}
                      alt=""
                      className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                    />
                  </button>
                  <span className="font-mono-tabular text-[10px] text-slate-300">
                    {info.shortTag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Graphical 1v1 vs Squad Format Switcher */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-300">Match Format</p>
          <div className="grid grid-cols-2 gap-3">
            {(['solo', 'squad'] as const).map((m) => {
              const active = mode === m;
              return (
                <div key={m} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    data-testid={`creator-mode-${m}`}
                    aria-label={m === 'solo' ? 'Select 1v1 Solo Format' : 'Select Squad Format'}
                    onClick={() => {
                      playPsNavigate();
                      setMode(m);
                    }}
                    className={`w-full h-14 rounded-2xl border-[0.5px] p-0.5 cursor-pointer overflow-hidden transition-all active:scale-95 ${
                      active
                        ? 'border-cyan-300/75 shadow-[0_0_20px_rgba(56,189,248,0.22)]'
                        : 'border-white/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={getModeCardArt(m, active)}
                      alt=""
                      className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                    />
                  </button>
                  <span className="text-[11px] font-medium text-slate-300">
                    {m === 'solo' ? 'Solo 1v1' : 'Squad / Club'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Match Title & Initial Prediction Pool */}
        <div className="space-y-3">
          <div>
            <label htmlFor="creator-match-title" className="block text-xs text-slate-300 mb-1.5">
              Match Title
            </label>
            <input
              id="creator-match-title"
              data-testid="creator-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Midnight Premier Derby"
              className="w-full rounded-2xl border-[0.5px] border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-[16px] leading-normal text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-300/70"
            />
          </div>

          <div>
            <label htmlFor="creator-stake-input" className="block text-xs text-slate-300 mb-1.5">
              Initial Prediction Pool (PTS)
            </label>
            <input
              id="creator-stake-input"
              data-testid="creator-stake-input"
              type="number"
              min={100}
              step={100}
              value={stakeText}
              onChange={(e) => setStakeText(e.target.value)}
              className="w-full rounded-2xl border-[0.5px] border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-[16px] leading-normal font-mono-tabular text-slate-100 focus:outline-none focus:border-amber-300/70"
            />
            <div className="grid grid-cols-4 gap-2 mt-2">
              {STAKE_CHIP_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-label={`Set initial pool to ${val} PTS`}
                  onClick={() => {
                    playPsNavigate();
                    setStakeText(String(val));
                  }}
                  className={`h-10 rounded-xl border-[0.5px] p-0.5 cursor-pointer overflow-hidden transition-transform active:scale-95 ${
                    Number(stakeText) === val ? 'border-amber-300/80' : 'border-white/15 opacity-85'
                  }`}
                >
                  <img
                    src={getStakeChipArt(val, Number(stakeText) === val)}
                    alt=""
                    className="w-full h-full rounded-[10px] object-cover pointer-events-none"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-300 font-medium">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}

interface LiveOddsBackingSheetProps {
  match: CompetitionMatch;
  onClose: () => void;
  onRallySide: (matchId: string, side: 'A' | 'B') => void;
  onConfirmPrediction: (matchId: string, side: 'A' | 'B', stake: number) => void;
}

export function LiveOddsBackingSheet({
  match,
  onClose,
  onRallySide,
  onConfirmPrediction,
}: LiveOddsBackingSheetProps) {
  const [selectedSide, setSelectedSide] = useState<'A' | 'B'>(
    match.predictionOdds.userBackedSide ?? 'A'
  );
  const [selectedStake, setSelectedStake] = useState<number>(500);
  const [confirmed, setConfirmed] = useState(false);

  const split = computeFanSplit(match.fanSupport.sideAFans, match.fanSupport.sideBFans);
  const theme = DISCIPLINE_THEMES[match.discipline];
  const activeOdds =
    selectedSide === 'A' ? match.predictionOdds.sideAOdds : match.predictionOdds.sideBOdds;
  const projectedReturn = computePredictionReturn(selectedStake, activeOdds);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Odds and Fan Backing"
      data-testid="live-odds-backing-sheet"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-5"
    >
      <div className="w-full max-w-md rounded-3xl border-[0.5px] border-white/20 bg-slate-950/85 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_70px_rgba(0,0,0,0.78)] p-5 space-y-5 max-h-[90dvh] overflow-y-auto arena-scroll">
        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            data-testid="odds-sheet-close-btn"
            aria-label="Close Live Odds Sheet"
            title="Back"
            onClick={() => {
              playPsBack();
              onClose();
            }}
            className="w-11 h-11 rounded-2xl border-[0.5px] border-white/20 bg-white/[0.04] p-0.5 cursor-pointer transition-transform active:scale-95"
          >
            <img
              src={getActionButtonArt('back')}
              alt=""
              className="w-full h-full rounded-[14px] object-cover pointer-events-none"
            />
          </button>

          <div className="text-center min-w-0">
            <h2 className="font-display text-base font-bold text-slate-100 truncate">
              {match.title}
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              {theme.label} · {match.predictionOdds.totalPoolVolume.toLocaleString()}{' '}
              {match.predictionOdds.currencyUnit} Pool
            </p>
          </div>

          <div className="w-11 h-11 shrink-0" aria-hidden="true" />
        </div>

        {/* Exact Fan Backing Percentage Split & Rally */}
        <section className="rounded-2xl border-[0.5px] border-white/15 bg-white/[0.04] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Fan Backing Split</span>
            <span className="font-mono-tabular text-slate-400">
              {split.totalFans.toLocaleString()} Total Fans
            </span>
          </div>

          <div className="flex items-center justify-between font-mono-tabular text-sm font-bold">
            <span className="text-emerald-300">
              {match.sideA.tag} · {split.sideAPct}%
            </span>
            <span className="text-sky-300">
              {split.sideBPct}% · {match.sideB.tag}
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${split.sideAPct}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${split.sideBPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="sheet-rally-a"
                aria-label={`Rally fan support for ${match.sideA.name}`}
                onClick={() => {
                  playPsSelect();
                  onRallySide(match.id, 'A');
                }}
                className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform active:scale-95 ${
                  match.fanSupport.userSupportedSide === 'A'
                    ? 'border-emerald-300/80 bg-emerald-500/20'
                    : 'border-white/20 bg-white/[0.04]'
                }`}
              >
                <img
                  src={getActionButtonArt('fan-rally', match.fanSupport.userSupportedSide === 'A')}
                  alt=""
                  className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-100 truncate">{match.sideA.name}</p>
                <p className="font-mono-tabular text-[11px] text-emerald-300">
                  {match.fanSupport.sideAFans.toLocaleString()} fans
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 min-w-0 text-right">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-100 truncate">{match.sideB.name}</p>
                <p className="font-mono-tabular text-[11px] text-sky-300">
                  {match.fanSupport.sideBFans.toLocaleString()} fans
                </p>
              </div>
              <button
                type="button"
                data-testid="sheet-rally-b"
                aria-label={`Rally fan support for ${match.sideB.name}`}
                onClick={() => {
                  playPsSelect();
                  onRallySide(match.id, 'B');
                }}
                className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform active:scale-95 ${
                  match.fanSupport.userSupportedSide === 'B'
                    ? 'border-emerald-300/80 bg-emerald-500/20'
                    : 'border-white/20 bg-white/[0.04]'
                }`}
              >
                <img
                  src={getActionButtonArt('fan-rally', match.fanSupport.userSupportedSide === 'B')}
                  alt=""
                  className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                />
              </button>
            </div>
          </div>
        </section>

        {/* Live Decimal Odds & Quick Stake Backing */}
        <section className="rounded-2xl border-[0.5px] border-white/15 bg-white/[0.04] p-4 space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Live Prediction Odds</span>
            <span className="font-mono-tabular text-amber-300 font-semibold">
              Pool {match.predictionOdds.totalPoolVolume.toLocaleString()} PTS
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(['A', 'B'] as const).map((side) => {
              const entry = side === 'A' ? match.sideA : match.sideB;
              const odds =
                side === 'A' ? match.predictionOdds.sideAOdds : match.predictionOdds.sideBOdds;
              const active = selectedSide === side;
              return (
                <div
                  key={side}
                  className={`rounded-2xl border-[0.5px] p-3 flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'border-amber-300/70 bg-amber-500/10'
                      : 'border-white/12 bg-black/25'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-100 truncate">{entry.tag}</p>
                    <p className="font-mono-tabular text-sm font-bold text-amber-300">
                      {odds.toFixed(2)}x
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid={`sheet-pick-${side.toLowerCase()}`}
                    aria-label={`Select ${entry.name} at ${odds.toFixed(2)}x odds`}
                    onClick={() => {
                      playPsNavigate();
                      setSelectedSide(side);
                      setConfirmed(false);
                    }}
                    className={`w-11 h-11 rounded-2xl border-[0.5px] p-0.5 cursor-pointer shrink-0 transition-transform active:scale-95 ${
                      active ? 'border-amber-300/90' : 'border-white/20 opacity-80'
                    }`}
                  >
                    <img
                      src={getActionButtonArt('odds', active)}
                      alt=""
                      className="w-full h-full rounded-[14px] object-cover pointer-events-none"
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Stake Chips */}
          <div className="space-y-1.5">
            <p className="text-xs text-slate-300">Quick Stake Chips</p>
            <div className="grid grid-cols-4 gap-2">
              {STAKE_CHIP_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  data-testid={`stake-chip-${val}`}
                  aria-label={`Select ${val} PTS stake`}
                  onClick={() => {
                    playPsNavigate();
                    setSelectedStake(val);
                    setConfirmed(false);
                  }}
                  className={`h-11 rounded-xl border-[0.5px] p-0.5 cursor-pointer overflow-hidden transition-transform active:scale-95 ${
                    selectedStake === val
                      ? 'border-amber-300/85 scale-[1.03]'
                      : 'border-white/15 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getStakeChipArt(val, selectedStake === val)}
                    alt=""
                    className="w-full h-full rounded-[10px] object-cover pointer-events-none"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t-[0.5px] border-white/10">
            <div>
              <p className="text-[11px] text-slate-400">
                Backing {selectedSide === 'A' ? match.sideA.tag : match.sideB.tag} ·{' '}
                {selectedStake.toLocaleString()} PTS
              </p>
              <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                Est. Return {projectedReturn.toLocaleString()} PTS
              </p>
            </div>

            <button
              type="button"
              data-testid="sheet-confirm-odds"
              aria-label="Confirm Live Prediction Backing"
              title="Confirm Prediction"
              onClick={() => {
                playPsSelect();
                onConfirmPrediction(match.id, selectedSide, selectedStake);
                setConfirmed(true);
              }}
              className="w-12 h-12 rounded-2xl border-[0.5px] border-emerald-300/75 bg-emerald-500/15 p-0.5 cursor-pointer shrink-0 transition-transform active:scale-95"
            >
              <img
                src={getActionButtonArt('confirm', true)}
                alt=""
                className="w-full h-full rounded-[14px] object-cover pointer-events-none"
              />
            </button>
          </div>

          {confirmed && (
            <p
              role="status"
              data-testid="odds-confirmed-status"
              className="text-xs font-medium text-emerald-300 text-center"
            >
              Prediction slip confirmed and added to My Activity.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
