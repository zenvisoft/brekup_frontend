/**
 * Call: where Start matching leads. Full-screen (no top nav) on purpose: a call should feel like
 * stepping into a booth.
 *
 * Phases
 * The search and match phases use the luxury theme (onyx, champagne hairlines, Playfair headlines);
 * the live call still uses the older look until it is redesigned.
 *
 *  1. searching: a stack of people cards shuffles (front card to the back, next one forward).
 *  2. matched:   the stack stops on the match and highlights it.
 *  3. live:      the live call (videos + Playground) comes into focus out of a blur while
 *               the search screen blurs away behind it.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { zoneFor, luxLightColor } from '../vibe/VibeKnob';
import { Accent, Eyebrow } from '../onboarding/components/lux';
import { CardStack, PEOPLE, Person } from './CardStack';
import { FluidGlow } from './FluidGlow';
import { LiveCall } from './LiveCall';

const SHUFFLE_MS = 2400;
const MATCH_HOLD_MS = 1700; // how long the "match" state shows before the call opens
const REVEAL_MS = 1000; // the blur from search into the call

/** The question we ask the room, per mood. */
const QUERY: Record<string, [string, string, string]> = {
  // [before, accent, after]: the accent renders as a champagne serif italic.
  cobalt: ['Who else is on ', 'low battery', ' tonight?'],
  lime: ['Who’s up for ', 'easy laughs', ' and zero agenda?'],
  cherry: ['Who’s bringing the ', 'hot takes', ' tonight?'],
};

type Phase = 'searching' | 'matched' | 'live';

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export interface CallPageProps {
  /** Knob value (0–100) the member started matching with. */
  vibe: number;
  onLeave: () => void;
}

export const CallPage: React.FC<CallPageProps> = ({ vibe, onLeave }) => {
  const zone = zoneFor(vibe);
  const color = luxLightColor(vibe / 100);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>('searching');
  const [round, setRound] = useState(0); // bumps on "next person" to restart the search
  const [match, setMatch] = useState<Person | null>(null);
  // True while the call blurs into view over the search screen.
  const [revealing, setRevealing] = useState(false);

  const remoteRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLElement>(null);

  const front = PEOPLE[((step % PEOPLE.length) + PEOPLE.length) % PEOPLE.length];
  const searching = phase === 'searching';

  // Shuffle in a fixed order while searching.
  useEffect(() => {
    if (!searching) return;
    const id = window.setInterval(() => setStep((s) => s + 1), SHUFFLE_MS);
    return () => window.clearInterval(id);
  }, [searching]);

  // TODO(backend): join the matching queue with { vibe }; put the real match at the front of the
  // deck. For now a "match" lands after a few shuffles, just after a card has settled at the front.
  useEffect(() => {
    const shuffles = 4 + Math.floor(Math.random() * 3);
    const id = window.setTimeout(() => setPhase((p) => (p === 'searching' ? 'matched' : p)), shuffles * SHUFFLE_MS + 1100);
    return () => window.clearTimeout(id);
  }, [round]);

  // Hold the match for a moment, then open the call out of their card.
  useEffect(() => {
    if (phase !== 'matched') return;
    setMatch(front);
    const id = window.setTimeout(() => {
      if (!prefersReducedMotion()) setRevealing(true);
      setPhase('live');
    }, MATCH_HOLD_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Blur into the call: it fades in from a soft, slightly oversized blur until it is sharp.
  useLayoutEffect(() => {
    const el = liveRef.current;
    if (!revealing || !el) return;
    const anim = el.animate(
      [
        { opacity: 0, filter: 'blur(28px) saturate(1.4)', transform: 'scale(1.06)' },
        { opacity: 1, offset: 0.55 },
        { opacity: 1, filter: 'blur(0px) saturate(1)', transform: 'none' },
      ],
      { duration: REVEAL_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
    );
    anim.onfinish = () => setRevealing(false);
    return () => anim.cancel();
  }, [revealing]);

  const nextPerson = () => {
    setRevealing(false);
    setMatch(null);
    setStep((s) => s + 1);
    setPhase('searching');
    setRound((r) => r + 1);
  };

  const live = phase === 'live' && match !== null;

  return (
    <>
      {/* Search screen. Stays mounted under the call while it blurs in, dissolving into the blur. */}
      {(!live || revealing) && (
        <main
          className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-lux-onyx px-6 py-24 font-lux-body text-lux-ivory antialiased"
          style={
            revealing
              ? {
                  opacity: 0,
                  transform: 'scale(1.04)',
                  filter: 'blur(24px)',
                  transition: `opacity ${REVEAL_MS}ms ease, transform ${REVEAL_MS}ms cubic-bezier(0.22,1,0.36,1), filter ${REVEAL_MS * 0.6}ms ease`,
                }
              : undefined
          }
        >
          <style>{`
            @keyframes brkCallIn { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
            @keyframes brkTextSwap { from { opacity: 0; transform: translateY(8px); filter: blur(4px) } to { opacity: 1; transform: none; filter: none } }
            @keyframes brkDots { 0%, 20% { content: '' } 40% { content: '.' } 60% { content: '..' } 80%, 100% { content: '...' } }
            .brk-dots::after { content: '...'; animation: brkDots 1.4s steps(1) infinite; display: inline-block; width: 1.2em; text-align: left }
            @media (prefers-reduced-motion: reduce) { .brk-dots::after { animation: none } }
          `}</style>

          <FluidGlow color={color} lux />

          <button
            type="button"
            onClick={onLeave}
            className="absolute left-5 top-5 z-10 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:left-8 sm:top-7"
          >
            <ArrowLeft size={16} strokeWidth={1.5} /> Leave
          </button>

          {/* TODO: temporary shortcut while designing; remove once matching is real. */}
          {searching && (
            <button
              type="button"
              onClick={() => setPhase('matched')}
              className="absolute right-5 top-5 z-10 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:right-8 sm:top-7"
            >
              Skip to call <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          )}

          {/* Background is solid from the first frame (Home fades to the same colour); only the content eases in. */}
          <div
            className="relative flex w-full flex-col items-center"
          >
            <div className="w-full animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]">
              <CardStack step={step} matched={!searching} color={color} />
            </div>

            <div aria-live="polite" className="flex max-w-xl flex-col items-center">
              <div
                key={searching ? 'eyebrow-searching' : 'eyebrow-matched'}
                className="mt-16"
                style={{ animation: 'brkTextSwap 600ms cubic-bezier(0.22,1,0.36,1) both' }}
              >
                <Eyebrow centered>
                  <span className="brk-dots">{searching ? `${zone.label} · searching the lounge` : 'Connecting you now'}</span>
                </Eyebrow>
              </div>
              <h1
                key={searching ? 'searching' : 'matched'}
                className="mt-5 text-balance text-center font-lux-display text-[2rem] uppercase leading-[0.98] tracking-[-0.035em] sm:text-[2.9rem]"
                style={{ animation: 'brkTextSwap 700ms cubic-bezier(0.22,1,0.36,1) 100ms both' }}
              >
                {searching ? (
                  (() => {
                    const [before, accent, after] = QUERY[zone.color] ?? QUERY.lime;
                    return (
                      <>
                        {before}
                        <Accent>{accent}</Accent>
                        {after}
                      </>
                    );
                  })()
                ) : (
                  <>
                    <Accent>{front.name}</Accent> is on your frequency
                  </>
                )}
              </h1>
            </div>
          </div>
        </main>
      )}

      {/* Live call. While blurring in it sits fixed on top of the search screen. */}
      {live && match && (
        <main
          ref={liveRef}
          className={`${revealing ? 'fixed inset-0 z-40 overflow-hidden' : 'min-h-dvh'} bg-lux-onyx font-lux-body text-lux-ivory`}
        >
          <LiveCall person={match} remoteRef={remoteRef} entering={revealing} onSkip={nextPerson} onEnd={onLeave} />
        </main>
      )}
    </>
  );
};
