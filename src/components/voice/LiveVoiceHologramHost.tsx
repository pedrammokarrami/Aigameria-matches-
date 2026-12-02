import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  getGitHubRepoUrl,
  hasLocalRepoFiles,
  resolveRepoEntryLoader,
} from '../../repos/repoRegistry';
import { playPsBack, playPsSelect } from '../../utils/psMenuAudio';
import { EndVoiceKeycap, MicToggleKeycap } from '../ui/TactileKeycaps';

interface LiveVoiceHologramHostProps {
  onClose: () => void;
}

export function LiveVoiceHologramHost({ onClose }: LiveVoiceHologramHostProps) {
  const localMounted = useMemo(() => hasLocalRepoFiles('Aipetros-live-avatar-hologram'), []);
  const repoUrl = getGitHubRepoUrl('Aipetros-live-avatar-hologram');

  const LazyVoiceRepo = useMemo(() => {
    const loader = resolveRepoEntryLoader('Aipetros-live-avatar-hologram');
    if (!loader) return null;
    const EmptyComponent: ComponentType<Record<string, unknown>> = () => null;
    return lazy(async () => {
      const mod = await loader();
      return { default: mod.default ?? EmptyComponent };
    });
  }, []);

  const [muted, setMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micStatus, setMicStatus] = useState<'requesting' | 'active' | 'denied'>('requesting');
  const streamRef = useRef<MediaStream | null>(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    let rafId = 0;
    let audioCtx: AudioContext | null = null;
    let cancelled = false;

    async function startMic() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicStatus('denied');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setMicStatus('active');

        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const bins = new Uint8Array(analyser.frequencyBinCount);
        const update = () => {
          if (cancelled) return;
          if (mutedRef.current) {
            setMicLevel(0);
          } else {
            analyser.getByteFrequencyData(bins);
            let sum = 0;
            for (let i = 0; i < bins.length; i++) sum += bins[i];
            const avg = sum / Math.max(1, bins.length) / 255;
            setMicLevel(avg);
          }
          rafId = requestAnimationFrame(update);
        };
        update();
      } catch {
        if (!cancelled) setMicStatus('denied');
      }
    }

    void startMic();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (audioCtx) {
        void audioCtx.close().catch(() => {});
      }
    };
  }, []);

  const handleToggleMute = () => {
    playPsSelect();
    setMuted((prev) => {
      const next = !prev;
      streamRef.current?.getAudioTracks().forEach((t) => {
        t.enabled = !next;
      });
      return next;
    });
  };

  const handleEndVoice = () => {
    playPsBack();
    onClose();
  };

  return (
    <section
      data-testid="live-voice-hologram-host"
      data-repo={repoUrl}
      aria-label="Live Voice Hologram"
      className="fixed inset-0 z-50 h-[100dvh] w-full bg-[#04060e]/95 flex flex-col justify-between overflow-hidden portal-warp-enter"
      style={
        {
          '--portal-x': '50%',
          '--portal-y': '50%',
        } as React.CSSProperties
      }
    >
      {/* Main Hologram Mount */}
      <div className="flex-1 flex items-center justify-center p-6">
        {localMounted && LazyVoiceRepo ? (
          <Suspense fallback={<div className="w-full h-full bg-[#04060e]" />}>
            <LazyVoiceRepo muted={muted} micLevel={micLevel} />
          </Suspense>
        ) : (
          <div className="w-full max-w-md rounded-3xl border border-violet-400/25 bg-slate-950/75 shadow-[0_24px_64px_rgba(0,0,0,0.8)] p-8 flex flex-col items-center gap-5 text-center">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Aipetros-live-avatar-hologram on GitHub"
              className="btn btn-secondary h-9 px-3 text-[11.5px]"
            >
              Open avatar repository
            </a>
            <div className="space-y-1.5">
              <p className="font-display text-sm tracking-wider text-slate-200">
                pedrammokarrami/Aipetros-live-avatar-hologram
              </p>
              <p className="font-mono-tabular text-xs text-slate-400">
                {micStatus === 'active'
                  ? muted
                    ? 'Microphone muted · External avatar mount ready'
                    : 'Live microphone stream active · External avatar mount ready'
                  : micStatus === 'denied'
                    ? 'Microphone unavailable · External avatar mount ready'
                    : 'Initializing voice stream...'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Icon-Only Controls: Mic Mute/Unmute + End Live Voice */}
      <div className="pb-safe pb-8 flex items-center justify-center gap-6 shrink-0">
        <MicToggleKeycap
          muted={muted}
          level={micLevel}
          onClick={handleToggleMute}
          data-testid="voice-mic-toggle"
        />
        <EndVoiceKeycap onClick={handleEndVoice} data-testid="voice-end-btn" />
      </div>
    </section>
  );
}
