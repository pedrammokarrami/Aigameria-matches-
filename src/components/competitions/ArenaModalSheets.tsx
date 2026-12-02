import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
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
import { playPsBack, playPsNavigate, playPsSelect } from '../../utils/psMenuAudio';
import { getArenaBackdropUrl } from '../../utils/gameArtTextures';
import { worldFor } from '../../utils/disciplineWorlds';
import { ArenaIcon } from '../ui/ArenaIcons';
import {
  AaaButton,
  DisciplineEmblem,
  Meter,
  Segmented,
  StatusPill,
  TeamCrest,
} from '../ui/ArenaUI';

interface QuickMatchCreatorSheetProps {
  initialDiscipline: GameDiscipline;
  initialMode: CompetitionMode;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateChallengePayload) => Promise<void>;
}

function SheetShell({
  children,
  label,
  testId,
  onScrimClose,
}: {
  children: ReactNode;
  label: string;
  testId: string;
  onScrimClose: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#02040a]/80 p-2 backdrop-blur-xl sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-testid={testId}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    >
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onScrimClose}
        className="absolute inset-0 cursor-default"
      />
      <motion.div
        initial={reduced ? false : { y: 30, opacity: 0, scale: 0.99 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={reduced ? undefined : { y: 20, opacity: 0 }}
        transition={
          reduced ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 34, mass: 0.8 }
        }
        className="panel relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[22px] sm:rounded-[22px]"
      >
        {children}
      </motion.div>
    </motion.div>
  );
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

  const theme = DISCIPLINE_THEMES[discipline];
  const accent = theme.accentHex;
  const world = worldFor(discipline);
  const numericStake = Number(stakeText);
  const formatPreview = mode === 'solo' ? theme.defaultFormatSolo : theme.defaultFormatSquad;

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
    <SheetShell
      label="Quick Match Creator"
      testId="quick-match-creator-sheet"
      onScrimClose={() => {
        playPsBack();
        onClose();
      }}
    >
      <form
        onSubmit={handleFormSubmit}
        style={{ '--accent': accent } as CSSProperties}
        className="flex min-h-0 flex-1 flex-col"
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.08] px-4 py-3">
          <AaaButton
            variant="ghost"
            size="sm"
            iconOnly
            icon="close"
            data-testid="creator-close-btn"
            aria-label="Close Quick Match Creator"
            onClick={() => {
              playPsBack();
              onClose();
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="t-stencil text-[8.5px]" style={{ color: accent }}>
              {world.codename} · FORGE
            </p>
            <h2 className="font-display truncate text-[14px] font-bold text-slate-50">
              {world.nativeLabel}
            </h2>
          </div>
          <StatusPill status="UPCOMING" label="Draft" />
        </header>

        <div className="arena-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div className="space-y-1.5">
            <p className="t-eyebrow">Discipline</p>
            <div className="grid grid-cols-5 gap-1.5">
              {DISCIPLINE_ORDER.map((id) => {
                const info = DISCIPLINE_THEMES[id];
                const w = worldFor(id);
                const active = discipline === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`creator-disc-${id}`}
                    aria-label={`Select ${info.label}`}
                    aria-pressed={active}
                    onClick={() => {
                      playPsNavigate();
                      setDiscipline(id);
                    }}
                    style={{ '--accent': info.accentHex } as CSSProperties}
                    className={`relative flex flex-col items-center gap-1 overflow-hidden rounded-[3px_11px_3px_11px] border px-1 py-2.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      active
                        ? 'border-white/45 bg-white/[0.07]'
                        : 'border-white/[0.08] bg-black/25 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-30"
                      style={{
                        backgroundImage: `url(${getArenaBackdropUrl(id)})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />
                    <span className="relative" style={{ color: info.accentHex }}>
                      <DisciplineEmblem discipline={id} size={20} />
                    </span>
                    <span
                      className="t-stencil relative text-[7.5px]"
                      style={{ color: info.accentHex }}
                    >
                      {w.codename}
                    </span>
                    <span className="font-mono-tabular relative text-[8.5px] text-slate-400">
                      {info.shortTag}
                    </span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 bottom-0.5 h-[2px]"
                        style={{ background: info.accentHex }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="t-eyebrow">Match Format</p>
            <Segmented<CompetitionMode>
              layoutKey="creator-mode-tab"
              ariaLabel="Match format"
              accent={accent}
              value={mode}
              onChange={(next) => {
                playPsNavigate();
                setMode(next);
              }}
              options={[
                { id: 'solo', label: 'Solo 1v1', icon: 'swords' },
                { id: 'squad', label: 'Squad / Club', icon: 'users' },
              ]}
              className="w-full"
            />
            <p className="font-mono-tabular text-[10px] text-slate-500">{formatPreview}</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="creator-match-title" className="t-eyebrow block">
              Match Title
            </label>
            <input
              id="creator-match-title"
              data-testid="creator-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Midnight Premier Derby"
              className="h-11 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-[15px] text-slate-100 placeholder:text-slate-500 focus:border-white/35 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="creator-stake-input" className="t-eyebrow block">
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
              className="font-mono-tabular h-11 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-[15px] text-slate-100 focus:border-amber-300/60 focus:outline-none"
            />
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {STAKE_CHIP_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-label={`Set initial pool to ${val} PTS`}
                  onClick={() => {
                    playPsNavigate();
                    setStakeText(String(val));
                  }}
                  className={`font-mono-tabular h-9 rounded-[9px] border text-[11.5px] transition-all duration-200 ${
                    Number(stakeText) === val
                      ? 'border-amber-300/80 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25'
                  }`}
                >
                  {val >= 1000 ? `${val / 1000}K` : val}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-[11.5px] font-medium text-rose-300">
              {error}
            </p>
          ) : null}
        </div>

        <footer className="shrink-0 border-t border-white/[0.08] px-4 py-3">
          <AaaButton
            type="submit"
            variant="primary"
            size="lg"
            accent="#34d399"
            icon="check"
            disabled={submitting}
            data-testid="creator-submit-btn"
            aria-label="Confirm and Publish Match"
            className="w-full"
          >
            {submitting ? 'Publishing...' : 'Publish challenge'}
          </AaaButton>
        </footer>
      </form>
    </SheetShell>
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

  const theme = DISCIPLINE_THEMES[match.discipline];
  const accent = theme.accentHex;
  const split = computeFanSplit(match.fanSupport.sideAFans, match.fanSupport.sideBFans);
  const activeOdds =
    selectedSide === 'A' ? match.predictionOdds.sideAOdds : match.predictionOdds.sideBOdds;
  const projectedReturn = computePredictionReturn(selectedStake, activeOdds);

  return (
    <SheetShell
      label="Live Odds and Fan Backing"
      testId="live-odds-backing-sheet"
      onScrimClose={() => {
        playPsBack();
        onClose();
      }}
    >
      <div style={{ '--accent': accent } as CSSProperties} className="flex min-h-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.08] px-4 py-3">
          <AaaButton
            variant="ghost"
            size="sm"
            iconOnly
            icon="back"
            data-testid="odds-sheet-close-btn"
            aria-label="Close Live Odds Sheet"
            onClick={() => {
              playPsBack();
              onClose();
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="t-eyebrow" style={{ color: accent }}>
              Live Market
            </p>
            <h2 className="font-display truncate text-[14px] font-bold text-slate-50">
              {match.title}
            </h2>
          </div>
          <StatusPill status={match.status} />
        </header>

        <div className="arena-scroll min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
          <div className="well flex items-center justify-between gap-2 rounded-[14px] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <TeamCrest
                tag={match.sideA.tag}
                accent={accent}
                accent2={theme.secondaryHex}
                size={30}
              />
              <span className="font-display truncate text-[12px] font-bold text-slate-100">
                {match.sideA.tag}
              </span>
            </div>
            <span className="font-mono-tabular text-[10px] text-slate-500">
              {match.predictionOdds.totalPoolVolume.toLocaleString()} PTS
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-display truncate text-[12px] font-bold text-slate-100">
                {match.sideB.tag}
              </span>
              <TeamCrest
                tag={match.sideB.tag}
                accent={theme.secondaryHex}
                accent2={accent}
                size={30}
              />
            </div>
          </div>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="t-eyebrow">Fan Backing Split</p>
              <span className="font-mono-tabular text-[10px] text-slate-400">
                {split.totalFans.toLocaleString()} fans
              </span>
            </div>
            <Meter
              value={match.fanSupport.sideAFans}
              max={Math.max(1, split.totalFans)}
              colorFrom={accent}
              colorTo={theme.secondaryHex}
              height={8}
            />
            <div className="font-mono-tabular flex justify-between text-[10px]">
              <span style={{ color: accent }}>
                {match.sideA.tag} · {split.sideAPct}%
              </span>
              <span style={{ color: theme.secondaryHex }}>
                {split.sideBPct}% · {match.sideB.tag}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {(['A', 'B'] as const).map((side) => {
                const entry = side === 'A' ? match.sideA : match.sideB;
                const supported = match.fanSupport.userSupportedSide === side;
                return (
                  <AaaButton
                    key={side}
                    variant={supported ? 'secondary' : 'ghost'}
                    size="sm"
                    accent={side === 'A' ? accent : theme.secondaryHex}
                    selected={supported}
                    icon="megaphone"
                    data-testid={`sheet-rally-${side.toLowerCase()}`}
                    aria-label={`Rally fan support for ${entry.name}`}
                    onClick={() => {
                      playPsSelect();
                      onRallySide(match.id, side);
                    }}
                  >
                    Rally {entry.tag}
                  </AaaButton>
                );
              })}
            </div>
          </section>

          <section className="space-y-2">
            <p className="t-eyebrow">Live Prediction Odds</p>
            <div className="grid grid-cols-2 gap-2">
              {(['A', 'B'] as const).map((side) => {
                const entry = side === 'A' ? match.sideA : match.sideB;
                const odds =
                  side === 'A' ? match.predictionOdds.sideAOdds : match.predictionOdds.sideBOdds;
                const active = selectedSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    data-testid={`sheet-pick-${side.toLowerCase()}`}
                    aria-label={`Select ${entry.name} at ${odds.toFixed(2)}x odds`}
                    aria-pressed={active}
                    onClick={() => {
                      playPsNavigate();
                      setSelectedSide(side);
                      setConfirmed(false);
                    }}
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
                        {odds.toFixed(2)}x
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[10px] text-slate-400">{entry.name}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-1.5">
            <p className="t-eyebrow">Quick Stake Chips</p>
            <div className="grid grid-cols-4 gap-1.5">
              {STAKE_CHIP_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  data-testid={`stake-chip-${val}`}
                  aria-label={`Select ${val} PTS stake`}
                  aria-pressed={selectedStake === val}
                  onClick={() => {
                    playPsNavigate();
                    setSelectedStake(val);
                    setConfirmed(false);
                  }}
                  className={`font-mono-tabular h-10 rounded-[9px] border text-[11.5px] transition-all duration-200 ${
                    selectedStake === val
                      ? 'border-amber-300/80 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25'
                  }`}
                >
                  {val >= 1000 ? `${val / 1000}K` : val}
                </button>
              ))}
            </div>
          </section>

          {confirmed ? (
            <p
              role="status"
              data-testid="odds-confirmed-status"
              className="flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-emerald-300"
            >
              <ArenaIcon name="check" size={13} />
              Prediction slip confirmed and added to My Arena.
            </p>
          ) : null}
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] text-slate-500">
              Backing {selectedSide === 'A' ? match.sideA.tag : match.sideB.tag} ·{' '}
              {selectedStake.toLocaleString()} PTS
            </p>
            <p className="font-mono-tabular truncate text-[13px] font-bold text-emerald-300">
              Est. return {projectedReturn.toLocaleString()} PTS
            </p>
          </div>
          <AaaButton
            variant="primary"
            size="md"
            accent="#34d399"
            icon="check"
            data-testid="sheet-confirm-odds"
            aria-label="Confirm Live Prediction Backing"
            onClick={() => {
              playPsSelect();
              onConfirmPrediction(match.id, selectedSide, selectedStake);
              setConfirmed(true);
            }}
          >
            Confirm
          </AaaButton>
        </footer>
      </div>
    </SheetShell>
  );
}
