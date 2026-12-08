/**
 * Left half of the desktop split-screen: muted looping hero video (or palette shape art) + intro text.
 * Hidden below the `lg` breakpoint, where the flow stays single-column.
 */
import React from 'react';
import { Check } from 'lucide-react';
import type { OnboardingStep } from '../types';
import { APPLICATION_STEP_LABELS, ArtColor, ArtShape, HERO_CONTENT, PHASE_FOR_STEP, VIDEO_FOR_STEP } from '../heroContent';

const BASE: Record<string, string> = {
  cherry: 'bg-brk-cherry-500',
  cobalt: 'bg-brk-cobalt-500',
  ink: 'bg-brk-bg-vinyl',
  lime: 'bg-brk-lime-300',
  amber: 'bg-brk-amber-400',
};

const SHAPE_COLOR: Record<ArtColor, string> = {
  cherry: 'bg-brk-cherry-500',
  cobalt: 'bg-brk-cobalt-500',
  lime: 'bg-brk-lime-300',
  amber: 'bg-brk-amber-400',
  cream: 'bg-brk-neutral-50',
};

const ACCENT: Record<string, string> = {
  cherry: 'text-brk-cherry-400',
  lime: 'text-brk-lime-300',
  amber: 'text-brk-amber-400',
  cobalt: 'text-brk-cobalt-300',
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** With reduced motion on, the hero shows the clip's still poster instead of playing it. */
function usePrefersReducedMotion() {
  const [reduce, setReduce] = React.useState(() => window.matchMedia?.(REDUCED_MOTION).matches ?? false);
  React.useEffect(() => {
    const mq = window.matchMedia?.(REDUCED_MOTION);
    if (!mq) return;
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduce;
}

/** Slightly below real time, so the footage feels unhurried and doesn't compete with the form. */
const HERO_PLAYBACK_RATE = 0.8;
const slowDown = (e: React.SyntheticEvent<HTMLVideoElement>) => {
  e.currentTarget.defaultPlaybackRate = HERO_PLAYBACK_RATE;
  e.currentTarget.playbackRate = HERO_PLAYBACK_RATE;
};

const Shape: React.FC<{ s: ArtShape }> = ({ s }) => (
  <div
    className={`absolute ${SHAPE_COLOR[s.color]} ${
      s.kind === 'circle' ? 'rounded-full' : s.kind === 'squircle' ? 'rounded-[22%]' : 'rounded-full'
    } transition-all duration-700 ease-out`}
    style={{
      width: `${s.size}%`,
      aspectRatio: s.kind === 'pill' ? '2.4 / 1' : '1 / 1',
      left: `${s.x}%`,
      top: `${s.y}%`,
      transform: `rotate(${s.rotate ?? 0}deg)`,
    }}
  />
);

export const HeroPanel: React.FC<{ step: OnboardingStep }> = ({ step }) => {
  const phase = PHASE_FOR_STEP[step];
  const c = HERO_CONTENT[phase];
  const video = VIDEO_FOR_STEP[step];
  const appIdx = APPLICATION_STEP_LABELS.findIndex((s) => s.step === step);
  const reduceMotion = usePrefersReducedMotion();

  return (
    <aside className="relative hidden h-dvh overflow-hidden lg:sticky lg:top-0 lg:flex lg:flex-col" aria-label="About Brekup">
      {/* Hero video / art */}
      <div className={`absolute inset-0 transition-colors duration-700 ${BASE[c.base]}`}>
        {video ? (
          // Background clip: always muted (no sound wanted), inline so iOS doesn't go fullscreen.
          // With reduced motion it doesn't play; the #t fragment parks it on an early frame instead.
          <video
            key={`${video.src}-${reduceMotion}`}
            src={reduceMotion ? `${video.src}#t=0.5` : video.src}
            autoPlay={!reduceMotion}
            muted
            loop
            playsInline
            preload={reduceMotion ? 'metadata' : 'auto'}
            disablePictureInPicture
            onLoadedMetadata={slowDown}
            aria-label={video.alt}
            className="h-full w-full object-cover animate-[brkFadeIn_400ms_ease-out]"
            style={{ objectPosition: video.position }}
          />
        ) : (
          <div className="absolute inset-x-0 top-0 h-[62%]">
            {c.art.map((s, i) => (
              <Shape key={`${phase}-${i}`} s={s} />
            ))}
          </div>
        )}
        {/* Light top fade so the white logo stays readable on bright footage */}
        <div
          className="absolute inset-x-0 top-0 h-40"
          style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--brk-bg-ink) 55%, transparent), transparent)' }}
        />
        {/* Scrim so the intro text stays readable over any video */}
        <div
          className="absolute inset-x-0 bottom-0 h-[70%]"
          style={{
            background:
              'linear-gradient(to top, var(--brk-bg-ink) 45%, color-mix(in srgb, var(--brk-bg-ink) 70%, transparent) 72%, transparent 100%)',
          }}
        />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between p-10 xl:p-14">
        {/* White wordmark; the soft shadow keeps it legible on bright photos. */}
        <img
          src="/onboarding/Logo.png"
          alt="Brekup"
          width={1221}
          height={306}
          className="h-9 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] xl:h-10"
        />
      </div>

      {/* Intro text */}
      <div className="relative z-10 mt-auto flex flex-col gap-5 p-10 xl:p-14">
        <h2 className="max-w-xl font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-brk-text-cream xl:text-6xl">
          {c.headline[0]}
          <span className={`font-editorial-serif font-normal italic ${ACCENT[c.accent]}`}>{c.headline[1]}</span>
          {c.headline[2]}
        </h2>
        <p className="max-w-md text-base leading-relaxed text-brk-text-smoke">{c.body}</p>

        {phase === 'apply' && (
          <ol className="mt-4 flex flex-wrap gap-x-4 gap-y-2 xl:gap-x-5" aria-label="Application steps">
            {APPLICATION_STEP_LABELS.map((s, i) => {
              const done = i < appIdx;
              const current = i === appIdx;
              return (
                <li
                  key={s.step}
                  aria-current={current ? 'step' : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap text-sm ${
                    current ? 'text-brk-text-cream' : done ? 'text-brk-text-smoke' : 'text-brk-text-ash'
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full font-mono text-[10px] font-bold ${
                      done
                        ? 'bg-brk-lime-300 text-brk-lime-950'
                        : current
                        ? 'bg-brk-cherry-500 text-brk-cherry-950'
                        : 'border border-brk-line-chrome'
                    }`}
                  >
                    {done ? <Check size={11} strokeWidth={3} /> : i + 1}
                  </span>
                  {s.label}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </aside>
  );
};
