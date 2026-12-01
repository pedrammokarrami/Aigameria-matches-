import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { RepoModuleId } from '../../utils/visionLogic';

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

/** 1. Media Vision Scan Keycap: optical camera viewfinder + vertical holographic laser scanline */
export function MediaVisionKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="cyan" size="md" aria-label="Scan Game Image or Video" title="Scan Game Image or Video" {...props}>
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

/** 2. Live Voice Hologram Trigger Keycap: luminous sphere + pulsing concentric voice-wave rings */
export function LiveVoiceKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="violet" size="md" aria-label="Open Live Voice Hologram" title="Open Live Voice Hologram" {...props}>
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

/** 3. Back / Return Keycap: sculpted curved rewind/chevron arrow with subtle left-nudge motion */
export function BackKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="neutral" size="md" aria-label="Return to Previous View" title="Back" {...props}>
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

/** 4. Expand / Collapse Keycap: 4-corner outward/inward bracket arrows that breathe */
export function ExpandToggleKeycap({
  expanded,
  ...props
}: Omit<KeycapButtonProps, 'children'> & { expanded: boolean }) {
  return (
    <KeycapButton
      tone="cyan"
      size="md"
      active={expanded}
      aria-label={expanded ? 'Collapse Module' : 'Expand Module'}
      title={expanded ? 'Collapse' : 'Expand'}
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6 anim-breathe-out" aria-hidden="true">
        {expanded ? (
          <path
            d="M10 5v5H5M18 5v5h5M10 23v-5H5M18 23v-5h5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M5 10V5h5M23 10V5h-5M5 18v5h5M23 18v5h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </KeycapButton>
  );
}

/** 5. End Live Voice Keycap: crimson glowing power/disconnect glyph */
export function EndVoiceKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="crimson" size="lg" aria-label="End Live Voice Session" title="End Live Voice" {...props}>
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
        <line x1="14" y1="5.5" x2="14" y2="13.5" stroke="#fda4af" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </KeycapButton>
  );
}

/** 6. Mic Mute/Unmute Toggle Keycap */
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
        {!muted && (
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
        )}
        <rect x="11" y="5.5" width="6" height="10.5" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
        <path
          d="M8 13.5a6 6 0 0 0 12 0M14 19.5v3.5M10.5 23h7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {muted && (
          <line x1="6" y1="22" x2="22" y2="6" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
        )}
      </svg>
    </KeycapButton>
  );
}

/** 7. Portal Exit Keycap (Top-left in portals) */
export function PortalExitKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="cyan" size="md" aria-label="Exit Portal" title="Exit Portal" {...props}>
      <svg viewBox="0 0 28 28" className="w-6 h-6" aria-hidden="true">
        <circle cx="15" cy="14" r="8.5" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="34 14" />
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

/** 8. Solo (1v1) Mode Keycap: crossed blades / single-duelist emblem */
export function SoloModeKeycap({ active, ...props }: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone={active ? 'amber' : 'neutral'}
      size="md"
      active={active}
      aria-label="Solo 1v1 Mode"
      title="Solo 1v1 Mode"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6 anim-clash" aria-hidden="true">
        <path
          d="M6 22L19 9L22 6L19 9M22 22L9 9L6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M7.5 17.5L10.5 20.5M20.5 17.5L17.5 20.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </KeycapButton>
  );
}

/** 9. Squad / Group Mode Keycap: multi-node tactical squad shield emblem */
export function SquadModeKeycap({ active, ...props }: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone={active ? 'cyan' : 'neutral'}
      size="md"
      active={active}
      aria-label="Squad and Group Mode"
      title="Squad Mode"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6" aria-hidden="true">
        <path
          d="M14 4L22 7.5V14C22 19 18.6 22.8 14 24.5C9.4 22.8 6 19 6 14V7.5L14 4Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="11" r="1.8" fill="#38bdf8" />
        <circle cx="10.2" cy="15.5" r="1.5" fill="#67e8f9" />
        <circle cx="17.8" cy="15.5" r="1.5" fill="#67e8f9" />
      </svg>
    </KeycapButton>
  );
}

/** 10. Fan Rally / Supporter Keycap: stadium megaphone + radiating supporter waves */
export function FanRallyKeycap({ active, ...props }: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone={active ? 'emerald' : 'neutral'}
      size="sm"
      active={active}
      aria-label="Rally Fan Support"
      title="Rally Fan Support"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-5 h-5 overflow-visible" aria-hidden="true">
        <path
          d="M6 12.5V16.5H9.5L17.5 20.5V8.5L9.5 12.5H6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M9.5 16.5L11 21.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path
          d="M20.5 11.5A4.5 4.5 0 0 1 20.5 17.5"
          fill="none"
          stroke="#34d399"
          strokeWidth="1.9"
          strokeLinecap="round"
          className="anim-wave-emit"
        />
      </svg>
    </KeycapButton>
  );
}

/** 11. Like / Hype Reaction Keycap: crystalline heart core */
export function LikeHypeKeycap({ active, ...props }: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone={active ? 'crimson' : 'neutral'}
      size="sm"
      active={active}
      aria-label="Like Match"
      title="Like Match"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-5 h-5" aria-hidden="true">
        <path
          d="M14 23.2L6.2 15.6C4.2 13.6 4.2 10.3 6.3 8.3C8.2 6.5 11.2 6.7 13 8.7L14 9.8L15 8.7C16.8 6.7 19.8 6.5 21.7 8.3C23.8 10.3 23.8 13.6 21.8 15.6L14 23.2Z"
          fill={active ? '#fb7185' : 'none'}
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    </KeycapButton>
  );
}

/** 12. Prediction / Odds Backing Keycap: dual-scale probability prism */
export function PredictionOddsKeycap({ active, ...props }: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton
      tone={active ? 'amber' : 'neutral'}
      size="sm"
      active={active}
      aria-label="Back Match Prediction Odds"
      title="Back Prediction"
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-5 h-5" aria-hidden="true">
        <polygon
          points="14,4 22.5,14 14,24 5.5,14"
          fill={active ? 'rgba(251,191,36,0.22)' : 'none'}
          stroke="#fbbf24"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <line x1="14" y1="4" x2="14" y2="24" stroke="#34d399" strokeWidth="1.4" />
        <line x1="5.5" y1="14" x2="22.5" y2="14" stroke="#fbbf24" strokeWidth="1.4" />
      </svg>
    </KeycapButton>
  );
}

/** 13. Create Challenge / Forge Match Keycap */
export function ForgeMatchKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="emerald" size="md" aria-label="Forge New Challenge" title="Create Challenge" {...props}>
      <svg viewBox="0 0 28 28" className="w-6 h-6" aria-hidden="true">
        <path
          d="M14 5L21 8V14.5C21 18.8 18 22 14 23.5C10 22 7 18.8 7 14.5V8L14 5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M14 10.5V17.5M10.5 14H17.5" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </KeycapButton>
  );
}

/** 14. Confirm Forge / Submit Challenge Keycap (Icon-Only) */
export function ConfirmForgeKeycap(props: Omit<KeycapButtonProps, 'children'>) {
  return (
    <KeycapButton tone="emerald" size="lg" aria-label="Publish Challenge" title="Confirm" {...props}>
      <svg viewBox="0 0 28 28" className="w-6 h-6" aria-hidden="true">
        <path
          d="M6.5 14.5L11.5 19.5L21.5 8.5"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </KeycapButton>
  );
}

/** 15. Minimal 3D GitHub Link Keycap (Icon-Only Anchor) */
export function GitHubLinkKeycap({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="keycap-3d inline-flex items-center justify-center w-12 h-12 rounded-xl border border-slate-500/40 bg-gradient-to-b from-slate-800/95 to-slate-950/95 text-slate-100 hover:border-cyan-300/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
    >
      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    </a>
  );
}

type LegacyGameGenre =
  | 'all'
  | 'tactical-fps'
  | 'sports-sim'
  | 'moba-strategy'
  | 'fighting-1v1'
  | 'battle-royale';

/** 16. Genre Selector 3D Icon-Only Keycaps */
const GENRE_LABELS: Record<LegacyGameGenre, string> = {
  all: 'All Genres Nexus',
  'tactical-fps': 'Tactical FPS',
  'sports-sim': 'Sports & Football',
  'moba-strategy': 'MOBA & Strategy',
  'fighting-1v1': 'Fighting Arena',
  'battle-royale': 'Battle Royale',
};

export function GenreKeycap({
  genre,
  active,
  ...props
}: Omit<KeycapButtonProps, 'children'> & { genre: LegacyGameGenre }) {
  const toneMap: Record<LegacyGameGenre, KeycapButtonProps['tone']> = {
    all: 'cyan',
    'tactical-fps': 'cyan',
    'sports-sim': 'emerald',
    'moba-strategy': 'amber',
    'fighting-1v1': 'crimson',
    'battle-royale': 'violet',
  };

  return (
    <KeycapButton
      tone={active ? toneMap[genre] : 'neutral'}
      size="sm"
      active={active}
      aria-label={GENRE_LABELS[genre]}
      title={GENRE_LABELS[genre]}
      {...props}
    >
      <svg viewBox="0 0 28 28" className="w-5 h-5" aria-hidden="true">
        {genre === 'all' && (
          <>
            <polygon points="14,4 23,9 23,19 14,24 5,19 5,9" fill="none" stroke="currentColor" strokeWidth="1.9" />
            <circle cx="14" cy="14" r="3" fill="#38bdf8" />
          </>
        )}
        {genre === 'tactical-fps' && (
          <>
            <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M14 4v4M14 20v4M4 14h4M20 14h4" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" />
            <circle cx="14" cy="14" r="1.8" fill="#f43f5e" />
          </>
        )}
        {genre === 'sports-sim' && (
          <>
            <circle cx="14" cy="14" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.9" />
            <polygon points="14,9.5 18,12.5 16.5,17.2 11.5,17.2 10,12.5" fill="#10b981" />
          </>
        )}
        {genre === 'moba-strategy' && (
          <>
            <path
              d="M5 19L7.5 9L14 14L20.5 9L23 19H5Z"
              fill="none"
              stroke="#eab308"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <line x1="6" y1="22" x2="22" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {genre === 'fighting-1v1' && (
          <>
            <path
              d="M7 17C7 12.5 10 9.5 14 9.5C18 9.5 21 12.5 21 17"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M9 19L19 9M19 19L9 9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </>
        )}
        {genre === 'battle-royale' && (
          <>
            <circle cx="14" cy="14" r="8.5" fill="none" stroke="#a855f7" strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx="14" cy="14" r="4" fill="none" stroke="#fbbf24" strokeWidth="1.9" />
          </>
        )}
      </svg>
    </KeycapButton>
  );
}

/** Step 2 Card Emblem SVG */
export function ModuleEmblemIcon({ moduleId }: { moduleId: RepoModuleId }) {
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12" aria-hidden="true">
      {moduleId === 'Ai-petros-game-analyz' && (
        <>
          <rect x="8" y="10" width="32" height="28" rx="6" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
          <path d="M14 28L20 21L26 25L34 16" fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="16" r="2.5" fill="#22d3ee" />
        </>
      )}
      {moduleId === 'Aipetros--porojectot' && (
        <>
          <polygon points="24,6 40,16 40,32 24,42 8,32 8,16" fill="none" stroke="#818cf8" strokeWidth="2.2" />
          <polygon points="24,14 33,19.5 33,28.5 24,34 15,28.5 15,19.5" fill="rgba(129,140,248,0.22)" stroke="#e2e8f0" strokeWidth="1.8" />
        </>
      )}
      {moduleId === 'Petros-gamepad' && (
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
      )}
      {moduleId === 'CompetitionsArena' && (
        <>
          <path
            d="M16 11H32V19C32 23.4 28.4 27 24 27C19.6 27 16 23.4 16 19V11Z"
            fill="rgba(251,191,36,0.18)"
            stroke="#fbbf24"
            strokeWidth="2.2"
          />
          <path d="M16 14H11C11 18.5 13 20.5 16 20.5M32 14H37C37 18.5 35 20.5 32 20.5" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 27V34M17 36H31" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
