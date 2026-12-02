import { lazy, Suspense, useMemo, type ComponentType, type CSSProperties } from 'react';
import {
  type ExternalRepoName,
  getGitHubRepoUrl,
  hasLocalRepoFiles,
  resolveRepoEntryLoader,
} from '../../repos/repoRegistry';
import type { VisionScenePayload } from '../../utils/visionLogic';
import { playPsBack, playPsSelect } from '../../utils/psMenuAudio';
import { ArenaIcon } from '../ui/ArenaIcons';
import { AaaButton, StatusPill } from '../ui/ArenaUI';

interface ExternalRepoModuleHostProps {
  repoName: Extract<
    ExternalRepoName,
    'Ai-petros-game-analyz' | 'Aipetros--porojectot' | 'Petros-gamepad'
  >;
  expanded: boolean;
  onToggleExpand: () => void;
  onBack: () => void;
  searchQuery: string;
  visionPayload: VisionScenePayload | null;
}

const MODULE_META: Record<
  ExternalRepoModuleHostProps['repoName'],
  { label: string; blurb: string; accent: string; capabilities: string[] }
> = {
  'Ai-petros-game-analyz': {
    label: 'Game Telemetry Analyzer',
    blurb: 'Frame-accurate HUD extraction and performance telemetry from uploaded gameplay.',
    accent: '#58d8ff',
    capabilities: ['HUD OCR pass', 'Aim & heat telemetry', 'Boss pattern breakdown'],
  },
  'Aipetros--porojectot': {
    label: 'Tactical Match Projector',
    blurb: 'Projects live match state into a tactical board with draft and lane control.',
    accent: '#7c9cff',
    capabilities: ['Strategy board', 'Draft projection', 'Opponent tendency model'],
  },
  'Petros-gamepad': {
    label: 'Gamepad Input Lab',
    blurb: 'Captures controller input, latency and deadzone telemetry in real time.',
    accent: '#34d399',
    capabilities: ['Deadzone tuner', 'Input latency trace', 'Macro recorder'],
  },
};

export function ExternalRepoModuleHost({
  repoName,
  expanded,
  onToggleExpand,
  onBack,
  searchQuery,
  visionPayload,
}: ExternalRepoModuleHostProps) {
  const meta = MODULE_META[repoName];
  const localMounted = useMemo(() => hasLocalRepoFiles(repoName), [repoName]);
  const repoUrl = getGitHubRepoUrl(repoName);

  const LazyRepoModule = useMemo(() => {
    const loader = resolveRepoEntryLoader(repoName);
    if (!loader) return null;
    const EmptyComponent: ComponentType<Record<string, unknown>> = () => null;
    return lazy(async () => {
      const mod = await loader();
      return { default: mod.default ?? EmptyComponent };
    });
  }, [repoName]);

  const handleBack = () => {
    playPsBack();
    onBack();
  };

  const handleExpand = () => {
    playPsSelect();
    onToggleExpand();
  };

  return (
    <div
      data-testid={`module-host-${repoName}`}
      data-repo={repoUrl}
      style={{ '--accent': meta.accent } as CSSProperties}
      className={`panel relative flex flex-col overflow-hidden rounded-[16px] transition-all duration-300 ${
        expanded ? 'fixed inset-3 z-40 sm:inset-6' : 'h-[62dvh] max-h-[560px] w-full'
      }`}
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.08] px-3 py-2.5">
        <AaaButton
          variant="ghost"
          size="sm"
          iconOnly
          icon="back"
          data-testid="module-back-btn"
          aria-label="Back to command deck"
          onClick={handleBack}
        />
        <div className="min-w-0 flex-1">
          <p className="t-eyebrow truncate" style={{ color: meta.accent }}>
            Linked module
          </p>
          <p className="font-display truncate text-[12.5px] font-bold text-slate-100">
            {meta.label}
          </p>
        </div>
        <StatusPill
          status={localMounted ? 'LIVE' : 'UPCOMING'}
          label={localMounted ? 'Mounted' : 'Bridge'}
        />
        <AaaButton
          variant="ghost"
          size="sm"
          iconOnly
          icon={expanded ? 'collapse' : 'expand'}
          data-testid="module-expand-btn"
          aria-label={expanded ? 'Collapse module' : 'Expand module'}
          onClick={handleExpand}
        />
      </header>

      <div className="arena-scroll flex-1 overflow-y-auto">
        {localMounted && LazyRepoModule ? (
          <Suspense fallback={<div className="h-full w-full bg-black/40" />}>
            <LazyRepoModule query={searchQuery} visionPayload={visionPayload} />
          </Suspense>
        ) : (
          <div className="flex h-full flex-col justify-center gap-4 p-5">
            <div>
              <p className="font-display text-[13px] font-bold text-slate-100">
                pedrammokarrami/{repoName}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{meta.blurb}</p>
            </div>

            <div className="grid gap-1.5">
              {meta.capabilities.map((capability) => (
                <div
                  key={capability}
                  className="panel-flat flex items-center gap-2 rounded-[10px] px-2.5 py-1.5"
                >
                  <ArenaIcon name="check" size={12} style={{ color: meta.accent }} />
                  <span className="text-[11px] text-slate-300">{capability}</span>
                </div>
              ))}
            </div>

            {visionPayload ? (
              <div className="rounded-[10px] border border-cyan-400/25 bg-cyan-500/[0.06] px-2.5 py-2">
                <p className="font-mono-tabular text-[9.5px] uppercase tracking-[0.1em] text-cyan-300">
                  Scene payload ready
                </p>
                <p className="mt-0.5 text-[10.5px] text-slate-300">
                  {visionPayload.keyframeCount} frame(s) · {visionPayload.ocrText.length} HUD tokens
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary h-9 px-3 text-[11.5px]"
                style={{ '--accent': meta.accent } as CSSProperties}
              >
                <ArenaIcon name="link" size={13} />
                <span className="relative z-[1]">Open repository</span>
              </a>
              <span className="font-mono-tabular text-[10px] text-slate-500">
                Mount slot: src/repos/{repoName}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
