/**
 * Call: where Start matching leads. Full-screen (no top nav) on purpose: a call should feel like
 * stepping into a booth.
 *
 * Phases
 *  1. searching: a stack of people cards shuffles (front card to the back, next one forward).
 *  2. matched:   the stack stops on the match and highlights it.
 *  3. live:      the live call (videos + Playground) comes into focus out of a blur while
 *               the search screen blurs away behind it.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, SkipForward } from 'lucide-react';
import { zoneFor, lightColor } from '../vibe/VibeKnob';
import { CardStack, PEOPLE, Person } from './CardStack';
import { FluidGlow } from './FluidGlow';
import { LiveCall } from './LiveCall';

const SHUFFLE_MS = 2200;
const MATCH_HOLD_MS = 1700; // how long the "match" state shows before the call opens
const REVEAL_MS = 1000; // the blur from search into the call

/** The question we ask the room, per mood. */
const QUERY: Record<string, string> = {
  cobalt: 'Who else is running on low battery tonight?',
  lime: 'Who’s up for easy laughs and zero agenda?',
  cherry: 'Who’s bringing the hot takes tonight?',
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
  const color = lightColor(vibe / 100);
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
          className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-brk-bg-ink px-6 py-20 font-body text-brk-text-cream"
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

          <FluidGlow color={color} />

          <button
            type="button"
            onClick={onLeave}
            className="absolute left-4 top-4 z-10 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 text-sm text-brk-text-smoke backdrop-blur-md transition-colors hover:text-brk-text-cream sm:left-6 sm:top-6"
          >
            <ArrowLeft size={16} /> Leave
          </button>

          {/* TODO: temporary shortcut while designing; remove once matching is real. */}
          {searching && (
            <button
              type="button"
              onClick={() => setPhase('matched')}
              className="absolute right-4 top-4 z-10 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 text-sm text-brk-text-smoke backdrop-blur-md transition-colors hover:text-brk-text-cream sm:right-6 sm:top-6"
            >
              Skip to call <SkipForward size={16} />
            </button>
          )}

          {/* Background is solid from the first frame (Home fades to the same colour); only the content eases in. */}
          <div
            className="relative flex w-full flex-col items-center"
          >
            <div className="w-full animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]">
              <CardStack step={step} matched={!searching} color={color} />
            </div>

            <div aria-live="polite" className="flex max-w-md flex-col items-center">
              <h1
                key={searching ? 'searching' : 'matched'}
                className="mt-12 text-balance text-center font-display text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.25rem]"
                style={{ animation: 'brkTextSwap 600ms cubic-bezier(0.22,1,0.36,1) both' }}
              >
                {searching ? (
                  QUERY[zone.color] ?? QUERY.lime
                ) : (
                  <>
                    <span style={{ color }}>{front.name}</span> is on your frequency
                  </>
                )}
              </h1>
              <p
                key={searching ? 'sub-searching' : 'sub-matched'}
                className="mt-3 text-center text-[15px] text-brk-text-smoke"
                style={{ animation: 'brkTextSwap 600ms cubic-bezier(0.22,1,0.36,1) 120ms both' }}
              >
                {searching ? (
                  <span className="brk-dots">{zone.label} · shuffling through the lounge</span>
                ) : (
                  <span className="brk-dots">Connecting you now</span>
                )}
              </p>
            </div>
          </div>
        </main>
      )}

      {/* Live call. While blurring in it sits fixed on top of the search screen. */}
      {live && match && (
        <main
          ref={liveRef}
          className={`${revealing ? 'fixed inset-0 z-40 overflow-hidden' : 'min-h-dvh'} bg-brk-bg-ink font-body text-brk-text-cream`}
        >
          <LiveCall person={match} remoteRef={remoteRef} entering={revealing} onSkip={nextPerson} onEnd={onLeave} />
        </main>
      )}
    </>
  );
};
