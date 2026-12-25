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
 *
 * Luxury theme: framed portrait cards, a champagne diamond emblem between them, hairline choice cards.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { BookmarkPlus, DoorOpen, Hand, Heart, HeartCrack, Lock, PhoneOff, Shuffle, X } from 'lucide-react';
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';
import { Popup } from './Popup';
import type { CallSession } from '../../services/realtime';

const duration = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export interface KeepInTouchProps {
  open: boolean;
  session: CallSession;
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
}

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

const KIT_CSS = `
  @keyframes luxKitFloat { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
  @keyframes luxKitBreathe { 0%, 100% { transform: translate(-50%, -50%) rotate(45deg) scale(1) } 50% { transform: translate(-50%, -50%) rotate(45deg) scale(1.08) } }
  @keyframes luxKitTurn { to { transform: translate(-50%, -50%) rotate(405deg) } }
  @keyframes luxKitIn { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(0.6) } 100% { opacity: 1; transform: translate(-50%, -50%) rotate(45deg) scale(1) } }
  @keyframes luxKitDot { 0%, 80%, 100% { opacity: 0.25 } 40% { opacity: 1 } }
  @keyframes luxKitUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
  .lux-kit-float { animation: luxKitFloat 3.2s ease-in-out infinite }
  .lux-kit-breathe { animation: luxKitBreathe 2.4s ease-in-out infinite }
  .lux-kit-turn { animation: luxKitTurn 9s linear infinite }
  .lux-kit-in { animation: luxKitIn 700ms ${EASE} 300ms both }
  .lux-kit-dot { animation: luxKitDot 1.4s ease-in-out infinite }
  .lux-kit-up { animation: luxKitUp 600ms ${EASE} both }
  @media (prefers-reduced-motion: reduce) { .lux-kit-float, .lux-kit-breathe, .lux-kit-turn, .lux-kit-in, .lux-kit-dot, .lux-kit-up { animation: none } }
`;

/** A framed portrait card. Face down (a "?" back, gently floating) while `hidden`; turns over when revealed. */
const AvatarCard: React.FC<{ name: string; photo?: string; tilt: number; hidden?: boolean; faded?: boolean }> = ({
  name,
  photo,
  tilt,
  hidden = false,
  faded = false,
}) => {
  const [ok, setOk] = useState(Boolean(photo));
  const shell = 'border border-lux-line bg-lux-surface p-2.5 pb-3 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.9)] [backface-visibility:hidden]';
  return (
    <div className="w-[124px] shrink-0 [perspective:900px] sm:w-[148px]" style={{ transform: `rotate(${tilt}deg)` }}>
      <div className={hidden ? 'lux-kit-float' : ''}>
        <div
          className="relative [transform-style:preserve-3d]"
          style={{ transform: hidden ? 'rotateY(180deg)' : 'none', transition: `transform 900ms ${EASE}` }}
        >
          {/* Front: photo + name */}
          <figure className={shell} style={{ filter: faded ? 'grayscale(1) brightness(0.7)' : undefined, transition: 'filter 700ms ease' }}>
            <div className="relative aspect-[4/5] overflow-hidden">
              {ok ? (
                <img src={photo} alt="" className="h-full w-full object-cover" style={{ filter: 'saturate(0.65) contrast(1.05)' }} onError={() => setOk(false)} />
              ) : (
                <div className="grid h-full w-full place-items-center bg-lux-oxblood font-lux-display text-3xl italic text-lux-champagne">
                  {name.slice(0, 2)}
                </div>
              )}
              <div className="pointer-events-none absolute inset-1.5 border border-lux-line" />
            </div>
            <figcaption className="mt-2.5 truncate text-center font-lux-display text-[17px] italic text-lux-ivory">{name}</figcaption>
          </figure>
          {/* Back: still deciding */}
          <div className={`${shell} absolute inset-0 flex flex-col`} style={{ transform: 'rotateY(180deg)' }}>
            <div className="relative grid flex-1 place-items-center overflow-hidden bg-lux-oxblood">
              <div className="pointer-events-none absolute inset-1.5 border border-lux-line" />
              <div className="pointer-events-none absolute inset-3 border border-lux-line-soft" />
              <div className="pointer-events-none absolute h-[46%] rotate-45 border border-lux-line" style={{ aspectRatio: '1 / 1' }} />
              <span className="relative font-lux-display text-4xl italic text-lux-champagne">?</span>
            </div>
            <div className="mt-2.5 truncate text-center font-lux-display text-[17px] italic text-lux-ivory">{name}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** deciding → (Keep) waiting for them → matched, or brokeup if they picked Move on. Your own Move on leaves via onMoveOn. */
type Phase = 'deciding' | 'waiting' | 'matched' | 'brokeup';

/** Thin draining champagne ring with the seconds left in the middle. */
const Countdown: React.FC<{ left: number; total: number; running: boolean }> = ({ left, total, running }) => {
  const r = 28;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-14 w-14 shrink-0 place-items-center sm:h-20 sm:w-20" role="timer" aria-label={`${left} seconds left`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--lux-line-soft)" strokeWidth="1" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--lux-champagne)"
          strokeWidth="1.5"
          strokeDasharray={c}
          style={{ strokeDashoffset: running ? c : 0, transition: running ? `stroke-dashoffset ${total}s linear` : 'none' }}
        />
      </svg>
      <span className="font-lux-display text-[1.5rem] italic leading-none tabular-nums text-lux-ivory sm:text-[2rem]">{left}</span>
    </div>
  );
};

/**
 * A choice. Phones: a compact row (icon, title and note, arrow) so both choices fit on screen.
 * From sm up: a tall hairline card. `primary` gets the champagne edge.
 */
const Choice: React.FC<{ icon: React.ElementType; title: string; note: string; primary?: boolean; onClick: () => void }> = ({
  icon: Icon,
  title,
  note,
  primary = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`group relative flex items-center gap-4 border p-4 text-left transition-colors duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:flex-col sm:items-start sm:gap-5 sm:p-8 ${
      primary ? "border-lux-champagne bg-[color-mix(in_srgb,var(--lux-oxblood)_55%,transparent)] hover:bg-lux-oxblood sm:bg-transparent" : "border-lux-line-soft hover:border-lux-line hover:bg-lux-surface"
    }`}
  >
    <span aria-hidden="true" className="pointer-events-none absolute inset-2 hidden border border-lux-line-soft sm:block" />
    {/* Icon in a diamond */}
    <span className="relative grid h-11 w-11 shrink-0 place-items-center sm:h-12 sm:w-12">
      <span className={`absolute h-8 w-8 rotate-45 border sm:h-9 sm:w-9 ${primary ? "border-lux-champagne" : "border-lux-taupe"}`} />
      <Icon size={17} strokeWidth={1.5} className={`relative ${primary ? "text-lux-champagne" : "text-lux-taupe"}`} />
    </span>
    <span className="min-w-0 flex-1 sm:flex-none">
      <span className="block font-lux-display text-[1.4rem] italic leading-tight text-lux-ivory sm:text-[2.2rem] sm:leading-none">{title}</span>
      <span className="mt-1 block text-[13px] leading-snug text-lux-taupe sm:mt-5 sm:text-[14px] sm:leading-relaxed">{note}</span>
    </span>
    <span aria-hidden="true" className={`shrink-0 text-lg sm:hidden ${primary ? "text-lux-champagne" : "text-lux-taupe"}`}>→</span>
    <span className={`mt-auto hidden items-center gap-2 font-lux-label text-[12px] sm:flex ${primary ? "text-lux-champagne" : "text-lux-taupe group-hover:text-lux-ivory"}`}>
      Choose
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </span>
  </button>
);
export const KeepInTouch: React.FC<KeepInTouchProps> = ({ open, session, partner, seconds, onMoveOn, onContinue, partnerPhoto, youPhoto, then = 'next' }) => {
  const titleId = useId();
  const descId = useId();
  const [phase, setPhase] = useState<Phase>('deciding');
  const [left, setLeft] = useState(session.keepSeconds);
  const [running, setRunning] = useState(false);
  // The parent re-renders every second (call clock), so keep the latest callback in a ref; timers then don't reset.
  const moveOn = useRef(onMoveOn);
  moveOn.current = onMoveOn;

  // Fresh clock each time it opens.
  useEffect(() => {
    if (!open) return;
    setPhase('deciding');
    setLeft(session.keepSeconds);
    setRunning(false);
    const start = requestAnimationFrame(() => requestAnimationFrame(() => setRunning(true)));
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => {
      cancelAnimationFrame(start);
      window.clearInterval(id);
    };
  }, [open, session.keepSeconds]);

  /** Move on: the backend hears a no (silence counts as one too). */
  const decline = () => {
    session.send('call:choice', { keep: false });
    moveOn.current();
  };

  // Clock ran out while undecided: that means move on.
  useEffect(() => {
    if (!open || left > 0 || phase !== 'deciding') return;
    decline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, open, phase]);

  const keep = () => {
    session.send('call:choice', { keep: true });
    setPhase('waiting');
  };

  // The backend answers once both have chosen, or when their time is up. Only a mutual yes is a match.
  useEffect(() => session.on('call:result', ({ mutual }) => setPhase((p) => (p === 'waiting' ? (mutual ? 'matched' : 'brokeup') : p))), [session]);
  // Safety net if the connection dropped while waiting.
  useEffect(() => {
    if (!open || phase !== 'waiting') return;
    const id = window.setTimeout(() => setPhase('brokeup'), (session.keepSeconds + 8) * 1000);
    return () => window.clearTimeout(id);
  }, [open, phase, session.keepSeconds]);

  return (
    <Popup
      open={open}
      onClose={phase === 'matched' ? () => onContinue(then) : phase === 'brokeup' ? () => onMoveOn(then) : phase === 'deciding' ? decline : () => onMoveOn()}
      labelledBy={titleId}
      describedBy={descId}
      width={860}
      lux
      className="p-6 sm:p-14"
    >
      <style>{KIT_CSS}</style>

      {phase !== 'deciding' ? (
        <div className="flex flex-col items-center py-2 text-center">
          {/* You + them, side by side. Their card stays face down until they choose.
              Phones: extra room on top so the photos clear the close button. */}
          <div className="relative mt-10 flex items-center justify-center sm:mt-0" aria-hidden="true">
            <AvatarCard name="You" photo={youPhoto} tilt={-4} />
            <div className="-ml-3">
              <AvatarCard name={partner} photo={partnerPhoto} tilt={4} hidden={phase === 'waiting'} faded={phase === 'brokeup'} />
            </div>
            {/* Emblem between the cards: a diamond with a heart. While waiting a thin outline turns around it. */}
            {phase === 'waiting' && (
              <span className="lux-kit-turn pointer-events-none absolute left-1/2 top-1/2 h-[74px] w-[74px] border border-dashed border-lux-champagne" style={{ transform: 'translate(-50%, -50%) rotate(45deg)' }} />
            )}
            <span
              key={phase}
              className={`absolute left-1/2 top-1/2 h-[52px] w-[52px] border bg-lux-onyx ${phase === 'waiting' ? 'lux-kit-breathe' : 'lux-kit-in'} ${
                phase === 'brokeup' ? 'border-lux-taupe' : 'border-lux-champagne'
              }`}
              style={{ transform: 'translate(-50%, -50%) rotate(45deg)' }}
            />
            <span className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${phase === 'brokeup' ? 'text-lux-taupe' : 'text-lux-champagne'}`}>
              {phase === 'brokeup' ? <HeartCrack size={19} strokeWidth={1.5} /> : <Heart size={19} strokeWidth={1.5} fill={phase === 'matched' ? 'currentColor' : 'none'} />}
            </span>
          </div>

          {phase === 'waiting' ? (
            <div key="waiting" className="flex flex-col items-center" aria-live="polite">
              <Eyebrow centered className="mt-12">Sealed and secret</Eyebrow>
              <h2 id={titleId} className="mt-4 font-lux-display text-[2.3rem] uppercase leading-[0.95] tracking-[-0.035em] sm:text-[3.3rem]">
                Your vote’s in.
                <br />
                <Accent>
                  Waiting on {partner}
                  <span className="lux-kit-dot">.</span>
                  <span className="lux-kit-dot" style={{ animationDelay: '150ms' }}>
                    .
                  </span>
                  <span className="lux-kit-dot" style={{ animationDelay: '300ms' }}>
                    .
                  </span>
                </Accent>
              </h2>
              <p id={descId} className="mt-5 max-w-sm text-[15px] leading-relaxed text-lux-taupe">
                If they tap Keep too, you land in each other’s Rolodex.
              </p>
              {/* Same height as the buttons below, so nothing jumps on reveal */}
              <p className="mt-10 flex h-14 items-center gap-2 font-lux-label text-[12px] text-lux-taupe">
                <Lock size={12} strokeWidth={1.5} /> Nobody finds out who picked what
              </p>
            </div>
          ) : (
            <div key={phase} className="flex w-full flex-col items-center" aria-live="polite">
              {phase === 'matched' ? (
                <>
                  <Eyebrow centered className="lux-kit-up mt-12">It’s mutual</Eyebrow>
                  <h2 id={titleId} className="lux-kit-up mt-5 font-lux-display text-[2.3rem] uppercase leading-[0.95] tracking-[-0.035em] sm:text-[3.3rem]">
                    <Accent>{partner}</Accent> is in
                    <br />
                    your Rolodex.
                  </h2>
                  <p id={descId} className="lux-kit-up mt-5 max-w-sm text-[15px] leading-relaxed text-lux-taupe" style={{ animationDelay: '80ms' }}>
                    Trade memes and leave notes there. Still no DMs, still no names. Just vibes, on file.
                  </p>
                </>
              ) : (
                <>
                  <Eyebrow centered className="lux-kit-up mt-12">Plot twist</Eyebrow>
                  <h2 id={titleId} className="lux-kit-up mt-5 font-lux-display text-[2.3rem] uppercase leading-[0.95] tracking-[-0.035em] sm:text-[3.3rem]">
                    You two
                    <br />
                    <Accent>broke up</Accent>.
                  </h2>
                  <p id={descId} className="lux-kit-up mt-5 max-w-sm text-[15px] leading-relaxed text-lux-taupe" style={{ animationDelay: '80ms' }}>
                    {partner} chose the open road. Their loss, honestly. Plenty more strangers where they came from.
                  </p>
                </>
              )}
              <div className="lux-kit-up mt-10 flex w-full max-w-lg flex-col gap-3 sm:flex-row" style={{ animationDelay: '160ms' }}>
                <Button onClick={() => (phase === 'brokeup' ? onMoveOn('next') : onContinue('next'))} icon={<Shuffle size={17} strokeWidth={1.5} />} arrow={false}>
                  Find another table
                </Button>
                <Button variant="secondary" onClick={() => (phase === 'brokeup' ? onMoveOn('end') : onContinue('end'))} icon={<DoorOpen size={17} strokeWidth={1.5} />} arrow={false}>
                  Back to lounge
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={`flex items-center justify-between gap-3 sm:items-start sm:gap-4 `}>
            <span className="inline-flex items-center gap-2 whitespace-nowrap border border-lux-line-soft px-3 py-1.5 font-lux-label text-[11px] text-lux-taupe sm:text-[12px]">
              <PhoneOff size={12} strokeWidth={1.5} /> Call ended · <span className="tabular-nums text-lux-ivory">{duration(seconds)}</span>
            </span>
            {/* Desktop: the ring sits top-right */}
            <div className="hidden sm:block">
              <Countdown left={left} total={session.keepSeconds} running={running} />
            </div>
          </div>

          {/* Phones: the ring sits above the heading, left-aligned (only one of the two is ever shown) */}
          <div className="mt-6 sm:hidden">
            <Countdown left={left} total={session.keepSeconds} running={running} />
          </div>

          <h2 id={titleId} className="mt-5 font-lux-display text-[2.1rem] uppercase leading-[0.95] tracking-[-0.035em] sm:-mt-3 sm:text-[4rem] sm:leading-[0.93] sm:tracking-[-0.04em]">
            Same table,
            <br />
            <Accent>another time?</Accent>
          </h2>
          <p id={descId} className="mt-4 max-w-lg text-[15px] leading-relaxed text-lux-taupe sm:mt-6 sm:text-[16px]">
            Keep {partner} in your orbit? You only land in each other’s Rolodex if you <span className="text-lux-ivory">both</span> say yes.
          </p>

          <div className="mt-6 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4">
            <Choice icon={BookmarkPlus} title="Keep in touch" note="Swap memes and notes in your Rolodex. No free-form DMs." primary onClick={keep} />
            <Choice icon={Hand} title="Move on" note="Grab a breakup certificate and meet someone new." onClick={decline} />
          </div>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-lux-label text-[11px] text-lux-taupe sm:mt-8 sm:text-[12px]">
            <Lock size={12} strokeWidth={1.5} /> Your choice is private <span aria-hidden="true" className="hidden sm:inline">·</span> No answer means move on
          </p>
        </>
      )}
    </Popup>
  );
};