import { lazy, Suspense, useMemo, type ComponentType } from 'react';
import {
  type ExternalRepoName,
  getGitHubRepoUrl,
  hasLocalRepoFiles,
  resolveRepoEntryLoader,
} from '../../repos/repoRegistry';
import type { VisionScenePayload } from '../../utils/visionLogic';
import { playPsBack, playPsSelect } from '../../utils/psMenuAudio';
import { BackKeycap, ExpandToggleKeycap, GitHubLinkKeycap } from '../ui/TactileKeycaps';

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

export function ExternalRepoModuleHost({
  repoName,
  expanded,
  onToggleExpand,
  onBack,
  searchQuery,
  visionPayload,
}: ExternalRepoModuleHostProps) {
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
      className={`relative flex flex-col rounded-2xl border border-slate-400/20 bg-slate-950/85 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden transition-all duration-300 ${
        expanded ? 'fixed inset-3 sm:inset-6 z-40' : 'w-full max-w-3xl h-[58dvh] max-h-[540px]'
      }`}
    >
      {/* Icon-Only Module Controls Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
        <BackKeycap onClick={handleBack} data-testid="module-back-btn" />
        <span className="font-display text-xs sm:text-sm tracking-wider text-slate-300 truncate px-3">
          {repoName}
        </span>
        <ExpandToggleKeycap
          expanded={expanded}
          onClick={handleExpand}
          data-testid="module-expand-btn"
        />
      </div>

      {/* Repo Mount Container */}
      <div className="flex-1 overflow-auto arena-scroll">
        {localMounted && LazyRepoModule ? (
          <Suspense fallback={<div className="w-full h-full bg-slate-950/70" />}>
            <LazyRepoModule query={searchQuery} visionPayload={visionPayload} />
          </Suspense>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
            <GitHubLinkKeycap href={repoUrl} label={`Open ${repoName} on GitHub`} />
            <div className="space-y-1.5 max-w-md">
              <p className="font-display text-sm text-slate-200">
                pedrammokarrami/{repoName}
              </p>
              <p className="font-mono-tabular text-xs text-slate-400">
                External repository mount slot ready at src/repos/{repoName}
              </p>
              {visionPayload && (
                <p className="text-xs text-cyan-300/90 pt-2">
                  Scene payload ready ({visionPayload.keyframeCount} frame · {visionPayload.ocrText.length} HUD tokens)
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
