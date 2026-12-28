/**
 * Vibe knob: a stepped rotary dial (hardware-style) with synthesised detent clicks.
 *
 * Interaction
 *  - Drag around the knob (mouse / touch / pen) to turn it.
 *  - Mouse wheel or trackpad scroll over it.
 *  - Keyboard: ←/→ or ↑/↓ one step, PageUp/PageDown five steps, Home/End to the ends.
 * The knob follows your finger exactly and glides, like something with weight. It still clicks (and buzzes on
 * phones) at each of STEPS detents across a 270° sweep, and settles on the nearest one when you let go.
 * The moving parts are drawn outside React, once per screen refresh, so turning it stays smooth on slow phones.
 *
 * Presentational: value in, onChange out. The page decides what to do with the value.
 */
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react';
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

const REDUCED = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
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
  const turnRef = useRef<HTMLDivElement>(null); // the rotating layer
  const markRef = useRef<HTMLSpanElement>(null); // the line on it
  const maskRef = useRef<SVGPathElement>(null); // uncovers the lit part of the ring
  const tipRef = useRef<SVGGElement>(null);
  const tipDotRef = useRef<SVGCircleElement>(null);

  // Everything in detents (0 to STEPS), with fractions while it moves.
  const target = useRef(toStep(value)); // where it should be: your finger, or the detent it settles on
  const shown = useRef(REDUCED() ? toStep(value) : 0); // where it is drawn; starts at zero and sweeps up
  const speed = useRef(0);
  const stepRef = useRef(toStep(value)); // the detent last clicked, which is the value
  const drag = useRef<{ lastAngle: number; free: number; lastT: number } | null>(null);
  const atEnd = useRef(false);
  const frame = useRef(0);
  const callbacks = useRef({ onChange, onCommit });
  callbacks.current = { onChange, onCommit };

  const paint = useCallback(() => {
    const at = shown.current;
    const f = Math.min(1, Math.max(0, at / STEPS));
    const deg = START + at * DEG_PER_STEP;
    const colour = colorAt(f);
    if (turnRef.current) turnRef.current.style.transform = `rotate(${deg}deg)`;
    if (markRef.current) {
      markRef.current.style.background = colour;
      markRef.current.style.boxShadow = lux ? `0 0 8px ${colour}` : `0 0 10px ${colour}, 0 0 2px #fff`;
    }
    maskRef.current?.setAttribute('stroke-dasharray', `${f} 2`);
    tipRef.current?.setAttribute('transform', `rotate(${deg} 50 50)`);
    if (tipDotRef.current) tipDotRef.current.style.fill = colour;
  }, [colorAt, lux]);

  /** Runs until the knob has caught up with its target. */
  const glide = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      // A spring: tight under your finger, softer with a small overshoot when it settles by itself.
      const [pull, drain] = drag.current ? [900, 58] : [210, 21];
      for (let left = dt; left > 0; left -= 0.008) {
        const t = Math.min(left, 0.008);
        speed.current += ((target.current - shown.current) * pull - speed.current * drain) * t;
        shown.current += speed.current * t;
      }
      const still = Math.abs(target.current - shown.current) < 0.004 && Math.abs(speed.current) < 0.02;
      if (still || REDUCED()) {
        shown.current = target.current;
        speed.current = 0;
      }
      paint();
      frame.current = still && !drag.current ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint]);

  useLayoutEffect(paint, [paint]);
  useEffect(() => {
    glide();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [glide]);

  // The value changed from outside (not by turning it).
  useEffect(() => {
    if (drag.current || toStep(value) === stepRef.current) return;
    stepRef.current = target.current = toStep(value);
    glide();
  }, [value, glide]);

  /** Turn to `to` (fractions allowed), clicking once per detent crossed. */
  const turnTo = useCallback(
    (to: number, intensity = 1) => {
      const next = Math.min(STEPS, Math.max(0, to));
      const stopped = next !== to;
      if (stopped && !atEnd.current) {
        playEndStop();
        hapticTick(12);
      }
      atEnd.current = stopped;
      target.current = next;
      const detent = Math.round(next);
      const crossed = Math.abs(detent - stepRef.current);
      if (crossed) {
        for (let i = 0; i < Math.min(crossed, 6); i++) playDetent(intensity);
        hapticTick();
        stepRef.current = detent;
        callbacks.current.onChange(toValue(detent));
      }
      glide();
    },
    [glide],
  );
  /** Rest on the nearest detent. */
  const settle = useCallback(() => {
    target.current = stepRef.current;
    atEnd.current = false;
    glide();
    callbacks.current.onCommit?.(toValue(stepRef.current));
  }, [glide]);

  const angleAt = (e: { clientX: number; clientY: number }) => {
    const r = knobRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    unlockDialSound();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { lastAngle: angleAt(e), free: target.current, lastT: performance.now() };
    glide();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = angleAt(e);
    let delta = a - d.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.lastAngle = a;
    const now = performance.now();
    const turned = delta / DEG_PER_STEP;
    // A little past the ends is remembered, so turning back feels connected to your finger.
    d.free = Math.min(STEPS + 1.5, Math.max(-1.5, d.free + turned));
    const perMs = Math.abs(turned) / Math.max(1, now - d.lastT);
    d.lastT = now;
    turnTo(d.free, 1 - Math.min(0.6, perMs * 8));
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    settle();
  };

  // Wheel needs a non-passive listener so the page doesn't scroll while turning the knob.
  useEffect(() => {
    const el = knobRef.current;
    if (!el) return;
    let rest = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      unlockDialSound();
      turnTo(target.current + (-e.deltaY + e.deltaX) / 60);
      window.clearTimeout(rest);
      rest = window.setTimeout(settle, 160);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(rest);
      el.removeEventListener('wheel', onWheel);
    };
  }, [turnTo, settle]);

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
    turnTo(stepRef.current + map[e.key]);
    settle();
  };

  const zone = zoneFor(value);
  const glowId = `vibe-glow-${useId().replace(/:/g, '')}`;
  const maskId = `${glowId}-lit`;
  const ring = useMemo(
    () =>
      Array.from({ length: SEGS }, (_, i) => (
        <path
          key={i}
          d={arcPath(START + (i / SEGS) * SWEEP, START + ((i + 1) / SEGS) * SWEEP + 0.4)}
          fill="none"
          strokeWidth={ARC_WIDTH}
          style={{ stroke: colorAt((i + 0.5) / SEGS) }}
        />
      )),
    [colorAt],
  );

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
          <mask id={maskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
            <path ref={maskRef} d={arcPath(START, START + SWEEP)} pathLength={1} fill="none" stroke="#fff" strokeWidth={ARC_WIDTH + 0.4} strokeLinecap="round" />
          </mask>
        </defs>
        {/* Unlit track */}
        <path d={arcPath(START, START + SWEEP)} fill="none" strokeWidth={ARC_WIDTH} strokeLinecap="round" style={{ stroke: lux ? 'var(--lux-line-soft)' : 'var(--brk-neutral-800)' }} />
        {/* Lit part: the whole coloured ring, uncovered as far as the knob is turned */}
        <g filter={`url(#${glowId})`}>
          <g mask={`url(#${maskId})`}>{ring}</g>
          {/* Glowing tip at the current position */}
          <g ref={tipRef}>
            <circle ref={tipDotRef} cx={50} cy={50 - ARC_R} r={2.1} />
            <circle cx={50} cy={50 - ARC_R} r={0.9} style={{ fill: lux ? 'var(--lux-ivory)' : '#fff' }} />
          </g>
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
        <div ref={turnRef} className="absolute inset-0 will-change-transform">
          <span ref={markRef} className="absolute left-1/2 top-[9%] h-[15%] w-[3px] -translate-x-1/2 rounded-full" />
        </div>
      </div>
    </div>
  );
};
