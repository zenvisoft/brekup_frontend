/**
 * Decorative "queue" loop for the waiting page, luxury theme.
 * A row of small diamond outlines sits on a hairline. A soft band of champagne light sweeps slowly
 * from left to right; each diamond catches the light as it passes (fills champagne, then fades back).
 * When the light reaches the gate diamond at the end, a thin diamond ripple widens out and fades.
 * Pure CSS, slow and linear (no bounce). Purely visual: it doesn't reflect real queue data.
 * Static when the user prefers reduced motion.
 */
import React from 'react';

const DIAMONDS = 6;
/** Where the queue ends; the gate sits at the far right. */
const LAST_PCT = 78;
const pos = (i: number) => (i * LAST_PCT) / (DIAMONDS - 1);

/** One full cycle. The light travels during the first SWEEP share of it, then the line rests. */
const CYCLE_S = 5.6;
const SWEEP = 0.72;
/**
 * Delay so a diamond at `pct`% glints as the light passes it. The band is a third of the track wide and
 * moves linearly from -100% to 300% of its own width, so its centre runs from -1/6 to 7/6 of the track.
 */
const delayAt = (pct: number) => `${(((pct / 100 + 1 / 6) / (4 / 3)) * SWEEP * CYCLE_S).toFixed(2)}s`;

const Diamond: React.FC<{ size: number; className?: string; style?: React.CSSProperties }> = ({ size, className = '', style }) => (
  <span
    className={`absolute top-1/2 block rotate-45 ${className}`}
    style={{ width: size, height: size, marginTop: -size / 2, marginLeft: -size / 2, ...style }}
  />
);

export const QueueAnimation: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`lux-queue relative h-16 w-full ${className}`} aria-hidden="true">
    <style>{`
      @keyframes luxSweep {
        0% { transform: translateX(-100%); opacity: 0 }
        6% { opacity: 1 }
        ${SWEEP * 100 - 4}% { opacity: 1 }
        ${SWEEP * 100}% { transform: translateX(300%); opacity: 0 }
        100% { transform: translateX(300%); opacity: 0 }
      }
      @keyframes luxGlint {
        0%, 100% { background-color: var(--lux-onyx); border-color: var(--lux-taupe); transform: rotate(45deg) scale(1) }
        5% { background-color: var(--lux-champagne); border-color: var(--lux-champagne); transform: rotate(45deg) scale(1.25) }
        22% { background-color: var(--lux-onyx); border-color: var(--lux-taupe); transform: rotate(45deg) scale(1) }
      }
      @keyframes luxRipple {
        0% { transform: rotate(45deg) scale(1); opacity: 0 }
        4% { opacity: 0.9 }
        30% { transform: rotate(45deg) scale(2.4); opacity: 0 }
        100% { transform: rotate(45deg) scale(2.4); opacity: 0 }
      }
      @keyframes luxGateCore {
        0%, 100% { opacity: 0.55; transform: rotate(45deg) scale(0.85) }
        6% { opacity: 1; transform: rotate(45deg) scale(1.1) }
        30% { opacity: 0.55; transform: rotate(45deg) scale(0.85) }
      }
      @media (prefers-reduced-motion: reduce) { .lux-queue * { animation: none !important } }
    `}</style>

    {/* Hairline track, with the travelling band of light clipped to it */}
    <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 overflow-hidden bg-lux-line">
      <div
        className="absolute inset-y-0 left-0 w-1/3"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--lux-champagne-soft), transparent)',
          animation: `luxSweep ${CYCLE_S}s linear infinite`,
        }}
      />
    </div>

    {/* Queue */}
    {Array.from({ length: DIAMONDS }).map((_, i) => (
      <Diamond
        key={i}
        size={9}
        className="border border-lux-taupe bg-lux-onyx"
        style={{ left: `${pos(i) + 2}%`, animation: `luxGlint ${CYCLE_S}s ease-out ${delayAt(pos(i) + 2)} infinite` }}
      />
    ))}

    {/* Gate: outline diamond with a breathing core and a ripple when the light arrives */}
    <Diamond
      size={22}
      className="border border-lux-champagne"
      style={{ left: 'calc(100% - 16px)', animation: `luxRipple ${CYCLE_S}s ease-out ${delayAt(97)} infinite` }}
    />
    <Diamond size={22} className="border border-lux-champagne bg-lux-onyx" style={{ left: 'calc(100% - 16px)' }} />
    <Diamond
      size={8}
      className="bg-lux-champagne"
      style={{ left: 'calc(100% - 16px)', animation: `luxGateCore ${CYCLE_S}s ease-out ${delayAt(97)} infinite` }}
    />
  </div>
);
