/**
 * Left half of the desktop split-screen: hero image (or palette shape art) + intro text.
 * Hidden below the `lg` breakpoint, where the flow stays single-column.
 */
import React from 'react';
import { Check } from 'lucide-react';
import type { OnboardingStep } from '../types';
import { APPLICATION_STEP_LABELS, ArtColor, ArtShape, HERO_CONTENT, PHASE_FOR_STEP } from '../heroContent';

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
  const appIdx = APPLICATION_STEP_LABELS.findIndex((s) => s.step === step);

  return (
    <aside className="relative hidden h-dvh overflow-hidden lg:sticky lg:top-0 lg:flex lg:flex-col" aria-label="About Brekup">
      {/* Hero image / art */}
      <div className={`absolute inset-0 transition-colors duration-700 ${BASE[c.base]}`} aria-hidden={!c.image}>
        {c.image ? (
          <img
            key={c.image}
            src={c.image}
            alt={c.imageAlt ?? ''}
            className="h-full w-full object-cover animate-[brkFadeIn_400ms_ease-out]"
            style={{ objectPosition: c.imagePosition ?? 'center' }}
          />
        ) : (
          <div className="absolute inset-x-0 top-0 h-[62%]">
            {c.art.map((s, i) => (
              <Shape key={`${phase}-${i}`} s={s} />
            ))}
          </div>
        )}
        {/* Light top fade so the white logo stays readable on bright photos */}
        <div
          className="absolute inset-x-0 top-0 h-40"
          style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--brk-bg-ink) 55%, transparent), transparent)' }}
        />
        {/* Scrim so the intro text stays readable over any image */}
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
