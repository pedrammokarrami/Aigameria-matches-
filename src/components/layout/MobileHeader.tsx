import { AaaButton } from '../ui/ArenaUI';


export function MobileHeader(props: {
  liveCount?: number;
  onOpenArena?: () => void;
}) {
  const { liveCount = 0, onOpenArena } = props;
  return (
    <header
      className="relative z-30 flex shrink-0 items-center gap-2 border-b border-white/[0.06] bg-[#04070e]/90 px-4 pt-safe pb-2.5 backdrop-blur-xl sm:px-5"
    >
      <div className="flex shrink-0 select-none items-center gap-2.5">
        <div
          className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-cyan-300/30 bg-gradient-to-br from-[#101a29] to-[#04070d]"
          style={{
            boxShadow:
              '0 0 18px -6px rgba(88,216,255,0.9), inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 36 36" className="h-5 w-5">
            <defs>
              <linearGradient id="agBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="55%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <path
              d="M6 27L13.5 9H17L24.5 27H20.8L19.1 22.8H11.4L9.7 27H6ZM12.6 19.6H17.9L15.25 13L12.6 19.6Z"
              fill="url(#agBrandGrad)"
            />
            <path
              d="M27.5 14.2C26.3 13 24.8 12.4 23.1 12.5C20.2 12.7 18.2 15.1 18.2 18.1C18.2 21.4 20.5 23.8 23.8 23.8C25.8 23.8 27.3 22.9 28.2 21.5V18.3H23.6V20.9H25.5C25.1 21.4 24.5 21.6 23.8 21.6C22 21.6 20.9 20.1 20.9 18.1C20.9 16.1 22.1 14.7 23.9 14.7C24.9 14.7 25.7 15.1 26.3 15.9L27.5 14.2Z"
              fill="#38bdf8"
            />
          </svg>
        </div>

        <div className="min-w-0">
          <p className="font-display text-[14px] font-bold leading-none tracking-[0.16em] text-slate-50">
            AIGAMERIA
          </p>
          <p className="t-eyebrow mt-1">Command deck</p>
        </div>
      </div>

      <div className="pointer-events-auto ml-auto flex items-center gap-1.5">
        {liveCount > 0 ? (
          <span className="pill pill-live">
            <span className="live-dot" aria-hidden="true" />
            {liveCount} live
          </span>
        ) : null}
        {onOpenArena ? (
          <AaaButton
            variant="secondary"
            size="sm"
            icon="swords"
            accent="#fbbf24"
            onClick={onOpenArena}
            data-testid="header-open-arena"
          >
            Arena
          </AaaButton>
        ) : null}
      </div>
    </header>
  );
}
