/**
 * Full-screen, low-opacity photo backdrop for Home that follows the Vibe knob:
 * one photo per vibe zone, switching with a glitch / RGB-split transition (see VibeBackdrop below).
 */
import React, { useEffect, useState } from 'react';

/** Order = knob zones: low battery, casual chill, chaotic energy. */
const SCENES = [
  {
    src: '/home/Midnight Stroll Through Parisian Streets.png',
    alt: 'Two people walking down a lamp-lit street at night',
    position: 'center 60%',
  },
  {
    src: '/home/Cozy Whiskey Evening on the Couch.png',
    alt: 'Two friends laughing on a couch with drinks by candlelight',
    position: 'center 40%',
  },
  {
    src: '/home/Good Times on the Dance Floor (1).png',
    alt: 'People dancing under purple lights at a party',
    position: 'center 35%',
  },
] as const;

/** Which scene a knob value (0–100) belongs to: same borders as the knob zones (33 / 66). */
export const sceneFor = (v: number) => (v <= 33 ? 0 : v <= 66 ? 1 : 2);

const GLITCH_MS = 560;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Horizontal slices of the incoming photo that jump sideways during the glitch: [top %, height %, delay ms]. */
const SLICES: [number, number, number][] = [
  [14, 7, 0],
  [41, 4, 60],
  [58, 10, 25],
  [79, 5, 110],
];

const Photo: React.FC<{ scene: number; className?: string; style?: React.CSSProperties }> = ({ scene, className = '', style }) => (
  <img
    src={SCENES[scene].src}
    alt=""
    decoding="async"
    className={`absolute inset-0 h-full w-full object-cover ${className}`}
    style={{ objectPosition: SCENES[scene].position, ...style }}
  />
);

/**
 * Scenes switch at the zone borders with a short glitch: the old photo flickers out while the new one
 * arrives as separate red and cyan copies that snap together (RGB split), plus a few horizontal slices
 * jumping sideways. Once settled it is just the plain photo again.
 */
export const VibeBackdrop: React.FC<{ value: number; opacity?: number; variant?: 'classic' | 'lux' }> = ({
  value,
  opacity = 0.4,
  variant = 'classic',
}) => {
  const scene = sceneFor(value);
  if (variant === 'lux') return <LuxVibeBackdrop scene={scene} />;
  return <GlitchVibeBackdrop scene={scene} opacity={opacity} />;
};

/**
 * Luxury theme: the photos are colour-graded like the onboarding hero (desaturated, darker, oxblood wash)
 * and change with a slow crossfade. The current photo also drifts in from a slight zoom.
 */
const LuxVibeBackdrop: React.FC<{ scene: number }> = ({ scene }) => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden bg-lux-onyx">
    {SCENES.map((s, i) => (
      <Photo
        key={s.src}
        scene={i}
        className="motion-reduce:!transition-none"
        style={{
          opacity: i === scene ? 0.62 : 0,
          transform: i === scene ? 'scale(1)' : 'scale(1.06)',
          filter: 'saturate(0.5) contrast(1.08) brightness(0.8)',
          transition: 'opacity 1400ms ease-in-out, transform 9000ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    ))}
    <div className="absolute inset-0 bg-lux-oxblood opacity-60 mix-blend-multiply" />
    {/* Fade at the top for the nav, and a soft onyx scrim from the bottom */}
    <div
      className="absolute inset-x-0 top-0 h-48"
      style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 75%, transparent), transparent)' }}
    />
    <div
      className="absolute inset-x-0 bottom-0 h-[70%]"
      style={{
        background:
          'linear-gradient(to top, color-mix(in srgb, var(--lux-onyx) 70%, transparent) 0%, color-mix(in srgb, var(--lux-onyx) 35%, transparent) 50%, transparent 100%)',
      }}
    />
  </div>
);

const GlitchVibeBackdrop: React.FC<{ scene: number; opacity: number }> = ({ scene, opacity }) => {
  const [shown, setShown] = useState(scene);
  const [prev, setPrev] = useState<number | null>(null);
  const [glitch, setGlitch] = useState(0); // bumps on every change, restarts the animation

  useEffect(() => {
    if (scene === shown) return;
    setPrev(shown);
    setShown(scene);
    if (prefersReducedMotion()) {
      setPrev(null);
      return;
    }
    setGlitch((g) => g + 1);
    const t = window.setTimeout(() => setPrev(null), GLITCH_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  const glitching = prev !== null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <style>{`
        @keyframes brkGlitchR { 0% { transform: translate(-28px, 2px) } 20% { transform: translate(18px, -3px) } 40% { transform: translate(-10px, 1px) } 60% { transform: translate(6px, 0) } 80% { transform: translate(-2px, 0) } 100% { transform: none } }
        @keyframes brkGlitchB { 0% { transform: translate(28px, -2px) } 20% { transform: translate(-18px, 3px) } 40% { transform: translate(10px, -1px) } 60% { transform: translate(-6px, 0) } 80% { transform: translate(2px, 0) } 100% { transform: none } }
        @keyframes brkGlitchOut { 0% { opacity: 1 } 15% { opacity: .25 } 30% { opacity: .9 } 45% { opacity: .1 } 60% { opacity: .55 } 100% { opacity: 0 } }
        @keyframes brkGlitchSlice { 0% { transform: translateX(0); opacity: 1 } 20% { transform: translateX(-6%) } 40% { transform: translateX(4%) } 60% { transform: translateX(-2%) } 80% { transform: translateX(1%); opacity: 1 } 100% { transform: none; opacity: 0 } }
        @keyframes brkGlitchFlash { 0%, 100% { opacity: 0 } 10% { opacity: .5 } 25% { opacity: 0 } 40% { opacity: .25 } 55% { opacity: 0 } }
      `}</style>

      {/* Channel filters for the RGB split: one copy keeps only red, the other only green + blue.
          Screen-blended back together they add up to the original photo. */}
      <svg width="0" height="0" className="absolute">
        <filter id="brk-ch-r" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
        </filter>
        <filter id="brk-ch-gb" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
        </filter>
      </svg>

      <div className="absolute inset-0" style={{ opacity }}>
        {glitching ? (
          <div key={glitch} className="absolute inset-0 bg-black" style={{ isolation: 'isolate' }}>
            {/* Incoming photo, split into channels that converge */}
            <Photo
              scene={shown}
              style={{ filter: 'url(#brk-ch-r)', mixBlendMode: 'screen', animation: `brkGlitchR ${GLITCH_MS}ms steps(10, end) both` }}
            />
            <Photo
              scene={shown}
              style={{ filter: 'url(#brk-ch-gb)', mixBlendMode: 'screen', animation: `brkGlitchB ${GLITCH_MS}ms steps(10, end) both` }}
            />
            {/* Jumping slices */}
            {SLICES.map(([top, h, delay]) => (
              <Photo
                key={top}
                scene={shown}
                style={{
                  clipPath: `inset(${top}% 0 ${100 - top - h}% 0)`,
                  animation: `brkGlitchSlice ${GLITCH_MS - delay}ms steps(6, end) ${delay}ms both`,
                }}
              />
            ))}
            {/* Outgoing photo flickers away on top */}
            <Photo scene={prev!} style={{ animation: `brkGlitchOut ${GLITCH_MS}ms steps(8, end) both` }} />
            {/* Quick light flash, tinted like the knob */}
            <div
              className="absolute inset-0 mix-blend-screen"
              style={{
                background: 'linear-gradient(90deg, var(--brk-cobalt-500), var(--brk-cherry-500))',
                animation: `brkGlitchFlash ${GLITCH_MS}ms linear both`,
              }}
            />
          </div>
        ) : (
          <Photo scene={shown} />
        )}

        {/* Preload the other photos so the first glitch to each one has something to show */}
        {SCENES.map((s, i) => (i === shown ? null : <link key={s.src} rel="preload" as="image" href={s.src} />))}
      </div>
      {/* Same treatment as the onboarding hero (HeroPanel): light fade at the top for the nav… */}
      <div
        className="absolute inset-x-0 top-0 h-40"
        style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--brk-bg-ink) 55%, transparent), transparent)' }}
      />
      {/* …and a dark scrim from the bottom. Softer than the onboarding one: enough photo has to
          survive behind the knob panel for its frosted glass to pick up colour. */}
      <div
        className="absolute inset-x-0 bottom-0 h-[70%]"
        style={{
          background:
            'linear-gradient(to top, color-mix(in srgb, var(--brk-bg-ink) 55%, transparent) 0%, color-mix(in srgb, var(--brk-bg-ink) 35%, transparent) 50%, transparent 100%)',
        }}
      />
    </div>
  );
};
