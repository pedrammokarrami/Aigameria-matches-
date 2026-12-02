import {
  useId,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArenaIcon, type ArenaIconName } from './ArenaIcons';
import type { GameDiscipline, TournamentStatus } from '../../types/competitions';

/* ------------------------------------------------------------------ button */

export type AaaButtonVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'tab';
export type AaaButtonSize = 'sm' | 'md' | 'lg';

export interface AaaButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  variant?: AaaButtonVariant;
  size?: AaaButtonSize;
  accent?: string;
  selected?: boolean;
  iconOnly?: boolean;
  icon?: ArenaIconName;
  iconSize?: number;
  trailingIcon?: ArenaIconName;
  children?: ReactNode;
}

const VARIANT_CLASS: Record<AaaButtonVariant, string> = {
  primary: 'btn btn-primary',
  secondary: 'btn',
  ghost: 'btn btn-ghost',
  quiet: 'btn btn-quiet',
  tab: 'btn btn-tab',
};

const SIZE_CLASS: Record<AaaButtonSize, string> = {
  sm: 'h-8 px-3 text-[11.5px]',
  md: 'h-10 px-4 text-[12.5px]',
  lg: 'h-12 px-5 text-[14px]',
};

const ICON_SIZE_CLASS: Record<AaaButtonSize, string> = {
  sm: 'btn-icon-sm',
  md: 'btn-icon',
  lg: 'btn-icon h-12 w-12',
};

export function AaaButton({
  variant = 'secondary',
  size = 'md',
  accent,
  selected = false,
  iconOnly = false,
  icon,
  iconSize,
  trailingIcon,
  className = '',
  style,
  children,
  type = 'button',
  ...rest
}: AaaButtonProps) {
  const mergedStyle = {
    ...(accent ? ({ '--accent': accent } as CSSProperties) : null),
    ...style,
  } as CSSProperties;

  const glyph = iconSize ?? (size === 'lg' ? 20 : size === 'sm' ? 14 : 17);

  return (
    <button
      type={type}
      style={mergedStyle}
      aria-pressed={rest['aria-pressed'] ?? (selected ? true : undefined)}
      className={[
        VARIANT_CLASS[variant],
        iconOnly ? ICON_SIZE_CLASS[size] : SIZE_CLASS[size],
        selected ? 'btn-selected' : '',
        'shrink-0',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon ? <ArenaIcon name={icon} size={glyph} /> : null}
      {!iconOnly && children ? (
        <span className="relative z-[1] whitespace-nowrap leading-none">{children}</span>
      ) : null}
      {iconOnly && !icon && children ? (
        <span className="relative z-[1] flex items-center justify-center leading-none">{children}</span>
      ) : null}
      {trailingIcon ? <ArenaIcon name={trailingIcon} size={glyph - 2} /> : null}
    </button>
  );
}

/* -------------------------------------------------------------------- pills */

const STATUS_CLASS: Record<TournamentStatus, string> = {
  LIVE: 'pill pill-live',
  UPCOMING: 'pill pill-upcoming',
  FINALS: 'pill pill-finals',
  COMPLETED: 'pill pill-completed',
};

const STATUS_LABEL: Record<TournamentStatus, string> = {
  LIVE: 'Live',
  UPCOMING: 'Upcoming',
  FINALS: 'Finals',
  COMPLETED: 'Final',
};

export function StatusPill({
  status,
  label,
  className = '',
}: {
  status: TournamentStatus;
  label?: string;
  className?: string;
}) {
  return (
    <span className={[STATUS_CLASS[status], className].join(' ')}>
      {status === 'LIVE' ? <span className="live-dot" aria-hidden="true" /> : null}
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}

export function Tag({
  children,
  accent,
  className = '',
}: {
  children: ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <span
      className={['pill pill-accent', className].join(' ')}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------- meter */

export function Meter({
  value,
  max = 100,
  colorFrom = 'var(--accent)',
  colorTo = 'var(--accent)',
  height = 6,
  className = '',
}: {
  value: number;
  max?: number;
  colorFrom?: string;
  colorTo?: string;
  height?: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className={['meter', className].join(' ')} style={{ height }}>
      <div
        className="meter-fill"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${colorFrom}, ${colorTo})`,
          boxShadow: `0 0 12px -2px ${colorTo}`,
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ headings */

export function SectionHeading({
  eyebrow,
  title,
  right,
  accent,
  className = '',
}: {
  eyebrow?: string;
  title: ReactNode;
  right?: ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={['flex items-end justify-between gap-3', className].join(' ')}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="t-eyebrow flex items-center gap-1.5" style={accent ? { color: accent } : undefined}>
            <span
              aria-hidden="true"
              className="inline-block h-[5px] w-[5px] rotate-45"
              style={{ background: accent ?? 'var(--accent)' }}
            />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="t-title mt-1 text-[15px] leading-tight sm:text-[17px]">{title}</h2>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

/* --------------------------------------------------------------- segmented */

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  icon?: ArenaIconName;
  count?: number;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  layoutKey,
  accent,
  ariaLabel,
  className = '',
  style,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutKey: string;
  accent?: string;
  ariaLabel: string;
  className?: string;
  style?: CSSProperties;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      className={['seg no-scrollbar overflow-x-auto', className].join(' ')}
      style={{ ...(accent ? { '--accent': accent } : null), ...style } as CSSProperties}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-active={active}
            onClick={() => onChange(option.id)}
            className="seg-item"
          >
            {active ? (
              <motion.span
                layoutId={layoutKey}
                className="seg-thumb"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }
                }
              />
            ) : null}
            <span className="relative z-[1] flex items-center gap-1.5">
              {option.icon ? <ArenaIcon name={option.icon} size={13} /> : null}
              {option.label}
              {typeof option.count === 'number' ? (
                <span className="font-mono-tabular text-[9.5px] opacity-60">{option.count}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ crests */

export function TeamCrest({
  tag,
  accent = '#58d8ff',
  accent2 = '#7c9cff',
  size = 44,
  className = '',
}: {
  tag: string;
  accent?: string;
  accent2?: string;
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const letters = tag.slice(0, 3).toUpperCase();
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 4px 12px ${accent}55)` }}
    >
      <defs>
        <linearGradient id={`crest-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor={accent2} />
        </linearGradient>
        <linearGradient id={`crestfill-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#16202f" />
          <stop offset="100%" stopColor="#05080f" />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5 41 9.6v14.2c0 10-6.8 17.4-17 20.7-10.2-3.3-17-10.7-17-20.7V9.6L24 3.5Z"
        fill={`url(#crestfill-${uid})`}
        stroke={`url(#crest-${uid})`}
        strokeWidth="1.7"
      />
      <path
        d="M24 3.5 41 9.6v14.2c0 10-6.8 17.4-17 20.7-10.2-3.3-17-10.7-17-20.7V9.6L24 3.5Z"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.14"
        strokeWidth="0.7"
      />
      <text
        x="24"
        y="27.4"
        textAnchor="middle"
        fontFamily="Chakra Petch, system-ui, sans-serif"
        fontSize={letters.length > 2 ? 11.5 : 13.5}
        fontWeight="700"
        fill="#f2f7ff"
        letterSpacing="0.4"
      >
        {letters}
      </text>
      <path d="M15.5 34.5h17" stroke={`url(#crest-${uid})`} strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

/* -------------------------------------------------------------- emblems ---- */

export function DisciplineEmblem({
  discipline,
  size = 28,
  className = '',
}: {
  discipline: GameDiscipline;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {discipline === 'fc27' ? (
        <>
          <circle cx="16" cy="16" r="10.5" />
          <path d="m16 10.6 4.4 3.2-1.7 5.2h-5.4l-1.7-5.2L16 10.6Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M16 5.5v3.2M25.5 13.4l-3 1.5M22 25l-2.6-3.6M10 25l2.6-3.6M6.5 13.4l3 1.5" strokeOpacity="0.55" />
        </>
      ) : null}
      {discipline === 'cs2' ? (
        <>
          <circle cx="16" cy="16" r="9" />
          <path d="M16 3.5v5M16 23.5v5M3.5 16h5M23.5 16h5" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </>
      ) : null}
      {discipline === 'cod' ? (
        <>
          <path d="M5 12.5a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7Z" />
          <circle cx="11.2" cy="16" r="2.4" fill="currentColor" fillOpacity="0.3" />
          <circle cx="20.8" cy="16" r="2.4" fill="currentColor" fillOpacity="0.3" />
          <path d="M16 9.5V6" strokeOpacity="0.6" />
        </>
      ) : null}
      {discipline === 'moba' ? (
        <>
          <path d="M6 22.5 8.2 9.5l5.4 6.3L16 7l2.4 8.8 5.4-6.3 2.2 13H6Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M9 25.5h14" strokeOpacity="0.6" />
          <circle cx="16" cy="18" r="1.6" fill="currentColor" />
        </>
      ) : null}
      {discipline === 'fighting' ? (
        <>
          <path d="M18.6 4.5 9.4 17.2h4.7L11.6 27.5l9.4-13h-4.8l2.4-10Z" fill="currentColor" fillOpacity="0.22" />
        </>
      ) : null}
    </svg>
  );
}

/* ------------------------------------------------------------- atmosphere -- */

