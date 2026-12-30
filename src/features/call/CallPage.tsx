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
import { showError } from '../../components/common/ErrorToast';
import { http } from '../../services/api';
import { CallEnded, CallSession, createSession, listen, socket } from '../../services/realtime';
import { useSession } from '../../services/session';
import type { DebatePrompt } from '../../types';
import { Embers } from '../../components/common/Embers';
import { CardStack } from './CardStack';
import { MatchBurst, SearchRings } from './SearchFx';
import { createPreviewSession } from './previewSession';
import { FluidGlow } from './FluidGlow';
import { LiveCall } from './LiveCall';
import { safetyChecker } from './safety/checker';

const SHUFFLE_MS = 2400;
const CHECK_MS = 5000; // how often to make sure we are still in the queue
const MATCH_HOLD_MS = 1700; // how long the "match" state shows before the call opens
const REVEAL_MS = 1000; // the blur from search into the call

/** The question we ask the room, per mood. */
const QUERY: Record<string, [string, string, string]> = {
  // [before, accent, after]: the accent renders as a champagne serif italic.
  cobalt: ['Who else is on ', 'low battery', ' tonight?'],
  lime: ['Who’s up for ', 'easy laughs', ' and zero agenda?'],
  cherry: ['Who’s bringing the ', 'hot takes', ' tonight?'],
};

/** What we are "doing" while the cards shuffle. */
const HUNTING = ['Tuning in to the room…', 'Checking who’s awake…', 'Skipping the ones who say “I’m an open book”…', 'Finding a language you share…', 'Warming up the three minutes…'];

const IS_DEV = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);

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
  const [session, setSession] = useState<CallSession | null>(null);
  const { refresh, online } = useSession();
  // Why we can't search (e.g. out of matches), and whether it has been a while.
  const [problem, setProblem] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const stuck = useRef(false); // searching again won't help (out of matches)
  const leaving = useRef(false); // reporting: the call ending must not start a new search
  // True while the call blurs into view over the search screen.
  const [revealing, setRevealing] = useState(false);

  const remoteRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLElement>(null);

  const match = session && { name: session.partner.handle, tag: `${session.partner.vibe} · ${session.partner.language}` };
  const searching = phase === 'searching';

  // Shuffle in a fixed order while searching.
  useEffect(() => {
    if (!searching || problem) return;
    const id = window.setInterval(() => setStep((s) => s + 1), SHUFFLE_MS);
    return () => window.clearInterval(id);
  }, [searching, problem]);

  // Join the queue with the chosen vibe. The backend answers with 'match:found' (vibe and language only).
  useEffect(() => {
    let found = false;
    let stopped = false;
    const join = () => {
      if (found) return;
      socket.emit('queue:join', { vibe }, (res: { ok: boolean; error?: string }) => {
        stuck.current = !res.ok;
        if (res.ok) return setProblem(null);
        const none = res.error === 'no-matches-left';
        const why = none ? 'That was your last match for today. The deck refills at midnight.' : 'We couldn’t start the search. Go back and try again.';
        setProblem(why); // stays on the page, so it still explains itself once the toast is gone
        showError(why, { title: none ? 'No matches left' : 'Search didn’t start', action: { label: 'Back to Home', run: onLeave } });
      });
    };
    const off = [
      listen('connect', join), // also after a dropped connection
      listen('match:found', (m) => {
        found = true;
        setSession(createSession(m));
        setPhase('matched');
        navigator.vibrate?.([30, 50, 60]);
      }),
    ];
    setSlow(false);
    const late = window.setTimeout(() => setSlow(true), 15_000);
    if (socket.connected) join();
    // The backend looks for someone every second for as long as we are in its queue. Make sure we still are.
    const check = window.setInterval(() => {
      if (found || !socket.connected || stuck.current) return;
      socket.emit('queue:check', ({ waiting }: { waiting: boolean }) => {
        if (!waiting && !stopped) join();
      });
    }, CHECK_MS);
    return () => {
      off.forEach((f) => f());
      stopped = true;
      window.clearTimeout(late);
      window.clearInterval(check);
      if (!found) socket.emit('queue:leave');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  // For as long as this call is ours: reconnect to it, notice if it falls through, and hang up on the way out.
  useEffect(() => {
    if (!session) return;
    const off = [
      listen('connect', () => session.send('call:resume')),
      session.on('call:ended', (e: CallEnded) => {
        if (!e.decide && !leaving.current) nextPerson();
      }),
    ];
    return () => {
      off.forEach((f) => f());
      session.send('call:end', { skip: true }); // ignored if the call is already over
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Load the nudity check while they wait, so it is ready when the call opens.
  useEffect(() => void safetyChecker(), []);

  // Matches left, stats and Rolodex changed while we were here.
  useEffect(() => () => void refresh().catch(() => {}), [refresh]);

  /** Development only: see the call screens without a second member. */
  const preview = async () => {
    const debates = await http.get<DebatePrompt[]>('/debates').catch(() => []);
    if (!debates.length) return showError('The backend isn’t answering, so there is nothing to preview.');
    socket.emit('queue:leave');
    setSession(createPreviewSession(debates));
    setPhase('matched');
  };

  const report = async (r: { reason: string; context: string }) => {
    leaving.current = true;
    try {
      await http.post('/reports', { callId: session!.callId, ...r });
    } catch (e) {
      leaving.current = false;
      throw e;
    }
    onLeave();
  };

  // Hold the match for a moment, then open the call out of their card.
  useEffect(() => {
    if (phase !== 'matched') return;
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
    setSession(null);
    setStep((s) => s + 1);
    setPhase('searching');
    setRound((r) => r + 1);
  };

  const live = phase === 'live' && session !== null;

  return (
    <>
      {/* Search screen. Stays mounted under the call while it blurs in, dissolving into the blur. */}
      {(!live || revealing) && (
        <main
          className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-lux-onyx px-6 py-24 max-sm:pb-6 max-sm:pt-[72px] font-lux-body text-lux-ivory antialiased"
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
          <Embers count={34} lively={searching && !problem} />

          <button
            type="button"
            onClick={onLeave}
            className="absolute left-5 top-5 z-10 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:left-8 sm:top-7"
          >
            <ArrowLeft size={16} strokeWidth={1.5} /> Leave
          </button>

          {IS_DEV && searching && (
            <button
              type="button"
              onClick={preview}
              className="absolute right-5 top-5 z-10 flex h-11 items-center gap-2 font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:right-8 sm:top-7"
            >
              Dev · preview call <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          )}

          {/* Background is solid from the first frame (Home fades to the same colour); only the content eases in. */}
          <div
            className="relative flex w-full flex-col items-center"
          >
            <div className="w-full animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]">
              <div className="relative">
                {searching && !problem && <SearchRings color={color} />}
                <CardStack step={step} match={match} color={color} />
                {!searching && <MatchBurst />}
              </div>
            </div>

            <div aria-live="polite" className="flex max-w-xl flex-col items-center">
              <div
                key={searching ? 'eyebrow-searching' : 'eyebrow-matched'}
                className="mt-7 sm:mt-16"
                style={{ animation: 'brkTextSwap 600ms cubic-bezier(0.22,1,0.36,1) both' }}
              >
                <Eyebrow centered>
                  <span className="brk-dots whitespace-nowrap">
                    {problem ? 'Not tonight' : searching ? <>{zone.label} · searching<span className="max-sm:hidden"> the lounge</span></> : 'Connecting you now'}
                  </span>
                </Eyebrow>
              </div>
              <h1
                key={searching ? 'searching' : 'matched'}
                className="mt-3 text-balance text-center lux-heading max-sm:!text-[min(6.4vw,1.75rem)] sm:mt-5"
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
                    <Accent>{match?.name}</Accent> is on your frequency
                  </>
                )}
              </h1>
              {searching && !problem && !slow && online !== 1 && (
                <p key={step} className="lux-rise mt-3 text-center text-[14px] text-lux-taupe sm:mt-5">
                  {HUNTING[step % HUNTING.length]}
                </p>
              )}
              {searching && (problem || slow || online === 1) && (
                <p className="mt-3 max-w-sm text-balance text-center text-[13px] leading-relaxed text-lux-taupe sm:mt-5 sm:text-[14px]">
                  {problem ?? (online === 1 ? 'You’re the only one in the lounge right now. Your call starts as soon as another member joins and taps Start matching.' : 'Quiet in here right now. We’ll keep looking for as long as you stay.')}
                </p>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Live call. While blurring in it sits fixed on top of the search screen. */}
      {live && session && (
        <main
          ref={liveRef}
          className={`${revealing ? 'fixed inset-0 z-40 overflow-hidden' : 'min-h-dvh'} bg-lux-onyx font-lux-body text-lux-ivory`}
        >
          <LiveCall key={session.callId} session={session} remoteRef={remoteRef} entering={revealing} onSkip={nextPerson} onEnd={onLeave} onReport={report} />
        </main>
      )}
    </>
  );
};
