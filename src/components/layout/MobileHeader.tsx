export function MobileHeader() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 flex items-center justify-start px-5 pt-safe pb-3 pointer-events-none"
    >
      <div className="flex items-center gap-3 pointer-events-auto select-none whitespace-nowrap shrink-0">
        {/* Sculpted AG Brand Monogram */}
        <div
          className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-[#040711] border border-cyan-400/35 shadow-[0_5px_0_rgba(4,8,18,0.9),0_10px_22px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.28)]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 36 36" className="w-6 h-6">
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

        <span className="font-display text-lg sm:text-xl font-bold tracking-[0.14em] text-slate-100 drop-shadow-[0_2px_10px_rgba(56,189,248,0.25)]">
          AIGAMERIA
        </span>
      </div>
    </header>
  );
}
