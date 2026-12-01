import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { CompetitionsArenaHost } from './components/competitions/CompetitionsArenaHost';
import { MobileHeader } from './components/layout/MobileHeader';
import { ExternalRepoModuleHost } from './components/modules/ExternalRepoModuleHost';
import { FloatingPortalsDock, type PortalTarget } from './components/portals/FloatingPortalsDock';
import { GameChatRepoHost } from './components/social/GameChatRepoHost';
import { HolographicBackdropStage } from './components/stage/HolographicBackdropStage';
import {
  BackKeycap,
  LiveVoiceKeycap,
  MediaVisionKeycap,
  ModuleEmblemIcon,
} from './components/ui/TactileKeycaps';
import { LiveVoiceHologramHost } from './components/voice/LiveVoiceHologramHost';
import { analyzeGameMediaClientSide } from './services/localVisionAgent';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [visionPayload, setVisionPayload] = useState<VisionScenePayload | null>(null);
  const [visionProgress, setVisionProgress] = useState<string | null>(null);
  const [visionError, setVisionError] = useState<string | null>(null);

  const [activeModule, setActiveModule] = useState<ActiveRepoModule | null>(null);
  const [moduleExpanded, setModuleExpanded] = useState(false);

  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);

  const [activePortal, setActivePortal] = useState<PortalTarget | null>(null);
  const [portalClosing, setPortalClosing] = useState(false);
  const [portalOrigin, setPortalOrigin] = useState({ x: 52, y: 760 });

  const [arenaBackdropOverride, setArenaBackdropOverride] = useState<{
    index: number;
    accentHex: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastTypeSoundRef = useRef<number>(0);

  useEffect(() => {
    return initPsAudioUnlock();
  }, []);

  const querySceneIndex = useMemo(() => selectBackdropForQuery(searchQuery), [searchQuery]);
  const activeSceneIndex =
    activePortal === 'competitions-arena' && arenaBackdropOverride
      ? arenaBackdropOverride.index
      : querySceneIndex;
  const activeAccentHex =
    activePortal === 'competitions-arena' && arenaBackdropOverride
      ? arenaBackdropOverride.accentHex
      : BACKDROP_SCENES[activeSceneIndex]?.accentHex ?? '#38bdf8';

  const hasSearchOrVision = searchQuery.trim().length > 0 || visionPayload !== null;
  const suggestions = useMemo(
    () => buildStep2Suggestions(searchQuery, visionPayload !== null),
    [searchQuery, visionPayload]
  );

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

  const handleOpenPortal = useCallback(
    (target: PortalTarget, origin: { x: number; y: number }) => {
      playPsPortalWhoosh();
      setPortalOrigin(origin);
      setPortalClosing(false);
      setActivePortal(target);
    },
    []
  );

  const handleExitPortal = useCallback(() => {
    playPsPortalWhoosh();
    setPortalClosing(true);
    window.setTimeout(() => {
      setActivePortal(null);
      setPortalClosing(false);
      setArenaBackdropOverride(null);
    }, 840);
  }, []);

  const handleArenaThemeChange = useCallback((index: number, accentHex: string) => {
    setArenaBackdropOverride({ index, accentHex });
  }, []);

  const handleSelectSuggestion = (id: RepoModuleId) => {
    if (id === 'CompetitionsArena') {
      handleOpenPortal('competitions-arena', {
        x: Math.round(window.innerWidth * 0.5),
        y: Math.round(window.innerHeight * 0.6),
      });
      return;
    }
    playPsSelect();
    setActiveModule(id);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden overflow-x-hidden flex flex-col">
      {/* 3D Holographic Progressive Background Image Engine */}
      <HolographicBackdropStage sceneIndex={activeSceneIndex} accentHex={activeAccentHex} />

      {/* Clean Top-Left Only Brand Header (Zero top-right READY/Reset pill) */}
      {!activePortal && !liveVoiceOpen && <MobileHeader />}

      {/* Hidden File Picker for Client-Side Game Vision Agent */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        className="sr-only"
        aria-label="Upload game screenshot or gameplay video"
        onChange={handleMediaFileSelected}
      />

      {/* Center Command Canvas */}
      {!activePortal && !liveVoiceOpen && (
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-16 pb-24 overflow-y-auto arena-scroll">
          {/* Search Bar + Icon-Only Tactile Keycaps */}
          {!activeModule && (
            <div className="w-full max-w-xl flex flex-col items-center gap-4">
              <div className="w-full flex items-center gap-2">
                {hasSearchOrVision && (
                  <BackKeycap
                    onClick={handleResetToStep1}
                    data-testid="search-back-btn"
                  />
                )}

                <div className="relative flex-1 min-w-0">
                  <label htmlFor="aigameria-search" className="sr-only">
                    Search games, builds, telemetry, or challenges
                  </label>
                  <input
                    id="aigameria-search"
                    data-testid="main-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search game, boss, match, or scan frame..."
                    autoComplete="off"
                    className="w-full h-12 rounded-xl border border-cyan-300/25 bg-slate-950/85 px-3.5 text-[16px] leading-normal text-slate-100 placeholder:text-slate-400 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.12)] focus:outline-none focus:border-cyan-300/75"
                  />
                </div>

                <MediaVisionKeycap
                  onClick={handleTriggerMediaScan}
                  data-testid="media-vision-btn"
                />
                <LiveVoiceKeycap
                  onClick={handleOpenLiveVoice}
                  data-testid="live-voice-btn"
                />
              </div>

              {/* Client-Side Vision Scanning Progress / Scene Report */}
              {visionProgress && (
                <div
                  role="status"
                  className="w-full rounded-xl border border-cyan-400/30 bg-slate-950/80 px-4 py-3 text-xs font-mono-tabular text-cyan-200"
                >
                  {visionProgress}
                </div>
              )}

              {visionError && (
                <div
                  role="alert"
                  className="w-full rounded-xl border border-rose-400/35 bg-slate-950/85 px-4 py-3 text-xs text-rose-300"
                >
                  {visionError}
                </div>
              )}

              {visionPayload && !visionProgress && (
                <div
                  data-testid="vision-scene-summary"
                  className="w-full rounded-xl border border-cyan-400/25 bg-slate-950/80 px-4 py-3 space-y-1"
                >
                  <p className="font-mono-tabular text-xs text-cyan-300">
                    {visionPayload.engineMode === 'low-memory-ocr'
                      ? 'Client Vision (Low-Memory OCR)'
                      : 'Client Vision (OCR + Florence-2)'}{' '}
                    · {visionPayload.keyframeCount} frame(s)
                  </p>
                  <p className="text-xs text-slate-200 line-clamp-2">{visionPayload.summary}</p>
                </div>
              )}

              {/* Step 2: Strict 2-Column Aspect-Square Suggestion Cards */}
              {hasSearchOrVision && (
                <section
                  aria-label="Module Options"
                  data-testid="step2-suggestion-grid"
                  className="w-full max-w-[400px] sm:max-w-[440px] grid grid-cols-2 gap-3 sm:gap-4 pt-1"
                >
                  {suggestions.map((card) => (
                    <div key={card.id} className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`suggestion-card-${card.id}`}
                        aria-label={card.title}
                        title={card.title}
                        onClick={() => handleSelectSuggestion(card.id)}
                        className="keycap-3d w-full aspect-square rounded-2xl border border-white/15 bg-gradient-to-b from-slate-800/85 to-slate-950/95 hover:border-cyan-300/60 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        style={{
                          boxShadow: `0 6px 0 rgba(4,8,18,0.9), 0 12px 26px rgba(0,0,0,0.65), inset 0 1px 1px rgba(255,255,255,0.22), 0 0 24px ${card.accentHex}1f`,
                        }}
                      >
                        <ModuleEmblemIcon moduleId={card.id} />
                      </button>
                      <div className="text-center px-1">
                        <p className="font-display text-xs sm:text-sm font-semibold text-slate-100 leading-tight">
                          {card.title}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}

          {/* Step 3: Active External Repo Module Host */}
          {activeModule && (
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
          )}
        </main>
      )}

      {/* Dual Bottom-Left 3D Portal Orbs */}
      {!activePortal && !liveVoiceOpen && (
        <FloatingPortalsDock onOpenPortal={handleOpenPortal} />
      )}

      {/* Portal 1: Game-chat External Repo Host */}
      {activePortal === 'social-world' && (
        <GameChatRepoHost
          origin={portalOrigin}
          closing={portalClosing}
          onExit={handleExitPortal}
        />
      )}

      {/* Portal 2: Global Competitions & Esports Arena Host */}
      {activePortal === 'competitions-arena' && (
        <CompetitionsArenaHost
          origin={portalOrigin}
          closing={portalClosing}
          onExit={handleExitPortal}
          onThemeChange={handleArenaThemeChange}
        />
      )}

      {/* Full-Screen Live Voice Hologram (Mounts ONLY for Live Voice Mode) */}
      {liveVoiceOpen && (
        <LiveVoiceHologramHost onClose={() => setLiveVoiceOpen(false)} />
      )}
    </div>
  );
}
