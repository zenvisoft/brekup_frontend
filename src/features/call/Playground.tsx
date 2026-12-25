/**
 * Playground: the centre panel of a live call (between the two videos), in two tabs.
 *  - Together (default): small things to do together so the conversation never stalls:
 *    a swipeable debate deck and a "this or that" quick pick, one game at a time.
 *  - Feed: posts ready to show each other.
 *
 * Luxury theme: spaced-capital tabs with a sliding champagne hairline, hairline cards,
 * Playfair italic for the words that matter. Still light-hearted in its copy, just quieter in its looks.
 */
import React, { useEffect, useMemo, useState } from 'react';
import type { CallSession } from '../../services/realtime';
import { IcebreakerDeck } from './IcebreakerDeck';
import type { Debate } from './BreakupCertificate';
import { Feed } from './Feed';

const PAIRS: string[][] = [
  ['Coffee', 'Tea'],
  ['Sunrise', 'Midnight'],
  ['Mountains', 'Beach'],
  ['Book', 'Movie'],
  ['Dogs', 'Cats'],
  ['Pizza', 'Tacos'],
];

/**
 * Brand pink (cherry), still used by the call's popups (Keep in Touch, certificate, report),
 * which haven't moved to the luxury theme yet.
 */
export const PINK = 'var(--brk-cherry-500)';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

export interface PlaygroundProps {
  partnerName: string;
  session: CallSession;
  /** A Feed post was put on screen for both of you; `mine` when you shared it. */
  onShare: (summary: string, mine: boolean) => void;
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

/**
 * Two-option switch: labels side by side with a champagne hairline that slides under the active one.
 * `size="lg"` for the main tabs, `sm` for the game picker and the Feed's Yours / Shared.
 */
export function HairlineTabs<T extends string>({
  items,
  value,
  onChange,
  label,
  idPrefix,
  size = 'lg',
  badge,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  idPrefix?: string;
  size?: 'lg' | 'sm';
  /** Optional count after an item's label. */
  badge?: Partial<Record<T, React.ReactNode>>;
}) {
  const idx = Math.max(0, items.findIndex((i) => i.id === value));
  return (
    <div role="tablist" aria-label={label} className={`relative grid grid-cols-2 border-b ${size === 'lg' ? 'border-lux-line' : 'border-lux-line-soft'}`}>
      <span
        aria-hidden="true"
        className="absolute -bottom-px left-0 h-px w-1/2 bg-lux-champagne transition-transform duration-500"
        style={{ transitionTimingFunction: EASE, transform: `translateX(${idx * 100}%)` }}
      />
      {items.map(({ id, label: l }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-${id}` : undefined}
            aria-selected={on}
            aria-controls={idPrefix ? `${idPrefix}panel-${id}` : undefined}
            onClick={() => onChange(id)}
            className={`flex items-center justify-center gap-2 font-lux-label transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne ${
              size === 'lg' ? 'h-12 text-[13px]' : 'h-9 text-[11px]'
            } ${on ? 'text-lux-champagne' : 'text-lux-taupe hover:text-lux-ivory'}`}
          >
            {l}
            {badge?.[id]}
          </button>
        );
      })}
    </div>
  );
}

/** Champagne diamonds that scatter from the middle of the parent: the "you matched" flourish. */
const Sparkle: React.FC = () => {
  // Random once per burst: the call re-renders every second (timer) and must not reshuffle it.
  const bits = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
        const dist = 60 + Math.random() * 50;
        return {
          size: 4 + Math.round(Math.random() * 4),
          style: {
            '--dx': `${Math.cos(angle) * dist}px`,
            '--dy': `${Math.sin(angle) * dist}px`,
            animation: `luxSparkle 1100ms ${EASE} ${Math.random() * 120}ms both`,
          } as React.CSSProperties,
        };
      }),
    [],
  );
  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-10 motion-reduce:hidden">
      {bits.map(({ size, style }, i) => (
        <span key={i} className="absolute bg-lux-champagne" style={{ ...style, width: size, height: size }} />
      ))}
    </span>
  );
};

export const Playground: React.FC<PlaygroundProps> = ({ partnerName, session, onShare, onDebate }) => {
  const [tab, setTab] = useState<Tab>('together');
  const [game, setGame] = useState<Game>('icebreaker');
  const [pairIdx, setPairIdx] = useState(0);
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);

  const pair = PAIRS[pairIdx % PAIRS.length];

  const pick = (i: number) => {
    if (mine !== null) return;
    setMine(i);
    session.send('call:pick', { round: pairIdx, choice: i });
  };

  const goTo = (round: number) => {
    setPairIdx(round);
    setMine(null);
    setTheirs(null);
  };
  const nextPair = () => {
    session.send('call:advance', { game: 'pair', to: pairIdx + 1 });
    goTo(pairIdx + 1);
  };

  // Their pick arrives once you have both picked; their "Next round" moves you along too.
  useEffect(() => {
    const off = [
      session.on('call:pick', ({ round, theirs: t }) => round === pairIdx && setTheirs(t)),
      session.on('call:advance', ({ game: g, to }) => g === 'pair' && to > pairIdx && goTo(to)),
    ];
    return () => off.forEach((f) => f());
  }, [session, pairIdx]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <style>{`
        @keyframes brkPlayIn { from { opacity: 0; transform: translateX(16px) } to { opacity: 1; transform: none } }
        @keyframes brkFadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
        @keyframes luxSparkle { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(0.2) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(45deg) scale(1) } }
        @keyframes luxEq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }
        @media (prefers-reduced-motion: reduce) { .brk-fun, .brk-fun * { animation: none !important } }
      `}</style>

      <div className="brk-fun shrink-0" style={{ animation: `brkPlayIn 600ms ${EASE} both` }}>
        <HairlineTabs<Tab> items={TABS} value={tab} onChange={setTab} label="Playground" idPrefix="brk-tab" />
      </div>

      {/* Both panels stay mounted so a half-played round survives a tab switch. */}
      <div
        role="tabpanel"
        id="brk-tabpanel-feed"
        aria-labelledby="brk-tab-feed"
        className={`${tab === 'feed' ? '' : 'hidden'} min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        <Feed session={session} partnerName={partnerName} onShare={onShare} />
      </div>

      <div
        role="tabpanel"
        id="brk-tabpanel-together"
        aria-labelledby="brk-tab-together"
        className={`${tab === 'together' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col gap-3`}
      >
        {/* Game picker; one game at a time, so nothing needs scrolling */}
        <div className="mx-auto w-full max-w-[16rem] shrink-0">
          <HairlineTabs<Game> items={GAMES} value={game} onChange={setGame} label="Games" idPrefix="brk-game" size="sm" />
        </div>

        {/* Both games stay mounted so switching keeps your place. */}
        <div
          role="tabpanel"
          id="brk-gamepanel-icebreaker"
          aria-labelledby="brk-game-icebreaker"
          className={`${game === 'icebreaker' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <IcebreakerDeck session={session} partnerName={partnerName} onDebate={onDebate} />
        </div>

        <div
          role="tabpanel"
          id="brk-gamepanel-thisorthat"
          aria-labelledby="brk-game-thisorthat"
          className={`${game === 'thisorthat' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <p className="mb-6 text-center font-lux-display text-[1.6rem] uppercase leading-none tracking-[-0.03em]">
            Quick, <span className="normal-case italic text-lux-champagne">pick one</span>.
          </p>
          <div key={pairIdx} className="brk-fun relative grid grid-cols-2 gap-3" style={{ animation: `brkFadeUp 500ms ${EASE} both` }}>
            {pair.map((label, i) => {
              const picked = mine === i;
              const theyPicked = theirs === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => pick(i)}
                  disabled={mine !== null}
                  aria-pressed={picked}
                  className={`relative flex aspect-[4/5] flex-col items-center justify-center border px-2 transition-[border-color,background-color,opacity] duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
                    picked ? 'border-lux-champagne bg-lux-oxblood' : 'border-lux-line-soft enabled:hover:border-lux-line'
                  }`}
                  style={{ opacity: mine !== null && !picked && !theyPicked ? 0.45 : 1 }}
                >
                  <span className="pointer-events-none absolute inset-2 border border-lux-line-soft" aria-hidden="true" />
                  <span className="font-lux-label text-[11px] text-lux-taupe">{i === 0 ? 'This' : 'That'}</span>
                  <span className={`mt-3 font-lux-display text-[1.9rem] italic leading-none ${picked ? 'text-lux-champagne' : 'text-lux-ivory'}`}>{label}</span>
                  <span className="mt-4 flex min-h-[22px] flex-wrap justify-center gap-1.5">
                    {picked && <span className="border border-lux-champagne px-1.5 py-0.5 font-lux-label text-[11px] text-lux-champagne">You</span>}
                    {theyPicked && (
                      <span
                        className="brk-fun bg-lux-garnet px-1.5 py-0.5 font-lux-label text-[11px] text-lux-ivory"
                        style={{ animation: `brkFadeUp 400ms ${EASE} both` }}
                      >
                        Them
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            {/* "or" in a diamond between the two */}
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center">
              <span className="absolute inset-0 rotate-45 border border-lux-champagne bg-lux-onyx" />
              <span className="relative font-lux-display text-sm italic text-lux-champagne">or</span>
            </span>
            {theirs !== null && theirs === mine && <Sparkle />}
          </div>
          <div className="mt-6 flex min-h-[40px] flex-col items-center gap-4 text-center">
            <span key={`${mine}-${theirs}`} className="brk-fun font-lux-label text-[12px] text-lux-taupe" style={{ animation: `brkFadeUp 400ms ${EASE} both` }}>
              {mine === null
                ? 'They pick too'
                : theirs === null
                  ? `${partnerName} is thinking…`
                  : theirs === mine
                    ? <span className="text-lux-champagne">Twinning</span>
                    : 'Agree to disagree'}
            </span>
            {theirs !== null && (
              <button
                type="button"
                onClick={nextPair}
                className="border border-lux-line px-5 py-2.5 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
              >
                Next round
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
