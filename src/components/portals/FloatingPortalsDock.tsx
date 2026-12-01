import type { MouseEvent } from 'react';

export type PortalTarget = 'social-world' | 'competitions-arena';

interface FloatingPortalsDockProps {
  onOpenPortal: (target: PortalTarget, origin: { x: number; y: number }) => void;
}

export function FloatingPortalsDock({ onOpenPortal }: FloatingPortalsDockProps) {
  const handleTrigger = (target: PortalTarget, e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onOpenPortal(target, {
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    });
  };

  return (
    <nav
      aria-label="Portals Dock"
      className="fixed bottom-6 left-5 z-40 flex items-center gap-3.5 pb-[env(safe-area-inset-bottom)]"
    >
      {/* Orb 1 (Left): 3D Social World Portal Orb (Game-chat) */}
      <button
        type="button"
        data-testid="portal-orb-social"
        aria-label="Open Social World Portal"
        title="Social World Portal"
        onClick={(e) => handleTrigger('social-world', e)}
        className="keycap-3d group relative w-16 h-16 rounded-full cursor-pointer border border-cyan-300/45 bg-[radial-gradient(circle_at_30%_25%,rgba(165,243,252,0.55),rgba(14,116,144,0.65)_48%,rgba(30,27,75,0.94)_100%)] shadow-[0_8px_24px_rgba(6,182,212,0.35),inset_0_2px_6px_rgba(255,255,255,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="socialCoreGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ecfeff" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#7c3aed" />
            </radialGradient>
          </defs>
          {/* Outer rotating orbital ring */}
          <g className="anim-orb-cw origin-center">
            <ellipse
              cx="32"
              cy="32"
              rx="23"
              ry="11"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="1.5"
              strokeDasharray="18 8"
              opacity="0.8"
            />
            <circle cx="54" cy="32" r="3.4" fill="#a5f3fc" />
            <circle cx="10" cy="32" r="3.1" fill="#c084fc" />
          </g>
          {/* Secondary tilted ring */}
          <g className="anim-orb-ccw origin-center">
            <ellipse
              cx="32"
              cy="32"
              rx="13"
              ry="22"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="1.2"
              opacity="0.65"
            />
          </g>
          {/* Central multiplayer nexus core */}
          <circle cx="32" cy="32" r="7.5" fill="url(#socialCoreGrad)" />
        </svg>
      </button>

      {/* Orb 2 (Right): 3D Global Competitions & Esports Arena Portal Orb */}
      <button
        type="button"
        data-testid="portal-orb-competitions"
        aria-label="Open Global Competitions and Esports Arena"
        title="Global Competitions & Esports Arena"
        onClick={(e) => handleTrigger('competitions-arena', e)}
        className="keycap-3d group relative w-16 h-16 rounded-full cursor-pointer border border-amber-300/50 bg-[radial-gradient(circle_at_30%_25%,rgba(253,230,138,0.52),rgba(180,83,9,0.68)_46%,rgba(6,78,59,0.95)_100%)] shadow-[0_8px_24px_rgba(245,158,11,0.35),inset_0_2px_6px_rgba(255,255,255,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Dual counter-rotating championship rings */}
          <g className="anim-orb-cw origin-center">
            <circle
              cx="32"
              cy="32"
              r="24"
              fill="none"
              stroke="#fcd34d"
              strokeWidth="1.4"
              strokeDasharray="14 7 4 7"
              opacity="0.85"
            />
            <circle cx="32" cy="8" r="2.2" fill="#34d399" />
            <circle cx="32" cy="56" r="2.2" fill="#fde68a" />
          </g>
          <g className="anim-orb-ccw origin-center">
            <circle
              cx="32"
              cy="32"
              r="18"
              fill="none"
              stroke="#34d399"
              strokeWidth="1.3"
              strokeDasharray="9 6"
              opacity="0.75"
            />
          </g>
          {/* Sculpted Championship Trophy Core */}
          <path
            d="M24 22H40V29C40 33.4 36.4 37 32 37C27.6 37 24 33.4 24 29V22Z"
            fill="#fbbf24"
            stroke="#fef3c7"
            strokeWidth="1.4"
          />
          <path
            d="M24 24.5H19.5C19.5 28.5 21.5 30.5 24 30.5M40 24.5H44.5C44.5 28.5 42.5 30.5 40 30.5"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M32 37V43M26 44H38" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </nav>
  );
}
