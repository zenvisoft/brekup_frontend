/**
 * Left half of the desktop split-screen: muted looping hero video, colour-graded warm and dark,
 * with an editorial headline over it. Hidden below the `lg` breakpoint, where the flow stays single-column.
 */
import React from 'react';
import type { OnboardingStep } from '../types';
import { HERO_CONTENT, PHASE_FOR_STEP, VIDEO_FOR_STEP } from '../heroContent';
import { Accent, Eyebrow, Seal } from './lux';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Tailwind's `lg`: where the split screen starts. */
const DESKTOP = '(min-width: 1024px)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(() => window.matchMedia?.(query).matches ?? false);
  React.useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** A video hidden with CSS still downloads and plays, so only render the one for the current layout. */
export const useIsDesktop = () => useMediaQuery(DESKTOP);

/** Slightly below real time, so the footage feels unhurried and doesn't compete with the form. */
const HERO_PLAYBACK_RATE = 0.8;
const slowDown = (e: React.SyntheticEvent<HTMLVideoElement>) => {
  e.currentTarget.defaultPlaybackRate = HERO_PLAYBACK_RATE;
  e.currentTarget.playbackRate = HERO_PLAYBACK_RATE;
};

/**
 * Muted, looping background clip graded to the theme: desaturated, a little more contrast,
 * and an oxblood wash so bright footage reads as candle-lit rather than neon.
 */
export const GradedVideo: React.FC<{ src: string; poster?: string; alt: string; position?: string; className?: string }> = ({
  src,
  poster,
  alt,
  position,
  className = '',
}) => {
  // With reduced motion on, show the clip's still frame instead of playing it.
  const reduceMotion = useMediaQuery(REDUCED_MOTION);
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Always muted, inline so iOS doesn't go fullscreen. With reduced motion the #t fragment parks it on an early frame. */}
      <video
        key={`${src}-${reduceMotion}`}
        src={reduceMotion ? `${src}#t=0.5` : src}
        poster={poster}
        autoPlay={!reduceMotion}
        muted
        loop
        playsInline
        preload={reduceMotion ? 'metadata' : 'auto'}
        disablePictureInPicture
        onLoadedMetadata={slowDown}
        aria-label={alt}
        className="h-full w-full scale-[1.03] object-cover animate-[brkFadeIn_600ms_ease-out]"
        style={{ objectPosition: position, filter: 'saturate(0.55) contrast(1.08) brightness(0.8)' }}
      />
      <div className="absolute inset-0 bg-lux-oxblood mix-blend-multiply opacity-70" />
    </div>
  );
};

export const HeroPanel: React.FC<{ step: OnboardingStep }> = ({ step }) => {
  const phase = PHASE_FOR_STEP[step];
  const c = HERO_CONTENT[phase];
  const video = VIDEO_FOR_STEP[step];
  const isDesktop = useIsDesktop();

  return (
    <aside className="relative hidden h-dvh overflow-hidden bg-lux-oxblood lg:sticky lg:top-0 lg:flex lg:flex-col" aria-label="About Brekup.com">
      {video ? (
        isDesktop && <GradedVideo src={video.src} alt={video.alt} position={video.position} />
      ) : (
        <div className="absolute inset-x-0 top-[18%] flex justify-center">
          <Seal className="h-56 w-56 opacity-80" />
        </div>
      )}

      {/* Fades: top for the logo, bottom so the headline sits on near-black */}
      <div
        className="absolute inset-x-0 top-0 h-48"
        style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 70%, transparent), transparent)' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[72%]"
        style={{
          background:
            'linear-gradient(to top, var(--lux-onyx) 38%, color-mix(in srgb, var(--lux-onyx) 75%, transparent) 68%, transparent 100%)',
        }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between p-10 xl:p-14">
        <img src="/onboarding/Logo-com.png" alt="Brekup.com" width={1481} height={306} className="h-8 w-auto xl:h-9" />
        {phase !== 'apply' && <span className="font-lux-label text-[12px] text-lux-champagne">Verified members · 18+</span>}
      </div>

      {/* Intro text */}
      <div className="relative z-10 mt-auto flex flex-col gap-6 p-10 xl:p-14">
        {c.eyebrow && <Eyebrow>{c.eyebrow}</Eyebrow>}
        <h2 className="max-w-3xl text-balance font-lux-display text-[3.4rem] uppercase leading-[1.08] tracking-[0.01em] text-lux-ivory xl:text-[4.4rem]">
          {c.headline[0]}
          <Accent>{c.headline[1]}</Accent>
          {c.headline[2]}
        </h2>
        {c.body && <p className="max-w-md text-[15px] leading-relaxed text-lux-taupe">{c.body}</p>}
      </div>
    </aside>
  );
};
