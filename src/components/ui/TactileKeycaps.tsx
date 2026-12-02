import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { RepoModuleId } from '../../utils/visionLogic';

/**
 * Tactile console keycaps that are actually mounted in the app.
 * Unused keycap variants were removed during the code-quality pass.
 */

interface KeycapButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  active?: boolean;
  tone?: 'neutral' | 'cyan' | 'emerald' | 'amber' | 'crimson' | 'violet';
  size?: 'sm' | 'md' | 'lg';
}

const TONE_CLASSES: Record<NonNullable<KeycapButtonProps['tone']>, string> = {
  neutral:
    'bg-gradient-to-b from-slate-800/95 to-slate-950/95 border-slate-500/35 hover:border-cyan-300/50 text-slate-100',
  cyan:
    'bg-gradient-to-b from-cyan-900/80 to-slate-950/95 border-cyan-400/45 hover:border-cyan-300/80 text-cyan-200',
  emerald:
    'bg-gradient-to-b from-emerald-900/80 to-slate-950/95 border-emerald-400/45 hover:border-emerald-300/80 text-emerald-200',
  amber:
    'bg-gradient-to-b from-amber-900/80 to-slate-950/95 border-amber-400/45 hover:border-amber-300/80 text-amber-200',
  crimson:
    'bg-gradient-to-b from-rose-900/85 to-slate-950/95 border-rose-400/50 hover:border-rose-300/85 text-rose-200',
  violet:
    'bg-gradient-to-b from-violet-900/80 to-slate-950/95 border-violet-400/45 hover:border-violet-300/80 text-violet-200',
};

const SIZE_CLASSES: Record<NonNullable<KeycapButtonProps['size']>, string> = {
  sm: 'w-11 h-11 rounded-xl',
  md: 'w-12 h-12 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export function KeycapButton({
  children,
  active = false,
  tone = 'neutral',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: KeycapButtonProps) {
  return (
    <button
      type={type}
      className={`keycap-3d relative inline-flex items-center justify-center shrink-0 border select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} ${active ? 'keycap-3d-active ring-1 ring-cyan-300/55' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Optical viewfinder + holographic laser scanline. */
export function MediaVisionKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone="cyan"
      size="md"
      aria-label="Scan Game Image or Video"
      title="Scan Game Image or Video"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6 overflow-visible" aria-hidden="true">
        <path
          d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M19 4h3.5A1.5 1.5 0 0 1 24 5.5V9M24 19v3.5a1.5 1.5 0 0 1-1.5 1.5H19M9 24H5.5A1.5 1.5 0 0 1 4 22.5V19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="14" cy="14" r="3.4" fill="none" stroke="#67e8f9" strokeWidth="1.6" />
        <line
          x1="6"
          y1="14"
          x2="22"
          y2="14"
          stroke="#22d3ee"
          strokeWidth="2"
          strokeLinecap="round"
          className="anim-laser-scan"
        />
      </svg>
    </KeycapButton>
  );
}

/** Luminous sphere + pulsing voice rings. */
export function LiveVoiceKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone="violet"
      size="md"
      aria-label="Open Live Voice Hologram"
      title="Open Live Voice Hologram"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6 overflow-visible" aria-hidden="true">
        <circle
          cx="14"
          cy="14"
          r="9"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="1.4"
          className="anim-voice-ring origin-center"
        />
        <circle
          cx="14"
          cy="14"
          r="6.5"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="1.3"
          opacity="0.7"
        />
        <defs>
          <radialGradient id="holoSphereCore" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#7c3aed" />
          </radialGradient>
        </defs>
        <circle cx="14" cy="14" r="4.2" fill="url(#holoSphereCore)" />
      </svg>
    </KeycapButton>
  );
}

/** Curved rewind arrow with a subtle nudge. */
export function BackKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone="neutral"
      size="md"
      aria-label="Return to Previous View"
      title="Back"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6 anim-nudge-left" aria-hidden="true">
        <path
          d="M11.5 8L5.5 14L11.5 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 14H17.5C20.5 14 22.5 16 22.5 19"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </KeycapButton>
  );
}

/** Crimson glowing power glyph. */
export function EndVoiceKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone="crimson"
      size="lg"
      aria-label="End Live Voice Session"
      title="End Live Voice"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-7 h-7 overflow-visible" aria-hidden="true">
        <circle
          cx="14"
          cy="14"
          r="10"
          fill="none"
          stroke="#fb7185"
          strokeWidth="1.2"
          className="anim-voice-ring origin-center"
        />
        <path
          d="M9.5 8.8A7 7 0 1 0 18.5 8.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="14"
          y1="5.5"
          x2="14"
          y2="13.5"
          stroke="#fda4af"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </KeycapButton>
  );
}

/** Mic mute/unmute with a live level ring. */
export function MicToggleKeycap({
  muted,
  level = 0,
  ...props
}: Omit<KeycapButtonProps, 'children'> & { muted: boolean; level?: number }) {
  const ringScale = muted ? 1 : 1 + Math.min(0.35, level * 0.45);
  return (
    <KeycapButton
      tone={muted ? 'crimson' : 'cyan'}
      size="lg"
      active={!muted}
      aria-label={muted ? 'Unmute Microphone' : 'Mute Microphone'}
      title={muted ? 'Unmute Mic' : 'Mute Mic'}
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-7 h-7 overflow-visible" aria-hidden="true">
        {!muted ? (
          <circle
            cx="14"
            cy="14"
            r="10"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.4"
            opacity="0.65"
            style={{ transform: `scale(${ringScale})`, transformOrigin: 'center' }}
          />
        ) : null}
        <rect
          x="11"
          y="5.5"
          width="6"
          height="10.5"
          rx="3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M8 13.5a6 6 0 0 0 12 0M14 19.5v3.5M10.5 23h7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {muted ? (
          <line
            x1="6"
            y1="22"
            x2="22"
            y2="6"
            stroke="#fb7185"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ) : null}
      </svg>
    </KeycapButton>
  );
}

/** Portal exit keycap used by the social portal. */
export function PortalExitKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="cyan" size="md" aria-label="Exit Portal" title="Exit Portal" {...props}>
      <svg viewBox="0 0 28 28" className="w-6 h-6" aria-hidden="true">
        <circle
          cx="15"
          cy="14"
          r="8.5"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.6"
          strokeDasharray="34 14"
        />
        <path
          d="M13 10L8.5 14L13 18M9 14H19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-nudge-left"
        />
      </svg>
    </KeycapButton>
  );
}

/** Step-2 card emblem. */
export function ModuleEmblemIcon({ moduleId }: { moduleId: RepoModuleId }) {
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12" aria-hidden="true">
      {moduleId === 'Ai-petros-game-analyz' ? (
        <>
          <rect
            x="8"
            y="10"
            width="32"
            height="28"
            rx="6"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.2"
          />
          <path
            d="M14 28L20 21L26 25L34 16"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="16" r="2.5" fill="#22d3ee" />
        </>
      ) : null}
      {moduleId === 'Aipetros--porojectot' ? (
        <>
          <polygon
            points="24,6 40,16 40,32 24,42 8,32 8,16"
            fill="none"
            stroke="#818cf8"
            strokeWidth="2.2"
          />
          <polygon
            points="24,14 33,19.5 33,28.5 24,34 15,28.5 15,19.5"
            fill="rgba(129,140,248,0.22)"
            stroke="#e2e8f0"
            strokeWidth="1.8"
          />
        </>
      ) : null}
      {moduleId === 'Petros-gamepad' ? (
        <>
          <path
            d="M12 18C9 18 7 21 7 25L6.5 31C6.2 33.5 8.5 35 10.8 33.5L15.5 30H32.5L37.2 33.5C39.5 35 41.8 33.5 41.5 31L41 25C41 21 39 18 36 18H12Z"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M14 24H18M16 22V26" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="31" cy="23" r="1.5" fill="#34d399" />
          <circle cx="34" cy="26" r="1.5" fill="#38bdf8" />
        </>
      ) : null}
      {moduleId === 'CompetitionsArena' ? (
        <>
          <path
            d="M16 11H32V19C32 23.4 28.4 27 24 27C19.6 27 16 23.4 16 19V11Z"
            fill="rgba(251,191,36,0.18)"
            stroke="#fbbf24"
            strokeWidth="2.2"
          />
          <path
            d="M16 14H11C11 18.5 13 20.5 16 20.5M32 14H37C37 18.5 35 20.5 32 20.5"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M24 27V34M17 36H31" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}
