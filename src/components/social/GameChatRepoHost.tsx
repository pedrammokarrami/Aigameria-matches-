import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  getGitHubRepoUrl,
  hasLocalRepoFiles,
  resolveRepoEntryLoader,
} from '../../repos/repoRegistry';
import { playPsBack } from '../../utils/psMenuAudio';
import { GitHubLinkKeycap, PortalExitKeycap } from '../ui/TactileKeycaps';

interface GameChatRepoHostProps {
  origin: { x: number; y: number };
  closing: boolean;
  onExit: () => void;
}

export function GameChatRepoHost({ origin, closing, onExit }: GameChatRepoHostProps) {
  const localMounted = useMemo(() => hasLocalRepoFiles('Game-chat'), []);
  const externalUrl = (import.meta.env.VITE_GAME_CHAT_URL ?? '').trim();
  const repoUrl = getGitHubRepoUrl('Game-chat');

  const LazyLocalGameChat = useMemo(() => {
    const loader = resolveRepoEntryLoader('Game-chat');
    if (!loader) return null;
    return lazy(async () => {
      const mod = await loader();
      return { default: mod.default ?? (() => null) };
    });
  }, []);

  const [repoVerified, setRepoVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (localMounted || externalUrl) return;
    let active = true;
    fetch('https://api.github.com/repos/pedrammokarrami/Game-chat')
      .then((res) => {
        if (!active) return;
        setRepoVerified(res.ok);
      })
      .catch(() => {
        if (!active) return;
        setRepoVerified(false);
      });
    return () => {
      active = false;
    };
  }, [localMounted, externalUrl]);

  const handleExit = () => {
    playPsBack();
    onExit();
  };

  return (
    <section
      aria-label="Game-chat Repository Portal"
      style={
        {
          '--portal-x': `${origin.x}px`,
          '--portal-y': `${origin.y}px`,
        } as React.CSSProperties
      }
      className={`fixed inset-0 z-50 h-[100dvh] w-full bg-[#050811]/95 flex flex-col overflow-hidden ${closing ? 'portal-warp-exit' : 'portal-warp-enter'}`}
    >
      {/* Top-Left 3D Icon-Only Portal Exit Button */}
      <div className="fixed top-0 left-0 z-50 px-5 pt-safe pointer-events-none">
        <div className="pointer-events-auto">
          <PortalExitKeycap onClick={handleExit} data-testid="exit-social-portal" />
        </div>
      </div>

      {/* Direct Repository Mount or External Bridge */}
      {localMounted && LazyLocalGameChat ? (
        <div className="w-full h-full">
          <Suspense fallback={<div className="w-full h-full bg-[#050811]" />}>
            <LazyLocalGameChat />
          </Suspense>
        </div>
      ) : externalUrl ? (
        <iframe
          src={externalUrl}
          title="Game-chat"
          className="w-full h-full border-0"
          allow="microphone; camera; clipboard-write"
        />
      ) : (
        <div
          id="external-repo-game-chat"
          data-repo={repoUrl}
          data-repo-verified={repoVerified === null ? 'pending' : repoVerified ? 'true' : 'false'}
          className="w-full h-full flex items-center justify-center p-6"
        >
          <div className="w-full max-w-md aspect-[4/3] rounded-3xl border border-cyan-400/20 bg-slate-950/75 shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex flex-col items-center justify-center gap-5 p-8">
            <GitHubLinkKeycap href={repoUrl} label="Open Game-chat Repository on GitHub" />
            <div className="text-center space-y-1">
              <p className="font-display text-sm tracking-wider text-slate-200">
                pedrammokarrami/Game-chat
              </p>
              <p className="font-mono-tabular text-xs text-slate-400">
                {repoVerified === null
                  ? 'Verifying repository mount...'
                  : repoVerified
                    ? 'External repository verified · Ready to mount'
                    : 'Awaiting local submodule or VITE_GAME_CHAT_URL'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
