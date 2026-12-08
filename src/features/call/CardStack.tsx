/**
 * Shuffling stack of people cards shown while we look for a match.
 *
 * The deck cycles in a fixed order: every `step`, the front card swings out to the side and tucks
 * in at the back, and every other card moves one place forward. Presentational: the page owns
 * `step` (the timer) and `matched`.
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
const OFFSET_Y = 13; // px each card behind sits higher
const SCALE_STEP = 0.06;

/** Resting transform for a card `p` places behind the front one. */
const restTransform = (p: number) => `translateY(${-p * OFFSET_Y}px) scale(${1 - p * SCALE_STEP})`;
const restFilter = (p: number) => `brightness(${1 - p * 0.17})`;

/** Place of card `i` in the deck at `step` (0 = front). */
export const deckPos = (i: number, step: number) => (((i - step) % N) + N) % N;

export interface CardStackProps {
  step: number;
  matched: boolean;
  /** CSS colour of the chosen mood. */
  color: string;
}

export const CardStack: React.FC<CardStackProps> = ({ step, matched, color }) => (
  <div className="relative mx-auto aspect-[3/4] w-[min(280px,70vw)]" style={{ marginTop: (N - 1) * OFFSET_Y }}>
    <style>{`
      /* Two identical copies so the animation restarts every step (name alternates by parity). */
      @keyframes brkToBackA {
        0%   { transform: none; filter: brightness(1); z-index: 30 }
        42%  { transform: translate(72%, 6%) rotate(13deg) scale(0.95); filter: brightness(0.95); z-index: 30 }
        43%  { z-index: 0 }
        100% { transform: var(--back-t); filter: var(--back-f); z-index: 0 }
      }
      @keyframes brkToBackB {
        0%   { transform: none; filter: brightness(1); z-index: 30 }
        42%  { transform: translate(72%, 6%) rotate(13deg) scale(0.95); filter: brightness(0.95); z-index: 30 }
        43%  { z-index: 0 }
        100% { transform: var(--back-t); filter: var(--back-f); z-index: 0 }
      }
      @keyframes brkMatchRing { 0% { transform: scale(1); opacity: 0.8 } 100% { transform: scale(1.12); opacity: 0 } }
      @keyframes brkBadgeIn { 0% { transform: translateY(8px) scale(0.8); opacity: 0 } 100% { transform: none; opacity: 1 } }
      @media (prefers-reduced-motion: reduce) {
        .brk-card { animation: none !important; transition: none !important }
      }
    `}</style>

    {/* Mood glow under the stack */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-10 rounded-full blur-3xl transition-opacity duration-700"
      style={{ background: color, opacity: matched ? 0.32 : 0.14 }}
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
          className="brk-card absolute inset-0 m-0 overflow-hidden rounded-[28px] bg-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
          style={
            {
              zIndex: N - p,
              transformOrigin: '50% 0%',
              transform: restTransform(p),
              filter: matched && !isFront ? `${restFilter(p)} saturate(0.4)` : restFilter(p),
              transition: 'transform 700ms cubic-bezier(0.22,1,0.36,1), filter 700ms ease',
              animation: leaving
                ? `${step % 2 ? 'brkToBackA' : 'brkToBackB'} 950ms cubic-bezier(0.45,0,0.2,1) both`
                : undefined,
              '--back-t': restTransform(N - 1),
              '--back-f': restFilter(N - 1),
            } as React.CSSProperties
          }
        >
          <img src={person.photo} alt="" draggable={false} className="h-full w-full select-none object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <figcaption className="absolute inset-x-0 bottom-0 p-5">
            <div className="font-display text-2xl font-extrabold leading-none text-white">{person.name}</div>
            <div className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md">
              {person.tag}
            </div>
          </figcaption>

          {isFront && matched && (
            <>
              <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-[3px] ring-inset" style={{ ['--tw-ring-color' as string]: color }} />
              <div
                className="absolute right-4 top-4 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]"
                style={{ background: color, color: 'var(--brk-bg-ink)', animation: 'brkBadgeIn 500ms cubic-bezier(0.22,1,0.36,1) both' }}
              >
                Match
              </div>
            </>
          )}
        </figure>
      );
    })}

    {/* Pulse ring around the matched card (outside the clipped card) */}
    {matched && (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] border-2 motion-reduce:hidden"
        style={{ borderColor: color, zIndex: N + 1, animation: 'brkMatchRing 1.4s ease-out infinite' }}
      />
    )}
  </div>
);
