/**
 * Playground: the centre panel of a live call (between the two videos), in two tabs.
 *  - Together (default): small things to do together so the conversation never stalls:
 *    a swipeable icebreaker deck and a "this or that" quick pick, one game tab at a time.
 *  - Feed: posts you both liked on your connected social accounts, ready to show each other.
 *
 * Deliberately playful: bright cards, bouncy motion, emoji everywhere. It's a hangout, not a meeting.
 */
import React, { useMemo, useState } from 'react';
import { IcebreakerDeck } from './IcebreakerDeck';
import type { Debate } from './BreakupCertificate';
import { Feed } from './Feed';
import { NEO_CSS, POP } from './neo';

const PAIRS: { emoji: string; label: string }[][] = [
  [{ emoji: '☕', label: 'Coffee' }, { emoji: '🍵', label: 'Tea' }],
  [{ emoji: '🌅', label: 'Sunrise' }, { emoji: '🌙', label: 'Midnight' }],
  [{ emoji: '🏔️', label: 'Mountains' }, { emoji: '🏖️', label: 'Beach' }],
  [{ emoji: '📚', label: 'Book' }, { emoji: '🎬', label: 'Movie' }],
  [{ emoji: '🐶', label: 'Dogs' }, { emoji: '🐱', label: 'Cats' }],
  [{ emoji: '🍕', label: 'Pizza' }, { emoji: '🌮', label: 'Tacos' }],
];

/** The Playground's own accent: brand pink (cherry), so it stays playful whatever the mood colour is. */
export const PINK = 'var(--brk-cherry-500)';


/** Bouncy overshoot, used for anything that should feel like it "boings". */
const BOING = 'cubic-bezier(0.34,1.56,0.64,1)';

export interface PlaygroundProps {
  partnerName: string;
  /** A Feed post was put on screen for both of you. */
  onShare: (summary: string) => void;
  /** Both of you voted on a debate (feeds the Breakup Certificate). */
  onDebate?: (debate: Debate) => void;
}

type Tab = 'together' | 'feed';
const TABS: { id: Tab; label: string }[] = [
  { id: 'together', label: 'Together' },
  { id: 'feed', label: 'Feed' },
];

type Game = 'icebreaker' | 'thisorthat';
const GAMES: { id: Game; label: string }[] = [
  { id: 'icebreaker', label: 'Icebreaker' },
  { id: 'thisorthat', label: 'This or that' },
];

/** A little burst of emoji confetti, fired from the middle of its parent. */
const Burst: React.FC<{ emojis: string[] }> = ({ emojis }) => {
  // Random once per burst: the call re-renders every second (timer) and must not reshuffle it.
  const bits = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 70 + Math.random() * 60;
        return {
          '--dx': `${Math.cos(angle) * dist}px`,
          '--dy': `${Math.sin(angle) * dist - 20}px`,
          '--r': `${Math.random() * 360 - 180}deg`,
          animation: `brkBurst 900ms cubic-bezier(0.2,0.8,0.3,1) ${Math.random() * 80}ms both`,
        } as React.CSSProperties;
      }),
    [],
  );
  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-10 motion-reduce:hidden">
      {bits.map((style, i) => (
        <span key={i} className="absolute text-xl" style={style}>
          {emojis[i % emojis.length]}
        </span>
      ))}
    </span>
  );
};

export const Playground: React.FC<PlaygroundProps> = ({ partnerName, onShare, onDebate }) => {
  const color = PINK;
  const [tab, setTab] = useState<Tab>('together');
  const [game, setGame] = useState<Game>('icebreaker');
  const [pairIdx, setPairIdx] = useState(0);
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);

  const pair = PAIRS[pairIdx % PAIRS.length];

  const pick = (i: number) => {
    if (mine !== null) return;
    setMine(i);
    // TODO(backend): the partner's real pick comes over the call's data channel.
    window.setTimeout(() => setTheirs(Math.random() < 0.6 ? i : 1 - i), 900);
  };

  const nextPair = () => {
    setPairIdx((p) => p + 1);
    setMine(null);
    setTheirs(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <style>{`
        @keyframes brkPlayIn { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
        @keyframes brkPopIn { from { opacity: 0; transform: translateY(18px) scale(0.92) } to { opacity: 1; transform: none } }
        @keyframes brkCardIn { from { opacity: 0; transform: translateY(10px) rotate(-1.5deg) } to { opacity: 1; transform: none } }
        @keyframes brkBoing { 0% { transform: scale(1) } 30% { transform: scale(1.18) rotate(-4deg) } 55% { transform: scale(0.94) rotate(2deg) } 100% { transform: scale(1) } }
        @keyframes brkBurst { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.3) } 70% { opacity: 1 } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--r)) scale(1) } }
        @keyframes brkVs { 0%, 100% { transform: translate(-50%, -50%) scale(1) rotate(-8deg) } 50% { transform: translate(-50%, -50%) scale(1.12) rotate(6deg) } }
        @keyframes brkEq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }
        ${NEO_CSS}
        .brk-wobble:hover { animation: brkBoing 500ms ${BOING} }
        @media (prefers-reduced-motion: reduce) { .brk-fun, .brk-fun *, .brk-wobble:hover { animation: none !important } }
      `}</style>

      {/* Tabs: a chunky pill boings under the active one */}
      <div
        role="tablist"
        aria-label="Playground"
        className="brk-fun relative grid shrink-0 grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1"
        style={{ animation: 'brkPlayIn 600ms cubic-bezier(0.22,1,0.36,1) both' }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full shadow-[0_6px_20px_-6px_currentColor] transition-transform duration-500"
          style={{ background: color, color, transitionTimingFunction: BOING, transform: tab === 'feed' ? 'translateX(100%)' : 'none' }}
        />
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`brk-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`brk-panel-${id}`}
            onClick={() => setTab(id)}
            className={`relative z-[1] flex h-11 items-center justify-center gap-2 rounded-full font-display text-[15px] font-extrabold tracking-tight transition-colors duration-300 ${
              tab === id ? 'text-brk-bg-ink' : 'text-brk-text-smoke hover:text-brk-text-cream'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Both panels stay mounted so a half-played round survives a tab switch. */}
      <div
        role="tabpanel"
        id="brk-panel-feed"
        aria-labelledby="brk-tab-feed"
        className={`${tab === 'feed' ? '' : 'hidden'} min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        <Feed color={color} partnerName={partnerName} onShare={onShare} />
      </div>

      <div
        role="tabpanel"
        id="brk-panel-together"
        aria-labelledby="brk-tab-together"
        className={`${tab === 'together' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col gap-3`}
      >
        {/* Game picker: same sliding switch as the Feed's Yours / Shared; one game at a time, so nothing needs scrolling */}
        <div className="shrink-0 px-1">
          <div role="tablist" aria-label="Games" className="relative grid grid-cols-2 rounded-full bg-white/[0.05] p-1 text-xs font-bold">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/15 transition-transform duration-500"
              style={{ transitionTimingFunction: BOING, transform: game === 'thisorthat' ? 'translateX(100%)' : 'none' }}
            />
            {GAMES.map(({ id, label }) => {
              const on = game === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`brk-game-${id}`}
                  aria-selected={on}
                  aria-controls={`brk-gamepanel-${id}`}
                  onClick={() => setGame(id)}
                  className={`relative flex items-center justify-center rounded-full px-2 py-1.5 transition-colors ${
                    on ? 'text-brk-text-cream' : 'text-brk-text-smoke hover:text-brk-text-cream'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Both games stay mounted so switching keeps your place. */}
        <div
          role="tabpanel"
          id="brk-gamepanel-icebreaker"
          aria-labelledby="brk-game-icebreaker"
          className={`${game === 'icebreaker' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <IcebreakerDeck partnerName={partnerName} onDebate={onDebate} />
        </div>

        <div
          role="tabpanel"
          id="brk-gamepanel-thisorthat"
          aria-labelledby="brk-game-thisorthat"
          className={`${game === 'thisorthat' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <p className="mb-4 text-center font-display text-lg font-extrabold">Quick! Pick one.</p>
          {/* Neobrutalist pick cards, like the Feed: cream, ink outline, hard shadow; picking presses one flat */}
          <div key={pairIdx} className="brk-fun relative mr-1.5 grid grid-cols-2 gap-4" style={{ animation: 'brkCardIn 450ms cubic-bezier(0.22,1,0.36,1) both' }}>
            {pair.map(({ emoji, label }, i) => {
              const picked = mine === i;
              const theyPicked = theirs === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => pick(i)}
                  disabled={mine !== null}
                  aria-pressed={picked}
                  className="brk-neo brk-neo-press relative flex flex-col items-center rounded-2xl border-[3px] border-brk-bg-ink px-2 pb-4 pt-7 text-brk-bg-ink"
                  style={
                    {
                      '--pop': POP[i % POP.length],
                      background: picked ? color : 'var(--brk-text-cream)',
                      opacity: mine !== null && !picked && !theyPicked ? 0.5 : 1,
                    } as React.CSSProperties
                  }
                >
                  <span className="text-6xl leading-none" aria-hidden="true">
                    {emoji}
                  </span>
                  <span className="mt-4 font-display text-lg font-black">{label}</span>
                  <span className="mt-2 flex min-h-[24px] flex-wrap justify-center gap-1.5">
                    {picked && (
                      <span className="-rotate-3 rounded-md border-2 border-brk-bg-ink bg-white px-1.5 py-0.5 text-[10px] font-black uppercase">
                        You
                      </span>
                    )}
                    {theyPicked && (
                      <span
                        className="brk-fun rotate-3 rounded-md border-2 border-brk-bg-ink px-1.5 py-0.5 text-[10px] font-black uppercase"
                        style={{ background: 'var(--brk-cobalt-300)', animation: `brkPopIn 400ms ${BOING} both` }}
                      >
                        {partnerName}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            <span
              aria-hidden="true"
              className="brk-fun absolute left-1/2 top-1/2 grid h-11 w-11 place-items-center rounded-full border-[3px] border-brk-bg-ink bg-[var(--brk-cherry-500)] font-display text-xs font-black text-brk-bg-ink shadow-[3px_3px_0_0_var(--brk-bg-ink)]"
              style={{ animation: 'brkVs 1.6s ease-in-out infinite' }}
            >
              VS
            </span>
            {theirs !== null && theirs === mine && <Burst emojis={[pair[mine].emoji, '🎉', '✨']} />}
          </div>
          <div className="mt-4 flex min-h-[36px] flex-col items-center gap-3 text-center text-sm font-semibold">
            <span key={`${mine}-${theirs}`} className="brk-fun" style={{ animation: `brkPopIn 400ms ${BOING} both` }}>
              {mine === null
                ? 'They pick too 👀'
                : theirs === null
                  ? `${partnerName} is thinking… 🤔`
                  : theirs === mine
                    ? 'Twinning! 🎉'
                    : 'Agree to disagree 🤝'}
            </span>
            {theirs !== null && (
              <button
                type="button"
                onClick={nextPair}
                className="brk-neo-btn rounded-lg border-2 border-brk-bg-ink px-5 py-2 text-sm font-black text-brk-bg-ink"
                style={{ background: color }}
              >
                Next round →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
