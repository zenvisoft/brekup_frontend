/**
 * Keep in Touch (PRD 6.2): the 5-second silent choice when a call ends. Each person privately picks
 * Keep in touch or Move on; only a mutual yes adds you to each other's Platonic Rolodex. No answer
 * means move on, and nobody learns what the other picked.
 *
 * Shown in a Popup over the ended call. Picking Keep switches straight to the result view with a
 * loader (their card face down, a beating heart) until the other person taps too; a mutual yes flips
 * their card over; if they picked Move on, their card flips over greyed out with a broken heart. Both
 * results offer the same next steps; after a breakup either one goes via the Breakup Certificate. Picking Move on, letting the clock run out, Escape or a click outside all resolve
 * as "no".
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { BookmarkPlus, DoorOpen, Hand, Heart, HeartCrack, Lock, PhoneOff, Shuffle, X } from 'lucide-react';
import { Button } from '../onboarding/components/ui';
import { Popup } from './Popup';
import { NEO_CSS } from './neo';
import { PINK } from './Playground';

const COBALT = 'var(--brk-cobalt-400)';
const INK = 'var(--brk-bg-ink)';
const CREAM = '#FFF6E8';
const WINDOW = 5; // seconds
// TODO: temporarily paused while the popup is being designed. Set to false to bring the 5-second clock back.
const TIMER_PAUSED = true;

const duration = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export interface KeepInTouchProps {
  open: boolean;
  partner: string;
  /** Call length in seconds. */
  seconds: number;
  /**
   * No match: the parent shows the Breakup Certificate. Called bare when you picked Move on (or ran out the clock), and with
   * where you were heading when you hit a button on the breakup result, so closing the certificate can take you there.
   */
  onMoveOn: (go?: 'next' | 'end') => void;
  /** From the match result: meet someone new (`next`) or head back to the lounge (`end`). */
  onContinue: (go: 'next' | 'end') => void;
  /** Photos for the match screen's avatar cards (initials stand in when missing). */
  partnerPhoto?: string;
  youPhoto?: string;
  /** Where Escape or a click outside goes from a result: how the call was ended. */
  then?: 'next' | 'end';
  /** Temporary: close the popup and go back to the call without deciding. */
  onDismiss?: () => void;
}

const KIT_CSS = `
  @keyframes brkKitBob { 0%, 100% { transform: translateY(0) rotate(0) } 50% { transform: translateY(-8px) rotate(2deg) } }
  @keyframes brkKitBeat { 0%, 100% { transform: translate(-50%, -50%) rotate(-8deg) scale(1) } 15% { transform: translate(-50%, -50%) rotate(-8deg) scale(1.18) } 30% { transform: translate(-50%, -50%) rotate(-8deg) scale(0.96) } 45% { transform: translate(-50%, -50%) rotate(-8deg) scale(1.1) } }
  @keyframes brkKitPop { 0% { transform: translate(-50%, -50%) rotate(-8deg) scale(0.4) } 60% { transform: translate(-50%, -50%) rotate(-8deg) scale(1.35) } 100% { transform: translate(-50%, -50%) rotate(-8deg) scale(1) } }
  @keyframes brkKitQ { 0%, 100% { transform: rotate(-10deg) } 50% { transform: rotate(10deg) } }
  @keyframes brkKitSpin { to { transform: rotate(360deg) } }
  @keyframes brkKitDot { 0%, 80%, 100% { opacity: 0.25 } 40% { opacity: 1 } }
  @keyframes brkKitUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
  .brk-kit-bob { animation: brkKitBob 1.6s ease-in-out infinite }
  .brk-kit-q { display: inline-block; animation: brkKitQ 1.2s ease-in-out infinite }
  .brk-kit-beat { animation: brkKitBeat 1.1s ease-in-out infinite }
  .brk-kit-pop { animation: brkKitPop 520ms cubic-bezier(0.34,1.56,0.64,1) 350ms both }
  .brk-kit-spin { animation: brkKitSpin 3s linear infinite }
  .brk-kit-dot { animation: brkKitDot 1.2s ease-in-out infinite }
  .brk-kit-up { animation: brkKitUp 450ms cubic-bezier(0.22,1,0.36,1) both }
  @media (prefers-reduced-motion: reduce) { .brk-kit-bob, .brk-kit-q, .brk-kit-beat, .brk-kit-pop, .brk-kit-spin, .brk-kit-dot, .brk-kit-up { animation: none } }
`;

/** One tilted polaroid-style avatar card. Face down (a "?" back, gently bobbing) while `hidden`; flips over when revealed. */
const AvatarCard: React.FC<{ name: string; photo?: string; pop: string; tilt: number; hidden?: boolean; faded?: boolean }> = ({
  name,
  photo,
  pop,
  tilt,
  hidden = false,
  faded = false,
}) => {
  const [ok, setOk] = useState(Boolean(photo));
  const shell = 'rounded-2xl border-[3px] p-2 pb-2.5 [backface-visibility:hidden]';
  const look = { borderColor: INK, background: CREAM, color: INK, boxShadow: `6px 6px 0 0 ${pop}` };
  return (
    <div className="w-[120px] shrink-0 [perspective:900px] sm:w-[140px]" style={{ transform: `rotate(${tilt}deg)` }}>
      <div className={hidden ? 'brk-kit-bob' : ''}>
        <div
          className="relative [transform-style:preserve-3d]"
          style={{ transform: hidden ? 'rotateY(180deg)' : 'none', transition: 'transform 700ms cubic-bezier(0.34,1.56,0.64,1)' }}
        >
          {/* Front: photo + name */}
          <figure className={shell} style={{ ...look, filter: faded ? 'grayscale(1) brightness(0.85)' : undefined, transition: 'filter 600ms ease' }}>
            <div className="aspect-square overflow-hidden rounded-xl border-[3px]" style={{ borderColor: INK }}>
              {ok ? (
                <img src={photo} alt="" className="h-full w-full object-cover" onError={() => setOk(false)} />
              ) : (
                <div
                  className="grid h-full w-full place-items-center font-display text-3xl font-black text-white"
                  style={{ background: `linear-gradient(135deg, ${PINK}, ${COBALT})` }}
                >
                  {name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <figcaption className="mt-2 truncate text-center font-display text-[15px] font-black">{name}</figcaption>
          </figure>
          {/* Back: still deciding */}
          <div className={`${shell} absolute inset-0 flex flex-col`} style={{ ...look, transform: 'rotateY(180deg)' }}>
            <div
              className="grid flex-1 place-items-center rounded-xl border-[3px] font-display text-5xl font-black text-white"
              style={{ borderColor: INK, background: `repeating-linear-gradient(135deg, ${PINK} 0 12px, color-mix(in oklab, ${PINK} 78%, #000) 12px 24px)` }}
            >
              <span className="brk-kit-q">?</span>
            </div>
            <div className="mt-2 truncate text-center font-display text-[15px] font-black">{name}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** deciding → (Keep) waiting for them → matched, or brokeup if they picked Move on. Your own Move on leaves via onMoveOn. */
type Phase = 'deciding' | 'waiting' | 'matched' | 'brokeup';

/** Draining ring with the seconds left in the middle. */
const Countdown: React.FC<{ left: number; running: boolean }> = ({ left, running }) => {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-20 w-20 shrink-0 place-items-center" role="timer" aria-label={`${left} seconds left`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={PINK}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ strokeDashoffset: running ? c : 0, transition: running ? `stroke-dashoffset ${WINDOW}s linear` : 'none' }}
        />
      </svg>
      <span className="font-display text-3xl font-black tabular-nums">{left}</span>
    </div>
  );
};

/** A big cream neobrutal choice card. */
const Choice: React.FC<{ icon: React.ElementType; title: string; note: string; pop: string; fill?: string; onClick: () => void }> = ({
  icon: Icon,
  title,
  note,
  pop,
  fill = CREAM,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="brk-neo brk-neo-press flex flex-col items-start gap-4 rounded-3xl border-[3px] p-6 text-left sm:p-7"
    style={{ borderColor: INK, background: fill, color: INK, ['--pop' as string]: pop } as React.CSSProperties}
  >
    <span className="grid h-14 w-14 place-items-center rounded-2xl border-[3px] text-white" style={{ borderColor: INK, background: pop }}>
      <Icon size={24} strokeWidth={2.75} />
    </span>
    <span className="font-display text-2xl font-black leading-tight sm:text-[1.7rem]">{title}</span>
    <span className="text-[14px] font-semibold leading-snug opacity-70">{note}</span>
  </button>
);

export const KeepInTouch: React.FC<KeepInTouchProps> = ({ open, partner, seconds, onMoveOn, onContinue, onDismiss, partnerPhoto, youPhoto, then = 'next' }) => {
  const titleId = useId();
  const descId = useId();
  const [phase, setPhase] = useState<Phase>('deciding');
  const [left, setLeft] = useState(WINDOW);
  const [running, setRunning] = useState(false);
  // The parent re-renders every second (call clock), so keep the latest callback in a ref; timers then don't reset.
  const moveOn = useRef(onMoveOn);
  moveOn.current = onMoveOn;

  // Fresh clock each time it opens.
  useEffect(() => {
    if (!open) return;
    setPhase('deciding');
    setLeft(WINDOW);
    setRunning(false);
    if (TIMER_PAUSED) return;
    const start = requestAnimationFrame(() => requestAnimationFrame(() => setRunning(true)));
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => {
      cancelAnimationFrame(start);
      window.clearInterval(id);
    };
  }, [open]);

  // Clock ran out: undecided means move on, and so does still waiting on them (they never answered).
  useEffect(() => {
    if (!open || left > 0 || phase === 'matched' || phase === 'brokeup') return;
    moveOn.current();
  }, [left, open, phase]);

  const keep = () => setPhase('waiting'); // TODO(backend): POST the private choice.

  // Waiting on them: the loader stays up until they tap too.
  // TODO(backend): listen for the other person's choice; mocked as a coin flip after a short think.
  useEffect(() => {
    if (!open || phase !== 'waiting') return;
    const id = window.setTimeout(() => {
      setPhase(Math.random() < 0.5 ? 'matched' : 'brokeup');
    }, 1800 + Math.random() * 1400);
    return () => window.clearTimeout(id);
  }, [open, phase]);

  return (
    <Popup open={open} onClose={phase === 'matched' ? () => onContinue(then) : phase === 'brokeup' ? () => onMoveOn(then) : () => onMoveOn()} labelledBy={titleId} describedBy={descId} width={860} className="p-7 sm:p-12">
      <style>{NEO_CSS + KIT_CSS}</style>

      {/* TODO: temporary close button, until the flow settles. */}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-brk-text-smoke transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-brk-text-cream"
        >
          <X size={18} />
        </button>
      )}

      {phase !== 'deciding' ? (
        <div className="flex flex-col items-center py-4 text-center">
          {/* You + them, side by side. Their card stays face down until they choose. */}
          <div className="relative flex items-center justify-center" aria-hidden="true">
            <AvatarCard name="You" photo={youPhoto} pop={COBALT} tilt={-7} />
            <div className="-ml-4">
              <AvatarCard name={partner} photo={partnerPhoto} pop={PINK} tilt={6} hidden={phase === 'waiting'} faded={phase === 'brokeup'} />
            </div>
            {phase === 'waiting' && (
              <span className="pointer-events-none absolute left-1/2 top-1/2 -ml-9 -mt-9 h-[72px] w-[72px]">
                <span className="brk-kit-spin block h-full w-full rounded-full border-[3px] border-dashed border-white/80" />
              </span>
            )}
            <span
              key={phase}
              className={`absolute left-1/2 top-1/2 grid h-12 w-12 place-items-center rounded-full border-[3px] text-white ${phase === 'waiting' ? 'brk-kit-beat' : 'brk-kit-pop'}`}
              style={{ borderColor: INK, background: phase === 'brokeup' ? COBALT : PINK, boxShadow: `3px 3px 0 0 ${INK}`, transform: 'translate(-50%, -50%) rotate(-8deg)' }}
            >
              {phase === 'brokeup' ? <HeartCrack size={20} strokeWidth={3} /> : <Heart size={20} strokeWidth={3} fill="currentColor" />}
            </span>
          </div>

          {phase === 'waiting' ? (
            <div key="waiting" className="flex flex-col items-center" aria-live="polite">
              <h2 id={titleId} className="mt-10 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.4rem]">
                Your vote’s in.
                <br />
                <span style={{ color: PINK }}>
                  Waiting on {partner}
                  <span className="brk-kit-dot">.</span>
                  <span className="brk-kit-dot" style={{ animationDelay: '150ms' }}>
                    .
                  </span>
                  <span className="brk-kit-dot" style={{ animationDelay: '300ms' }}>
                    .
                  </span>
                </span>
              </h2>
              <p id={descId} className="mt-4 max-w-sm text-[15px] leading-relaxed text-brk-text-smoke">
                Sealed and secret. If they tap Keep too, you land in each other’s Rolodex.
              </p>
              {/* Same height as the buttons below, so nothing jumps on reveal */}
              <p className="mt-9 flex h-14 items-center gap-2 text-xs text-brk-text-smoke">
                <Lock size={12} /> Nobody finds out who picked what.
              </p>
            </div>
          ) : (
            <div key={phase} className="flex w-full flex-col items-center" aria-live="polite">
              {phase === 'matched' ? (
                <>
                  <h2 id={titleId} className="brk-kit-up mt-10 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.4rem]">
                    It’s mutual.
                    <br />
                    <span style={{ color: PINK }}>{partner} is in your Rolodex.</span>
                  </h2>
                  <p id={descId} className="brk-kit-up mt-4 max-w-sm text-[15px] leading-relaxed text-brk-text-smoke" style={{ animationDelay: '80ms' }}>
                    Trade memes and leave notes there. Still no DMs, still no names. Just vibes, on file.
                  </p>
                </>
              ) : (
                <>
                  <h2 id={titleId} className="brk-kit-up mt-10 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.4rem]">
                    Plot twist.
                    <br />
                    <span style={{ color: PINK }}>You two broke up.</span>
                  </h2>
                  <p id={descId} className="brk-kit-up mt-4 max-w-sm text-[15px] leading-relaxed text-brk-text-smoke" style={{ animationDelay: '80ms' }}>
                    {partner} chose the open road. Their loss, honestly. Plenty more strangers where they came from.
                  </p>
                </>
              )}
              <div className="brk-kit-up mt-9 flex w-full max-w-lg flex-col gap-3 sm:flex-row" style={{ animationDelay: '160ms' }}>
                <Button onClick={() => (phase === 'brokeup' ? onMoveOn('next') : onContinue('next'))} icon={<Shuffle size={18} />} arrow={false}>
                  Find another table
                </Button>
                <Button variant="secondary" onClick={() => (phase === 'brokeup' ? onMoveOn('end') : onContinue('end'))} icon={<DoorOpen size={18} />} arrow={false}>
                  Back to lounge
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={`flex items-start justify-between gap-4 ${onDismiss ? 'pr-12' : ''}`}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-brk-text-smoke">
              <PhoneOff size={13} /> Call ended · {duration(seconds)}
            </span>
            <Countdown left={left} running={running} />
          </div>

          <h2 id={titleId} className="-mt-2 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.8rem]">
            Same table,
            <br />
            <span style={{ color: PINK }}>another time?</span>
          </h2>
          <p id={descId} className="mt-5 max-w-lg text-[17px] leading-relaxed text-brk-text-smoke">
            Keep {partner} in your orbit? You only land in each other’s Rolodex if you <b className="text-brk-text-cream">both</b> say yes.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            <Choice icon={BookmarkPlus} title="Keep in touch" note="Swap memes and notes in your Rolodex. No free-form DMs." pop={PINK} onClick={keep} />
            <Choice icon={Hand} title="Move on" note="Grab a breakup certificate and meet someone new." pop={COBALT} onClick={() => onMoveOn()} />
          </div>

          <p className="mt-7 flex items-center justify-center gap-2 text-xs text-brk-text-smoke">
            <Lock size={12} /> Your choice is private. No answer means move on.
          </p>
        </>
      )}
    </Popup>
  );
};
