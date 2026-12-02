import type { CSSProperties, MouseEvent } from 'react';

export type PortalTarget = 'social-world' | 'competitions-arena';

interface FloatingPortalsDockProps {
  onOpenPortal: (target: PortalTarget, origin: { x: number; y: number }) => void;
  collapsed?: boolean;
}

export function FloatingPortalsDock({ onOpenPortal, collapsed = false }: FloatingPortalsDockProps) {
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
      style={{
        transform: collapsed ? 'translateY(140%)' : 'translateY(0)',
        opacity: collapsed ? 0 : 1,
      }}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto flex w-fit items-center gap-1.5 rounded-2xl border border-white/12 bg-[#05080f]/85 p-1.5 mb-[max(0.85rem,env(safe-area-inset-bottom))] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
    >
      <button
        type="button"
        data-testid="portal-orb-social"
        aria-label="Open Social World Portal"
        onClick={(e) => handleTrigger('social-world', e)}
        style={{ '--accent': '#58d8ff' } as CSSProperties}
        className="group flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors duration-300 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full opacity-70 blur-md transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: 'radial-gradient(circle at 50% 55%, #22d3ee55, transparent 68%)' }}
          />
          <svg viewBox="0 0 64 64" className="relative h-10 w-10" aria-hidden="true">
            <defs>
              <radialGradient id="socialCoreGrad" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ecfeff" />
                <stop offset="52%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#7c3aed" />
              </radialGradient>
            </defs>
            <g className="anim-orb-cw origin-center">
              <ellipse
                cx="32"
                cy="32"
                rx="23"
                ry="11"
                fill="none"
                stroke="#67e8f9"
                strokeWidth="1.4"
                strokeDasharray="18 8"
                opacity="0.85"
              />
              <circle cx="54" cy="32" r="3" fill="#a5f3fc" />
            </g>
            <g className="anim-orb-ccw origin-center">
              <ellipse
                cx="32"
                cy="32"
                rx="13"
                ry="22"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="1.1"
                opacity="0.6"
              />
            </g>
            <circle cx="32" cy="32" r="7" fill="url(#socialCoreGrad)" />
          </svg>
        </span>
        <span className="text-left">
          <span className="block text-[8.5px] uppercase tracking-[0.16em] text-slate-500">
            Portal
          </span>
          <span className="font-display block text-[11.5px] font-bold text-slate-200">
            Social World
          </span>
        </span>
      </button>

      <span aria-hidden="true" className="h-8 w-px bg-white/10" />

      <button
        type="button"
        data-testid="portal-orb-competitions"
        aria-label="Open Global Competitions and Esports Arena"
        onClick={(e) => handleTrigger('competitions-arena', e)}
        style={{ '--accent': '#fbbf24' } as CSSProperties}
        className="group flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors duration-300 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full opacity-70 blur-md transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: 'radial-gradient(circle at 50% 55%, #fbbf2455, transparent 68%)' }}
          />
          <svg viewBox="0 0 64 64" className="relative h-10 w-10" aria-hidden="true">
            <g className="anim-orb-cw origin-center">
              <circle
                cx="32"
                cy="32"
                r="24"
                fill="none"
                stroke="#fcd34d"
                strokeWidth="1.3"
                strokeDasharray="14 7 4 7"
                opacity="0.9"
              />
              <circle cx="32" cy="8" r="2" fill="#34d399" />
            </g>
            <g className="anim-orb-ccw origin-center">
              <circle
                cx="32"
                cy="32"
                r="18"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.2"
                strokeDasharray="9 6"
                opacity="0.7"
              />
            </g>
            <path
              d="M24 22H40V29C40 33.4 36.4 37 32 37C27.6 37 24 33.4 24 29V22Z"
              fill="#fbbf24"
              stroke="#fef3c7"
              strokeWidth="1.3"
            />
            <path d="M32 37V43M26 44H38" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="text-left">
          <span className="block text-[8.5px] uppercase tracking-[0.16em] text-slate-500">
            Portal
          </span>
          <span className="font-display block text-[11.5px] font-bold text-slate-200">
            Arena Hub
          </span>
        </span>
      </button>
    </nav>
  );
}
