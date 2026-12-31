/**
 * Playground: the memes and games panel of a live call, opened from the controls.
 *  - Memes (default): ready ones to drop on both screens, and a maker for your own (memes/).
 *  - Together: small things to do together so the conversation never stalls:
 *    a swipeable debate deck and a "this or that" quick pick, one game at a time.
 *
 * Luxury theme: spaced-capital tabs with a sliding champagne hairline, hairline cards,
 * Playfair italic for the words that matter. Still light-hearted in its copy, just quieter in its looks.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { CallSession } from '../../services/realtime';
import { IcebreakerDeck } from './IcebreakerDeck';
import type { Debate } from './BreakupCertificate';
import { HairlineTabs } from './HairlineTabs';
import { MemePanel, MemePanelProps } from './memes/MemePanel';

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
  /** Memes dropped on this call, and how to drop one. */
  memes: Pick<MemePanelProps, 'shown' | 'onDrop' | 'onReact'>;
  /** Both of you voted on a debate (feeds the Breakup Certificate). */
  onDebate?: (debate: Debate) => void;
  /** Small panels: one row of tabs, and games that fill the room there is. */
  compact?: boolean;
  /** Shows a certain tab; a new `n` asks again. */
  goTo?: { tab: PlaygroundTab; n: number } | null;
  onClose: () => void;
}

type Tab = 'together' | 'memes';
const TABS: { id: Tab; label: string }[] = [
  { id: 'memes', label: 'Memes' },
  { id: 'together', label: 'Together' },
];

type Game = 'icebreaker' | 'thisorthat';
const GAMES: { id: Game; label: string }[] = [
  { id: 'icebreaker', label: 'Icebreaker' },
  { id: 'thisorthat', label: 'This or that' },
];

export type PlaygroundTab = Game | 'memes';
/** Small panels: everything in one row. */
const FLAT: { id: PlaygroundTab; label: string }[] = [
  { id: 'memes', label: 'Memes' },
  { id: 'icebreaker', label: 'Debate' },
  { id: 'thisorthat', label: 'Quick pick' },
];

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

export const Playground: React.FC<PlaygroundProps> = ({ partnerName, session, memes, onDebate, compact = false, goTo, onClose }) => {
  const [tab, setTab] = useState<Tab>('memes');
  const [game, setGame] = useState<Game>('icebreaker');
  const show = (id: PlaygroundTab) => {
    setTab(id === 'memes' ? 'memes' : 'together');
    if (id !== 'memes') setGame(id);
  };
  useEffect(() => {
    if (goTo) show(goTo.tab);
  }, [goTo]);
  const [pairIdx, setPairIdx] = useState(0);
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);

  const pair = PAIRS[pairIdx % PAIRS.length];

  const pick = (i: number) => {
    if (mine !== null) return;
    setMine(i);
    session.send('call:pick', { round: pairIdx, choice: i });
  };

  const toRound = (round: number) => {
    setPairIdx(round);
    setMine(null);
    setTheirs(null);
  };
  const nextPair = () => {
    session.send('call:advance', { game: 'pair', to: pairIdx + 1 });
    toRound(pairIdx + 1);
  };

  // Their pick arrives once you have both picked; their "Next round" moves you along too.
  useEffect(() => {
    const off = [
      session.on('call:pick', ({ round, theirs: t }) => round === pairIdx && setTheirs(t)),
      session.on('call:advance', ({ game: g, to }) => g === 'pair' && to > pairIdx && toRound(to)),
    ];
    return () => off.forEach((f) => f());
  }, [session, pairIdx]);

  return (
    <div className={`flex h-full min-h-0 flex-col ${compact ? 'gap-2' : 'gap-4'}`}>
      <style>{`
        @keyframes brkPlayIn { from { opacity: 0; transform: translateX(16px) } to { opacity: 1; transform: none } }
        @keyframes brkFadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
        @keyframes luxSparkle { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(0.2) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(45deg) scale(1) } }
        @keyframes luxEq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }
        @media (prefers-reduced-motion: reduce) { .brk-fun, .brk-fun * { animation: none !important } }
      `}</style>

      <div className="flex shrink-0 items-center gap-1">
        <div className="min-w-0 flex-1">
        {compact ? (
          <HairlineTabs<PlaygroundTab>
            items={FLAT}
            value={tab === 'memes' ? 'memes' : game}
            onChange={show}
            label="Playground"
            idPrefix="brk-game"
            size="md"
          />
        ) : (
          <HairlineTabs<Tab> items={TABS} value={tab} onChange={setTab} label="Playground" idPrefix="brk-tab" />
        )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close memes and games"
          title="Close"
          className="-mr-1 grid h-11 w-11 shrink-0 place-items-center text-lux-taupe transition-colors duration-300 hover:text-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-lux-champagne"
        >
          <X size={19} strokeWidth={1.5} />
        </button>
      </div>

      {/* Both panels stay mounted so a half-played round survives a tab switch. */}
      <div
        role="tabpanel"
        id={compact ? 'brk-gamepanel-memes' : 'brk-tabpanel-memes'}
        aria-labelledby={compact ? 'brk-game-memes' : 'brk-tab-memes'}
        className={`${tab === 'memes' ? '' : 'hidden'} min-h-0 flex-1`}
      >
        <MemePanel session={session} partnerName={partnerName} compact={compact} {...memes} />
      </div>

      <div
        role={compact ? undefined : 'tabpanel'}
        id="brk-tabpanel-together"
        aria-labelledby={compact ? undefined : 'brk-tab-together'}
        className={`${tab === 'together' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col gap-3`}
      >
        {/* Game picker; one game at a time, so nothing needs scrolling */}
        {!compact && (
          <div className="mx-auto w-full max-w-[16rem] shrink-0">
            <HairlineTabs<Game> items={GAMES} value={game} onChange={setGame} label="Games" idPrefix="brk-game" size="sm" />
          </div>
        )}

        {/* Both games stay mounted so switching keeps your place. */}
        <div
          role="tabpanel"
          id="brk-gamepanel-icebreaker"
          aria-labelledby="brk-game-icebreaker"
          className={`${game === 'icebreaker' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <IcebreakerDeck session={session} partnerName={partnerName} onDebate={onDebate} compact={compact} />
        </div>

        <div
          role="tabpanel"
          id="brk-gamepanel-thisorthat"
          aria-labelledby="brk-game-thisorthat"
          className={`${game === 'thisorthat' ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col justify-center overflow-y-auto overflow-x-hidden px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          {!compact && (
            <p className="mb-6 text-center font-lux-display text-[1.6rem] uppercase leading-tight tracking-[0.01em]">
              Quick, <span className="normal-case italic text-lux-champagne">pick one</span>.
            </p>
          )}
          <div key={pairIdx} className={`brk-fun relative grid grid-cols-2 gap-3 ${compact ? 'max-h-[16rem] min-h-[8.5rem] flex-1 grid-rows-1' : ''}`} style={{ animation: `brkFadeUp 500ms ${EASE} both` }}>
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
                  className={`relative flex ${compact ? '' : 'aspect-[4/5]'} flex-col items-center justify-center border px-2 transition-[border-color,background-color,opacity] duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
                    picked ? 'border-lux-champagne bg-lux-oxblood' : 'border-lux-line-soft enabled:hover:border-lux-line'
                  }`}
                  style={{ opacity: mine !== null && !picked && !theyPicked ? 0.45 : 1 }}
                >
                  <span className="pointer-events-none absolute inset-2 border border-lux-line-soft" aria-hidden="true" />
                  <span className="font-lux-label text-[11px] text-lux-taupe">{i === 0 ? 'This' : 'That'}</span>
                  <span className={`mt-3 font-lux-display text-[1.9rem] italic leading-none ${picked ? 'text-lux-champagne' : 'text-lux-ivory'}`}>{label}</span>
                  <span className={`${compact ? 'mt-2.5' : 'mt-4'} flex min-h-[22px] flex-wrap justify-center gap-1.5`}>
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
          <div className={compact ? 'flex h-14 shrink-0 items-center justify-center gap-4 text-center' : 'mt-6 flex min-h-[40px] flex-col items-center gap-4 text-center'}>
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
