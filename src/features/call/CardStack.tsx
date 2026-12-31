/**
 * Shuffling stack of people cards shown while we look for a match. Luxury theme.
 *
 * The deck cycles in a fixed order: every `step`, the front card glides out to the side and tucks
 * in at the back, and every other card moves one place forward. Cards are face down until there
 * is a match, with a champagne hairline frame on the front card.
 * Behind the deck sit two thin diamond outlines that turn very slowly.
 * Presentational: the page owns `step` (the timer) and `matched`.
 */
import React from 'react';

export interface Person {
  /** Username. */
  name: string;
  tag: string;
}

/** Face-down cards for the shuffle. Nobody real is shown until there is a match. */
const DECK: Person[] = [
  { name: 'A stranger', tag: 'Could be anyone' },
  { name: 'Someone awake', tag: 'Probably has opinions' },
  { name: 'A maybe', tag: 'Will debate pineapple pizza' },
  { name: 'Your next breakup', tag: 'Three minutes, tops' },
  { name: 'A plot twist', tag: 'Face down for now' },
];
const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

const N = DECK.length;
const OFFSET_Y = 12; // px each card behind sits higher
const SCALE_STEP = 0.055;

/**
 * Card width. Phones: whatever height is left once the text below has its share, so nothing sits under
 * the browser's own toolbar. svh = the screen height with that toolbar showing.
 * 364px = everything on the phone search screen except the card; update it if CallPage's spacing changes.
 */
const CARD_SIZE = '[--card:min(270px,66vw)] max-sm:[--card:clamp(120px,calc((100svh-364px)*0.75),min(270px,66vw))]';

/** Resting transform for a card `p` places behind the front one. */
const restTransform = (p: number) => `translateY(${-p * OFFSET_Y}px) scale(${1 - p * SCALE_STEP})`;
const restFilter = (p: number) => `brightness(${1 - p * 0.18})`;

/** Place of card `i` in the deck at `step` (0 = front). */
export const deckPos = (i: number, step: number) => (((i - step) % N) + N) % N;

export interface CardStackProps {
  step: number;
  /** The person found; their card turns up at the front. */
  match: Person | null;
  /** CSS colour of the chosen mood. */
  color: string;
}

export const CardStack: React.FC<CardStackProps> = ({ step, match, color }) => {
  const matched = match !== null;
  return (

  <div className={`relative mx-auto aspect-[3/4] w-[--card] ${CARD_SIZE}`} style={{ marginTop: (N - 1) * OFFSET_Y }}>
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

    {DECK.map((card, i) => {
      const p = deckPos(i, step);
      const isFront = p === 0;
      const person = isFront && match ? match : card;
      const leaving = p === N - 1 && step > 0;
      return (
        <figure
          key={card.name}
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
          <div className="grid h-full w-full select-none place-items-center bg-lux-oxblood pb-[22%]">
            <span aria-hidden="true" className="absolute left-1/2 top-[39%] h-[46%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-lux-line" style={{ aspectRatio: '1 / 1' }} />
            <span aria-hidden="true" className="relative font-lux-display text-[calc(var(--card)*0.267)] leading-none italic text-lux-champagne">
              {isFront && match ? initials(match.name) : '?'}
            </span>
          </div>
          {/* Oxblood wash + dark foot for the caption */}
          <div className="absolute inset-0 bg-lux-oxblood opacity-40 mix-blend-multiply" />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, var(--lux-onyx) 0%, color-mix(in srgb, var(--lux-onyx) 40%, transparent) 38%, transparent 65%)' }}
          />
          {/* Inner hairline frame */}
          <div className={`pointer-events-none absolute inset-2.5 border transition-colors duration-700 ${isFront ? 'border-lux-line' : 'border-transparent'}`} />

          <figcaption className="absolute inset-x-0 bottom-0 p-[min(1.5rem,calc(var(--card)*0.1))]">
            <div className="font-lux-display text-[calc(var(--card)*0.1185)] italic leading-none text-lux-ivory">{person.name}</div>
            <div className="mt-2 font-lux-label text-[11px] text-lux-champagne sm:mt-3 sm:text-[12px]">{person.tag}</div>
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
};
