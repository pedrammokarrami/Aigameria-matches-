import type { SVGProps } from 'react';

/**
 * Crisp vector icon set for the tactical HUD.
 * Replaces the previous canvas-generated PNG glyphs so every control stays
 * razor sharp at any size, device pixel ratio or zoom level.
 */
export type ArenaIconName =
  | 'back'
  | 'close'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronDown'
  | 'plus'
  | 'search'
  | 'scan'
  | 'mic'
  | 'heart'
  | 'megaphone'
  | 'chart'
  | 'swords'
  | 'users'
  | 'trophy'
  | 'clock'
  | 'bolt'
  | 'shield'
  | 'check'
  | 'filter'
  | 'sort'
  | 'fire'
  | 'target'
  | 'globe'
  | 'play'
  | 'link'
  | 'expand'
  | 'collapse'
  | 'activity'
  | 'arrowRight'
  | 'arrowUpRight'
  | 'minus'
  | 'layers'
  | 'spark'
  | 'grid'
  | 'star';

interface ArenaIconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: ArenaIconName;
  size?: number;
  strokeWidth?: number;
}

export function ArenaIcon({
  name,
  size = 18,
  strokeWidth = 1.9,
  className,
  ...rest
}: ArenaIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {renderPaths(name)}
    </svg>
  );
}

function renderPaths(name: ArenaIconName) {
  switch (name) {
    case 'back':
      return (
        <>
          <path d="M10 5 4 11l6 6" />
          <path d="M4 11h9.5a5.5 5.5 0 0 1 5.5 5.5V19" />
        </>
      );
    case 'close':
      return (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </>
      );
    case 'chevronLeft':
      return <path d="M14.5 5.5 8 12l6.5 6.5" />;
    case 'chevronRight':
      return <path d="M9.5 5.5 16 12l-6.5 6.5" />;
    case 'chevronDown':
      return <path d="M5.5 9.5 12 16l6.5-6.5" />;
    case 'plus':
      return (
        <>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </>
      );
    case 'minus':
      return <path d="M5 12h14" />;
    case 'search':
      return (
        <>
          <circle cx="10.8" cy="10.8" r="6.3" />
          <path d="m15.6 15.6 4.1 4.1" />
        </>
      );
    case 'scan':
      return (
        <>
          <path d="M4 8.6V6a2 2 0 0 1 2-2h2.6" />
          <path d="M20 8.6V6a2 2 0 0 0-2-2h-2.6" />
          <path d="M20 15.4V18a2 2 0 0 1-2 2h-2.6" />
          <path d="M4 15.4V18a2 2 0 0 0 2 2h2.6" />
          <path d="M7.5 12h9" />
          <circle cx="12" cy="12" r="2.1" />
        </>
      );
    case 'mic':
      return (
        <>
          <rect x="9.2" y="3" width="5.6" height="10.4" rx="2.8" />
          <path d="M6 11.4a6 6 0 0 0 12 0" />
          <path d="M12 17.4V21" />
          <path d="M9 21h6" />
        </>
      );
    case 'heart':
      return (
        <path d="M12 20.3 4.9 13.2a4.35 4.35 0 0 1 6.2-6.1l.9.9.9-.9a4.35 4.35 0 0 1 6.2 6.1Z" />
      );
    case 'megaphone':
      return (
        <>
          <path d="M4.5 10.2v3.6h2.9l6.6 3.6V6.6l-6.6 3.6H4.5Z" />
          <path d="m8 13.8 1.2 4.4" />
          <path d="M17.6 9.4a4 4 0 0 1 0 5.2" />
          <path d="M20 7.2a7.4 7.4 0 0 1 0 9.6" />
        </>
      );
    case 'chart':
      return (
        <>
          <path d="M4 19.5h16" />
          <path d="M7 19.5v-6" />
          <path d="M12 19.5V7" />
          <path d="M17 19.5v-9" />
        </>
      );
    case 'swords':
      return (
        <>
          <path d="M4.5 19.5 15 9" />
          <path d="m13.5 4.5 6 6-4.5-1-1.5-1.5-1-4.5Z" />
          <path d="M19.5 19.5 9 9" />
          <path d="m10.5 4.5-6 6 4.5-1L10.5 8l1-3.5Z" />
        </>
      );
    case 'users':
      return (
        <>
          <circle cx="9.2" cy="8.4" r="3.1" />
          <path d="M3.4 19.4a5.9 5.9 0 0 1 11.6 0" />
          <path d="M16 5.7a3 3 0 0 1 0 5.7" />
          <path d="M17.4 13.6a5.5 5.5 0 0 1 3.2 5" />
        </>
      );
    case 'trophy':
      return (
        <>
          <path d="M7.5 4h9v5.4a4.5 4.5 0 0 1-9 0V4Z" />
          <path d="M7.5 5.6H4.6V7a3.2 3.2 0 0 0 3 3.2" />
          <path d="M16.5 5.6h2.9V7a3.2 3.2 0 0 1-3 3.2" />
          <path d="M12 13.9V17" />
          <path d="M8.6 20.2h6.8" />
        </>
      );
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="8.2" />
          <path d="M12 7.4V12l3.2 1.9" />
        </>
      );
    case 'bolt':
      return <path d="M13.4 3 5.8 13.2h5L10.6 21l7.6-10.2h-5L13.4 3Z" />;
    case 'shield':
      return (
        <>
          <path d="M12 3.2 20 6.4v6.2c0 4.4-3.2 7.4-8 8.9-4.8-1.5-8-4.5-8-8.9V6.4Z" />
        </>
      );
    case 'check':
      return <path d="m5 12.6 4.6 4.6L19.2 7.4" />;
    case 'filter':
      return (
        <>
          <path d="M4 6.5h16" />
          <path d="M7 12h10" />
          <path d="M10 17.5h4" />
        </>
      );
    case 'sort':
      return (
        <>
          <path d="M7.5 4.6v14.8" />
          <path d="m4.2 8 3.3-3.4L10.8 8" />
          <path d="M16.5 19.4V4.6" />
          <path d="m13.2 16 3.3 3.4L19.8 16" />
        </>
      );
    case 'fire':
      return (
        <path d="M12 21c3.6 0 6-2.5 6-5.7 0-4.3-4.4-5.9-4.4-9.3-2 1-3 2.7-3 4.4 0 1.4-1 2-1.8 1.2-.6-.6-.8-1.5-.8-2.4-1.3 1.5-2 3.5-2 5.8C6 18.4 8.4 21 12 21Z" />
      );
    case 'target':
      return (
        <>
          <circle cx="12" cy="12" r="8.2" />
          <circle cx="12" cy="12" r="3.6" />
          <path d="M12 3.2v2.6M12 18.2v2.6M3.2 12h2.6M18.2 12h2.6" />
        </>
      );
    case 'globe':
      return (
        <>
          <circle cx="12" cy="12" r="8.2" />
          <path d="M3.8 12h16.4" />
          <path d="M12 3.8c2.2 2.2 3.4 5.1 3.4 8.2s-1.2 6-3.4 8.2c-2.2-2.2-3.4-5.1-3.4-8.2s1.2-6 3.4-8.2Z" />
        </>
      );
    case 'play':
      return <path d="M8.4 5.4 18.6 12 8.4 18.6V5.4Z" />;
    case 'link':
      return (
        <>
          <path d="M10.2 13.8a3.6 3.6 0 0 0 5.1 0l2.8-2.8a3.6 3.6 0 0 0-5.1-5.1l-1.4 1.4" />
          <path d="M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-2.8 2.8a3.6 3.6 0 0 0 5.1 5.1l1.4-1.4" />
        </>
      );
    case 'expand':
      return (
        <>
          <path d="M9.5 4.5h-5v5" />
          <path d="M14.5 4.5h5v5" />
          <path d="M9.5 19.5h-5v-5" />
          <path d="M14.5 19.5h5v-5" />
        </>
      );
    case 'collapse':
      return (
        <>
          <path d="M4.5 9.5h5v-5" />
          <path d="M19.5 9.5h-5v-5" />
          <path d="M4.5 14.5h5v5" />
          <path d="M19.5 14.5h-5v5" />
        </>
      );
    case 'activity':
      return <path d="M3 13.2h3.8l2.4-6.4 4 12.4 2.3-6H21" />;
    case 'arrowRight':
      return (
        <>
          <path d="M4.5 12h14" />
          <path d="m13.5 6.5 5.5 5.5-5.5 5.5" />
        </>
      );
    case 'arrowUpRight':
      return (
        <>
          <path d="M7 17 17 7" />
          <path d="M8.5 7H17v8.5" />
        </>
      );
    case 'layers':
      return (
        <>
          <path d="m12 3.5 8.2 4.3L12 12.1 3.8 7.8 12 3.5Z" />
          <path d="m4.4 12 7.6 4 7.6-4" />
          <path d="m4.4 16.2 7.6 4 7.6-4" />
        </>
      );
    case 'spark':
      return (
        <>
          <path d="M12 3.2 13.9 9l5.8 1.9-5.8 1.9L12 18.6l-1.9-5.8L4.3 10.9 10.1 9 12 3.2Z" />
        </>
      );
    case 'grid':
      return (
        <>
          <rect x="4" y="4" width="7" height="7" rx="1.6" />
          <rect x="13" y="4" width="7" height="7" rx="1.6" />
          <rect x="4" y="13" width="7" height="7" rx="1.6" />
          <rect x="13" y="13" width="7" height="7" rx="1.6" />
        </>
      );
    case 'star':
      return (
        <path d="m12 3.6 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 10l6-.9L12 3.6Z" />
      );
    default:
      return null;
  }
}
