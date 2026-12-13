/**
 * Vibe knob: a stepped rotary dial (hardware-style) with synthesised detent clicks.
 *
 * Interaction
 *  - Drag around the knob (mouse / touch / pen) to turn it.
 *  - Mouse wheel or trackpad scroll over it.
 *  - Keyboard: ←/→ or ↑/↓ one step, PageUp/PageDown five steps, Home/End to the ends.
 * It snaps to STEPS detents across a 270° sweep; each detent clicks (and buzzes on phones).
 *
 * Presentational: value in, onChange out. The page decides what to do with the value.
 */
import React, { useCallback, useEffect, useId, useRef } from 'react';
import { VIBE_DIAL_ZONES } from '../../constants/onboardingOptions';
import { hapticTick, playDetent, playEndStop, unlockDialSound } from './dialSound';

export interface VibeKnobProps {
  /** 0–100 */
  value: number;
  onChange: (value: number) => void;
  /** Fired when the user lets go (pointer up), handy for saving. */
  onCommit?: (value: number) => void;
  className?: string;
  /** 'lux': luxury theme (taupe → champagne → garnet light, champagne bezel). Default: the original neon look. */
  variant?: 'classic' | 'lux';
}

const STEPS = 40; // detents across the sweep
const SWEEP = 270; // degrees
const START = -SWEEP / 2; // -135° (0° = straight up)
const DEG_PER_STEP = SWEEP / STEPS;
const SEGS = 120; // arc segments (3 per detent)
const ARC_R = 46;
const ARC_WIDTH = 2.6;

const polar = (deg: number, r = ARC_R) => {
  const a = (deg * Math.PI) / 180;
  return { x: 50 + r * Math.sin(a), y: 50 - r * Math.cos(a) };
};
const arcPath = (fromDeg: number, toDeg: number) => {
  const p0 = polar(fromDeg);
  const p1 = polar(toDeg);
  return `M ${p0.x} ${p0.y} A ${ARC_R} ${ARC_R} 0 ${toDeg - fromDeg > 180 ? 1 : 0} 1 ${p1.x} ${p1.y}`;
};

const toStep = (v: number) => Math.round((Math.min(100, Math.max(0, v)) / 100) * STEPS);
const toValue = (step: number) => Math.round((step / STEPS) * 100);
/**
 * Light colour at position f (0–1) along the sweep:
 * blue (low battery) → lime (casual chill) → pink (chaotic energy).
 */
export const lightColor = (f: number) => {
  const t = Math.min(1, Math.max(0, f));
  // Mostly solid bands with short blends, so the lime→pink hand-off doesn't read as an orange zone.
  const blend = (from: number, to: number) => Math.round(Math.min(1, Math.max(0, (t - from) / (to - from))) * 100);
  return t <= 0.5
    ? `color-mix(in oklab, var(--brk-lime-300) ${blend(0.27, 0.4)}%, var(--brk-cobalt-400))`
    : `color-mix(in oklab, var(--brk-cherry-400) ${blend(0.6, 0.73)}%, var(--brk-lime-300))`;
};

/** Luxury theme: taupe (low battery) → champagne (casual chill) → garnet light (chaotic energy). */
export const luxLightColor = (f: number) => {
  const t = Math.min(1, Math.max(0, f));
  const blend = (from: number, to: number) => Math.round(Math.min(1, Math.max(0, (t - from) / (to - from))) * 100);
  return t <= 0.5
    ? `color-mix(in oklab, var(--lux-champagne) ${blend(0.2, 0.42)}%, var(--lux-taupe))`
    : `color-mix(in oklab, var(--lux-garnet-light) ${blend(0.58, 0.8)}%, var(--lux-champagne))`;
};

export const zoneFor =(v: number) => VIBE_DIAL_ZONES.find((z) => v <= z.max) ?? VIBE_DIAL_ZONES[VIBE_DIAL_ZONES.length - 1];

export const VibeKnob: React.FC<VibeKnobProps> = ({ value, onChange, onCommit, className = '', variant = 'classic' }) => {
  const lux = variant === 'lux';
  const colorAt = lux ? luxLightColor : lightColor;
  const knobRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(toStep(value));
  const drag = useRef<{ lastAngle: number; accum: number; lastT: number } | null>(null);

  useEffect(() => {
    if (!drag.current) stepRef.current = toStep(value);
  }, [value]);

  /** Move by `delta` detents, clicking once per detent crossed. */
  const nudge = useCallback(
    (delta: number, intensity = 1) => {
      if (!delta) return;
      const from = stepRef.current;
      const to = Math.min(STEPS, Math.max(0, from + delta));
      if (to === from) {
        playEndStop();
        hapticTick(12);
        return;
      }
      const crossed = Math.abs(to - from);
      for (let i = 0; i < Math.min(crossed, 6); i++) playDetent(intensity);
      hapticTick();
      if (to === 0 || to === STEPS) playEndStop();
      stepRef.current = to;
      onChange(toValue(to));
    },
    [onChange]
  );

  const angleAt = (e: { clientX: number; clientY: number }) => {
    const r = knobRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    unlockDialSound();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { lastAngle: angleAt(e), accum: 0, lastT: performance.now() };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = angleAt(e);
    let delta = a - d.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.lastAngle = a;
    d.accum += delta;
    const steps = Math.trunc(d.accum / DEG_PER_STEP);
    if (steps) {
      d.accum -= steps * DEG_PER_STEP;
      const now = performance.now();
      const speed = Math.abs(steps) / Math.max(1, now - d.lastT); // detents per ms
      d.lastT = now;
      nudge(steps, 1 - Math.min(0.6, speed * 8));
    }
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    onCommit?.(toValue(stepRef.current));
  };

  // Wheel needs a non-passive listener so the page doesn't scroll while turning the knob.
  useEffect(() => {
    const el = knobRef.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      unlockDialSound();
      acc += -e.deltaY + e.deltaX;
      const steps = Math.trunc(acc / 40);
      if (steps) {
        acc -= steps * 40;
        nudge(steps);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [nudge]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 5,
      PageDown: -5,
      Home: -STEPS,
      End: STEPS,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    unlockDialSound();
    nudge(map[e.key]);
    onCommit?.(toValue(stepRef.current));
  };

  const step = toStep(value);
  const angle = START + step * DEG_PER_STEP;
  const fraction = step / STEPS;
  const zone = zoneFor(value);
  const glowId = `vibe-glow-${useId().replace(/:/g, '')}`;
  const tipColor = colorAt(fraction);

  return (
    <div className={`relative aspect-square w-full select-none ${className}`}>
      {/* Light ring: a continuous glowing arc, coloured blue → lime → pink along its length */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Unlit track */}
        <path d={arcPath(START, START + SWEEP)} fill="none" strokeWidth={ARC_WIDTH} strokeLinecap="round" style={{ stroke: lux ? 'var(--lux-line-soft)' : 'var(--brk-neutral-800)' }} />
        {/* Lit part, drawn as short segments so the colour can follow the curve */}
        <g filter={`url(#${glowId})`}>
          {Array.from({ length: Math.round(fraction * SEGS) }, (_, i) => (
            <path
              key={i}
              d={arcPath(START + (i / SEGS) * SWEEP, START + ((i + 1) / SEGS) * SWEEP + 0.4)}
              fill="none"
              strokeWidth={ARC_WIDTH}
              strokeLinecap={i === 0 ? 'round' : 'butt'}
              style={{ stroke: colorAt((i + 0.5) / SEGS) }}
            />
          ))}
          {/* Glowing tip at the current position */}
          <circle cx={polar(angle).x} cy={polar(angle).y} r={2.1} style={{ fill: colorAt(fraction) }} />
          <circle cx={polar(angle).x} cy={polar(angle).y} r={0.9} style={{ fill: lux ? 'var(--lux-ivory)' : '#fff' }} />
        </g>
      </svg>

      {/* The knob */}
      <div
        ref={knobRef}
        role="slider"
        tabIndex={0}
        aria-label="Vibe dial"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}%, ${zone.label}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className={`absolute inset-[14%] cursor-grab touch-none rounded-full outline-none active:cursor-grabbing focus-visible:ring-offset-4 ${
          lux ? 'focus-visible:ring-1 focus-visible:ring-lux-champagne focus-visible:ring-offset-lux-onyx' : 'focus-visible:ring-2 focus-visible:ring-brk-cobalt-400 focus-visible:ring-offset-brk-bg-ink'
        }`}
        style={{
          // Outer bevel: light from the top-left, deep drop shadow below.
          background: 'linear-gradient(150deg, #3b3734 0%, #1d1a19 45%, #0d0c0b 100%)',
          boxShadow:
            '0 40px 60px -18px rgba(0,0,0,0.9), 0 14px 24px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.14), inset 0 -2px 3px rgba(0,0,0,0.6)' +
            // Lux: a thin champagne bezel around the metal.
            (lux ? ', 0 0 0 1px color-mix(in srgb, var(--lux-champagne) 55%, transparent), 0 0 0 7px var(--lux-onyx), 0 0 0 8px var(--lux-line)' : ''),
        }}
      >
        {/* Face: stays put so the lighting doesn't rotate with the knob */}
        <div
          className="absolute inset-[5%] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 22%, #2e2a28 0%, #1c1918 55%, #141211 100%)',
            boxShadow: 'inset 0 2px 2px rgba(255,255,255,0.07), inset 0 -10px 18px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,0,0,0.6)',
          }}
        />
        {/* Brushed texture (radially symmetric, so rotating it is invisible but cheap) */}
        <div
          className="absolute inset-[5%] rounded-full opacity-[0.18] mix-blend-overlay"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.35) 0deg 1deg, rgba(0,0,0,0.35) 1deg 3deg)',
          }}
        />
        {/* Lux: engraved inner ring on the face */}
        {lux && <div className="absolute inset-[22%] rounded-full border border-lux-line" />}
        {/* Rotating layer: the indicator line */}
        <div
          className="absolute inset-0"
          style={{
            transform: `rotate(${angle}deg)`,
            transition: drag.current ? 'transform 60ms linear' : 'transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <span
            className="absolute left-1/2 top-[9%] h-[15%] w-[3px] -translate-x-1/2 rounded-full"
            style={{ background: tipColor, boxShadow: lux ? `0 0 8px ${tipColor}` : `0 0 10px ${tipColor}, 0 0 2px #fff` }}
          />
        </div>
      </div>
    </div>
  );
};
