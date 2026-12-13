/**
 * Shuffling stack of people cards shown while we look for a match. Luxury theme.
 *
 * The deck cycles in a fixed order: every `step`, the front card glides out to the side and tucks
 * in at the back, and every other card moves one place forward. Cards are square-cornered portraits,
 * colour-graded like the rest of the theme, with a champagne hairline frame on the front card.
 * Behind the deck sit two thin diamond outlines that turn very slowly.
 * Presentational: the page owns `step` (the timer) and `matched`.
 */
import React from 'react';

export interface Person {
  name: string;
  photo: string;
  tag: string;
}

// TODO(backend): replace with (blurred / consented) photos of people currently in the queue.
// Placeholder portraits from pravatar.cc.
export const PEOPLE: Person[] = [
  { name: 'Riley', photo: 'https://i.pravatar.cc/600?img=47', tag: 'Bad movie connoisseur' },
  { name: 'Sam', photo: 'https://i.pravatar.cc/600?img=12', tag: 'Will debate pineapple pizza' },
  { name: 'Noor', photo: 'https://i.pravatar.cc/600?img=32', tag: 'Night walks & lo-fi' },
  { name: 'Kai', photo: 'https://i.pravatar.cc/600?img=68', tag: 'Ask me about my plants' },
  { name: 'Jordan', photo: 'https://i.pravatar.cc/600?img=5', tag: 'Chaotic playlist energy' },
];

const N = PEOPLE.length;
const OFFSET_Y = 12; // px each card behind sits higher
const SCALE_STEP = 0.055;

/** Resting transform for a card `p` places behind the front one. */
const restTransform = (p: number) => `translateY(${-p * OFFSET_Y}px) scale(${1 - p * SCALE_STEP})`;
const restFilter = (p: number) => `brightness(${1 - p * 0.18})`;
/** Grade applied to every portrait so stock photos sit in the palette. */
const GRADE = 'saturate(0.6) contrast(1.05)';

/** Place of card `i` in the deck at `step` (0 = front). */
export const deckPos = (i: number, step: number) => (((i - step) % N) + N) % N;

export interface CardStackProps {
  step: number;
  matched: boolean;
  /** CSS colour of the chosen mood. */
  color: string;
}

export const CardStack: React.FC<CardStackProps> = ({ step, matched, color }) => (
  <div className="relative mx-auto aspect-[3/4] w-[min(270px,66vw)]" style={{ marginTop: (N - 1) * OFFSET_Y }}>
    <style>{`
      /* Two identical copies so the animation restarts every step (name alternates by parity). */
      @keyframes luxToBackA {
        0%   { transform: none; filter: brightness(1); opacity: 1; z-index: 30 }
        40%  { transform: translate(62%, 2%) rotate(6deg) scale(0.96); filter: brightness(0.9); opacity: 0.85; z-index: 30 }
        41%  { z-index: 0 }
        100% { transform: var(--back-t); filter: var(--back-f); opacity: 1; z-index: 0 }
      }
      @keyframes luxToBackB {
        0%   { transform: none; filter: brightness(1); opacity: 1; z-index: 30 }
        40%  { transform: translate(62%, 2%) rotate(6deg) scale(0.96); filter: brightness(0.9); opacity: 0.85; z-index: 30 }
        41%  { z-index: 0 }
        100% { transform: var(--back-t); filter: var(--back-f); opacity: 1; z-index: 0 }
      }
      @keyframes luxTurn { to { transform: translate(-50%, -50%) rotate(405deg) } }
      @keyframes luxTurnBack { to { transform: translate(-50%, -50%) rotate(-315deg) } }
      @keyframes luxMatchFrame { 0% { transform: scale(1); opacity: 0.9 } 100% { transform: scale(1.08); opacity: 0 } }
      @keyframes luxBadgeIn { 0% { transform: translateY(6px); opacity: 0 } 100% { transform: none; opacity: 1 } }
      @media (prefers-reduced-motion: reduce) {
        .lux-card, .lux-diamond { animation: none !important; transition: none !important }
      }
    `}</style>

    {/* Two slow-turning diamond outlines behind the deck */}
    <div
      aria-hidden="true"
      className="lux-diamond pointer-events-none absolute left-1/2 top-[44%] h-[118%] w-auto border border-lux-line"
      style={{ aspectRatio: '1 / 1', transform: 'translate(-50%, -50%) rotate(45deg)', animation: 'luxTurn 60s linear infinite' }}
    />
    <div
      aria-hidden="true"
      className="lux-diamond pointer-events-none absolute left-1/2 top-[44%] h-[96%] w-auto border border-lux-line-soft"
      style={{ aspectRatio: '1 / 1', transform: 'translate(-50%, -50%) rotate(45deg)', animation: 'luxTurnBack 80s linear infinite' }}
    />

    {/* Mood glow under the stack */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-12 rounded-full blur-3xl transition-opacity duration-1000"
      style={{ background: color, opacity: matched ? 0.22 : 0.08 }}
    />

    {PEOPLE.map((person, i) => {
      const p = deckPos(i, step);
      const isFront = p === 0;
      const leaving = p === N - 1 && step > 0;
      return (
        <figure
          key={person.name}
          aria-hidden={!isFront}
          data-front={isFront || undefined}
          className="lux-card absolute inset-0 m-0 overflow-hidden bg-lux-surface shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
          style={
            {
              zIndex: N - p,
              transformOrigin: '50% 0%',
              transform: restTransform(p),
              filter: matched && !isFront ? `${restFilter(p)} saturate(0.3)` : restFilter(p),
              transition: 'transform 900ms cubic-bezier(0.22,1,0.36,1), filter 900ms ease',
              animation: leaving
                ? `${step % 2 ? 'luxToBackA' : 'luxToBackB'} 1100ms cubic-bezier(0.45,0,0.2,1) both`
                : undefined,
              '--back-t': restTransform(N - 1),
              '--back-f': restFilter(N - 1),
            } as React.CSSProperties
          }
        >
          <img src={person.photo} alt="" draggable={false} className="h-full w-full select-none object-cover" style={{ filter: GRADE }} />
          {/* Oxblood wash + dark foot for the caption */}
          <div className="absolute inset-0 bg-lux-oxblood opacity-40 mix-blend-multiply" />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, var(--lux-onyx) 0%, color-mix(in srgb, var(--lux-onyx) 40%, transparent) 38%, transparent 65%)' }}
          />
          {/* Inner hairline frame */}
          <div className={`pointer-events-none absolute inset-2.5 border transition-colors duration-700 ${isFront ? 'border-lux-line' : 'border-transparent'}`} />

          <figcaption className="absolute inset-x-0 bottom-0 p-6">
            <div className="font-lux-display text-[2rem] italic leading-none text-lux-ivory">{person.name}</div>
            <div className="mt-3 font-lux-label text-[12px] text-lux-champagne">{person.tag}</div>
          </figcaption>

          {isFront && matched && (
            <>
              <div className="pointer-events-none absolute inset-2.5 border border-lux-champagne" />
              <div
                className="absolute right-5 top-5 border border-lux-champagne bg-lux-onyx px-2.5 py-1 font-lux-label text-[12px] text-lux-champagne"
                style={{ animation: 'luxBadgeIn 600ms cubic-bezier(0.22,1,0.36,1) both' }}
              >
                A match
              </div>
            </>
          )}
        </figure>
      );
    })}

    {/* Thin champagne frame that widens and fades around the matched card (outside the clipped card) */}
    {matched && (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-lux-champagne motion-reduce:hidden"
        style={{ zIndex: N + 1, animation: 'luxMatchFrame 1.8s ease-out infinite' }}
      />
    )}
  </div>
);
