import type { CSSProperties } from 'react';
import { motion } from 'motion/react';
import type { DisciplineWorld } from '../../utils/disciplineWorlds';

/**
 * Full-bleed world stage: photo plate, world grade, signature HUD overlay and
 * drifting atmosphere. Every game world renders a different signature layer so
 * the arena never looks like the same generic backdrop recoloured.
 */
export function WorldBackdrop({
  world,
  plateUrl,
  intensity = 1,
}: {
  world: DisciplineWorld;
  plateUrl?: string;
  intensity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          '--accent': world.accent,
          '--accent-2': world.accent2,
          background: world.pageTint,
        } as CSSProperties
      }
    >
      {plateUrl ? (
        <img
          key={plateUrl}
          src={plateUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.6] transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      ) : null}

      {/* world grade */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${world.pageTint}f2 0%, ${world.panelTo}e6 46%, ${world.pageTint}fa 100%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(90% 62% at 50% -6%, ${world.accent}3a, transparent 72%)`,
        }}
      />

      <WorldSignature world={world} intensity={intensity} />

      {/* drifting motes */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="dust"
          style={{
            left: `${(i * 43.7 + 9) % 100}%`,
            top: `${28 + ((i * 31) % 62)}%`,
            width: 1 + (i % 3),
            height: 1 + (i % 3),
            background: i % 4 === 0 ? world.accent2 : world.accent,
            boxShadow: `0 0 6px 1px ${world.accent}88`,
            animationDuration: `${12 + (i % 6) * 3}s`,
            animationDelay: `${-(i * 2.3) % 18}s`,
            opacity: (0.25 + (i % 4) * 0.12) * intensity,
          }}
        />
      ))}

      <div className="env-scan absolute inset-0 opacity-40" />
      <div className="env-vignette absolute inset-0" />
    </div>
  );
}

/** The unmistakable signature layer for each game world. */
export function WorldSignature({
  world,
  intensity = 1,
}: {
  world: DisciplineWorld;
  intensity?: number;
}) {
  const a = world.accent;
  const b = world.accent2;

  if (world.hud === 'broadcast') {
    /* Football: floodlit pitch geometry, mown stripes, broadcast frame. */
    return (
      <div className="absolute inset-0" style={{ opacity: 0.55 * intensity }}>
        <div
          className="absolute inset-x-0 bottom-0 h-[62%]"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${a}12 0 46px, transparent 46px 92px)`,
            maskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 100%)',
          }}
        />
        <svg
          viewBox="0 0 400 260"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[58%] w-full"
        >
          <defs>
            <linearGradient id="pitchFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={a} stopOpacity="0" />
              <stop offset="100%" stopColor={a} stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path d="M0 260 L62 0 H338 L400 260" fill="none" stroke="url(#pitchFade)" strokeWidth="0.7" />
          <path d="M20 200 L90 0 H310 L380 200" fill="none" stroke={a} strokeOpacity="0.16" strokeWidth="0.6" />
          <ellipse cx="200" cy="243" rx="52" ry="17" fill="none" stroke={a} strokeOpacity="0.4" strokeWidth="0.8" />
          <path d="M136 260 V196 H264 V260" fill="none" stroke={a} strokeOpacity="0.35" strokeWidth="0.8" />
          <path d="M0 214 H400" stroke={a} strokeOpacity="0.22" strokeWidth="0.7" />
          <ellipse cx="70" cy="18" rx="70" ry="34" fill={b} opacity="0.1" />
          <ellipse cx="330" cy="18" rx="70" ry="34" fill={b} opacity="0.1" />
        </svg>
        <div
          className="absolute inset-x-0 top-0 h-24"
          style={{ background: `linear-gradient(180deg, ${b}1f, transparent)` }}
        />
      </div>
    );
  }

  if (world.hud === 'tactical') {
    /* CS2: radar sweep, tick rulers, hazard band, hard corner brackets. */
    return (
      <div className="absolute inset-0" style={{ opacity: 0.7 * intensity }}>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(${a}0d 1px, transparent 1px), linear-gradient(90deg, ${a}0d 1px, transparent 1px)`,
            backgroundSize: '38px 38px',
            maskImage: 'radial-gradient(75% 60% at 82% 22%, #000, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(75% 60% at 82% 22%, #000, transparent 78%)',
          }}
        />
        <svg viewBox="0 0 200 200" className="absolute -right-8 top-6 h-[210px] w-[210px]">
          <circle cx="100" cy="100" r="92" fill="none" stroke={a} strokeOpacity="0.3" strokeWidth="0.7" />
          <circle cx="100" cy="100" r="66" fill="none" stroke={a} strokeOpacity="0.22" strokeWidth="0.6" />
          <circle cx="100" cy="100" r="40" fill="none" stroke={a} strokeOpacity="0.18" strokeWidth="0.6" />
          <path d="M100 8 V192 M8 100 H192" stroke={a} strokeOpacity="0.14" strokeWidth="0.6" />
          <g style={{ transformOrigin: '100px 100px' }} className="anim-radar">
            <path d="M100 100 L100 8 A92 92 0 0 1 166 42 Z" fill={a} opacity="0.12" />
            <path d="M100 100 L100 8" stroke={a} strokeOpacity="0.6" strokeWidth="1" />
          </g>
          <circle cx="142" cy="72" r="2.6" fill={b} opacity="0.9" />
          <circle cx="68" cy="128" r="2.2" fill={a} opacity="0.8" />
        </svg>
        <div
          className="absolute inset-x-0 top-0 h-3"
          style={{
            background: `repeating-linear-gradient(120deg, ${a}30 0 10px, transparent 10px 20px)`,
          }}
        />
        <div className="absolute left-0 top-0 flex h-full w-3 flex-col justify-between py-8">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="ml-1 block h-[1px] w-2" style={{ background: `${a}66` }} />
          ))}
        </div>
      </div>
    );
  }

  if (world.hud === 'ops') {
    /* COD: deployment grid, hazard bars, reticle lock, telemetry columns. */
    return (
      <div className="absolute inset-0" style={{ opacity: 0.64 * intensity }}>
        <div
          className="absolute inset-0"
          style={{
            background:
              `linear-gradient(180deg, ${a}10, transparent 42%),` +
              `linear-gradient(300deg, ${b}14, transparent 55%)`,
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-2"
          style={{
            background: `repeating-linear-gradient(120deg, ${b}55 0 9px, transparent 9px 18px)`,
            opacity: 0.5,
          }}
        />
        <svg viewBox="0 0 300 300" className="absolute left-1/2 top-[16%] h-[300px] w-[300px] -translate-x-1/2">
          <circle cx="150" cy="150" r="86" fill="none" stroke={a} strokeOpacity="0.16" strokeWidth="0.7" strokeDasharray="4 10" />
          <path d="M150 44 V78 M150 222 V256 M44 150 H78 M222 150 H256" stroke={a} strokeOpacity="0.5" strokeWidth="1.1" />
          <circle cx="150" cy="150" r="2.4" fill={b} />
        </svg>
        <div className="absolute bottom-0 left-0 flex h-full flex-col justify-end gap-1.5 p-4">
          {[64, 42, 78, 30, 54].map((w, i) => (
            <span
              key={i}
              className="block h-[3px] rounded-full"
              style={{ width: w, background: i === 2 ? b : `${a}55` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (world.hud === 'arcane') {
    /* MOBA: sanctum sigil rings, rune ticks, triangular arena frame. */
    return (
      <div className="absolute inset-0" style={{ opacity: 0.7 * intensity }}>
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(58% 44% at 50% 8%, ${a}30, transparent 70%), radial-gradient(48% 40% at 50% 92%, ${b}26, transparent 72%)`,
          }}
        />
        <svg viewBox="0 0 320 320" className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2">
          <circle cx="160" cy="160" r="146" fill="none" stroke={a} strokeOpacity="0.2" strokeWidth="0.8" />
          <g className="anim-orb-cw" style={{ transformOrigin: '160px 160px' }}>
            <circle cx="160" cy="160" r="128" fill="none" stroke={a} strokeOpacity="0.42" strokeWidth="1" strokeDasharray="30 18 6 18" />
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              return (
                <rect
                  key={i}
                  x={160 + Math.cos(angle) * 128 - 2}
                  y={160 + Math.sin(angle) * 128 - 2}
                  width="4"
                  height="4"
                  fill={b}
                  opacity="0.65"
                  transform={`rotate(${(i * 45)} ${160 + Math.cos(angle) * 128} ${160 + Math.sin(angle) * 128})`}
                />
              );
            })}
          </g>
          <g className="anim-orb-ccw" style={{ transformOrigin: '160px 160px' }}>
            <circle cx="160" cy="160" r="96" fill="none" stroke={b} strokeOpacity="0.3" strokeWidth="0.9" strokeDasharray="12 10" />
            <path d="M160 64 L243 208 H77 Z" fill="none" stroke={a} strokeOpacity="0.22" strokeWidth="0.9" />
          </g>
          <circle cx="160" cy="160" r="3" fill={a} opacity="0.85" />
        </svg>
      </div>
    );
  }

  if (world.hud === 'versus') {
    /* Fighting: crossed impact slashes, radial burst, speed streaks. */
    return (
      <div className="absolute inset-0" style={{ opacity: 0.66 * intensity }}>
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(118deg, ${a}22 0%, transparent 42%, ${b}22 100%)`,
          }}
        />
        <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M-20 300 L420 0" stroke={a} strokeOpacity="0.3" strokeWidth="2" />
          <path d="M-20 0 L420 300" stroke={b} strokeOpacity="0.26" strokeWidth="2" />
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d={`M${20 + i * 44} 300 L${120 + i * 44} 0`}
              stroke={a}
              strokeOpacity={0.06 + (i % 3) * 0.03}
              strokeWidth="0.8"
            />
          ))}
        </svg>
        <div
          className="absolute inset-x-0 bottom-0 h-1.5"
          style={{ background: `repeating-linear-gradient(120deg, ${a}88 0 12px, transparent 12px 24px)` }}
        />
      </div>
    );
  }

  /* Hub: neutral broadcast grid. */
  return (
    <div className="absolute inset-0 opacity-50">
      <div className="env-grid absolute inset-0" />
      <svg viewBox="0 0 200 200" className="absolute right-4 top-8 h-40 w-40">
        <circle cx="100" cy="100" r="88" fill="none" stroke={a} strokeOpacity="0.18" strokeWidth="0.8" strokeDasharray="2 8" />
        <circle cx="100" cy="100" r="52" fill="none" stroke={a} strokeOpacity="0.14" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

/** Fast, high-craft wipe played when the player changes game world. */
export function WorldSweep({ world, playKey }: { world: DisciplineWorld; playKey: string }) {
  return (
    <motion.div
      key={playKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
    >
      <motion.div
        className="absolute inset-y-0 w-[70%]"
        style={{
          background: `linear-gradient(100deg, transparent 0%, ${world.accent}00 18%, ${world.accent}55 46%, ${world.accent2}66 62%, transparent 100%)`,
          filter: 'blur(2px)',
        }}
        initial={{ x: '-120%' }}
        animate={{ x: '180%' }}
        transition={{ duration: 0.66, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ background: world.accent }}
        initial={{ opacity: 0.32 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
      />
    </motion.div>
  );
}
