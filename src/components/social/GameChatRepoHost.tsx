import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  getGitHubRepoUrl,
  hasLocalRepoFiles,
  resolveRepoEntryLoader,
} from '../../repos/repoRegistry';
import { playPsBack } from '../../utils/psMenuAudio';
import { GAME_CHAT_URL } from '../../api/config';
import { PortalExitKeycap } from '../ui/TactileKeycaps';

interface GameChatRepoHostProps {
  origin: { x: number; y: number };
  closing: boolean;
  onExit: () => void;
}

export function GameChatRepoHost({ origin, closing, onExit }: GameChatRepoHostProps) {
  const localMounted = useMemo(() => hasLocalRepoFiles('Game-chat'), []);
  const externalUrl = GAME_CHAT_URL;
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
          className="flex h-full w-full items-center justify-center p-5"
        >
          <div className="panel w-full max-w-md overflow-hidden rounded-[18px] p-5">
            <div className="flex items-center gap-2">
              <span className="pill pill-accent">Portal</span>
              <span className="pill">
                {repoVerified === null
                  ? 'Verifying link'
                  : repoVerified
                    ? 'Repository online'
                    : 'Not mounted'}
              </span>
            </div>

            <h2 className="font-display mt-3 text-[17px] font-bold text-slate-50">
              Social World
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
              Squad chat, party voice and community threads live in the Game-chat repository. Mount
              it locally at <span className="font-mono-tabular text-slate-300">src/repos/Game-chat</span>{' '}
              or set <span className="font-mono-tabular text-slate-300">VITE_GAME_CHAT_URL</span> to
              bridge the live build in.
            </p>

            <div className="mt-3 grid gap-1.5">
              {['Party voice channels', 'Squad match chat', 'Community threads'].map((item) => (
                <div
                  key={item}
                  className="panel-flat flex items-center gap-2 rounded-[10px] px-2.5 py-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-[5px] w-[5px] rotate-45 bg-cyan-300"
                  />
                  <span className="text-[11px] text-slate-300">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary h-9 px-3 text-[11.5px]"
              >
                <span className="relative z-[1]">Open Game-chat repository</span>
              </a>
              <span className="font-mono-tabular text-[10px] text-slate-500">
                pedrammokarrami/Game-chat
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
