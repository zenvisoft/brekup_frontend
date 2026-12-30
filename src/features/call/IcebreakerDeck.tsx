/**
 * Debate deck (the PRD's Daily Breakup Debate): tall, playing-card style prompt cards in a stack.
 * Each card has YES / NO voting; both votes show on the card so you can argue it out.
 * Luxury theme: onyx and oxblood cards in a double champagne frame, Playfair question, garnet YES and
 * champagne NO (the PRD's red / blue, mapped to the theme).
 * Swipe the top card left or right (Tinder style) to toss it and bring the next one forward; the
 * arrow buttons do the same swipe.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CallSession } from '../../services/realtime';
import type { Debate } from './BreakupCertificate';

/** Card faces alternate. */
const FACES = ['var(--lux-oxblood)', 'var(--lux-surface)'];
const SWIPE_PX = 90; // drag past this to toss the card
const FLY_MS = 380;
const VISIBLE = 3; // cards drawn in the stack

type Dir = -1 | 1;
type Vote = 'yes' | 'no';

/** PRD 4.2 has red for Yes and blue for No; in this theme Yes is garnet, No is champagne. */
const VOTE_FILL: Record<Vote, { bg: string; fg: string }> = {
  yes: { bg: 'var(--lux-garnet)', fg: 'var(--lux-ivory)' },
  no: { bg: 'var(--lux-champagne)', fg: 'var(--lux-onyx)' },
};

export const IcebreakerDeck: React.FC<{
  partnerName: string;
  /** Both of you see the same cards in the same order; a swipe moves both decks. */
  session: CallSession;
  /** Called once both of you have voted on a debate. */
  onDebate?: (debate: Debate) => void;
  /** Phones: the cards fill the room there is instead of keeping a playing card's shape. */
  compact?: boolean;
}> = ({ partnerName, session, onDebate, compact = false }) => {
  const prompts = session.debates;
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [fly, setFly] = useState<Dir | 0>(0);
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const timer = useRef<number>();
  // Votes per debate id. Theirs stays hidden until you have both voted.
  const [votes, setVotes] = useState<Record<string, { mine?: Vote; theirs?: Vote }>>({});
  const target = useRef(0); // the card both decks are heading to
  const onDebateRef = useRef(onDebate);
  onDebateRef.current = onDebate;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(
    () =>
      session.on('call:vote', ({ debateId, mine, theirs }) => {
        setVotes((all) => ({ ...all, [debateId]: { mine, theirs } }));
        const debate = prompts.find((p) => p.id === debateId);
        if (debate) onDebateRef.current?.({ question: debate.question, mine, theirs });
      }),
    [session, prompts],
  );

  const vote = (debateId: string, v: Vote) => {
    if (votes[debateId]?.mine) return;
    setVotes((all) => ({ ...all, [debateId]: { mine: v } }));
    session.send('call:vote', { debateId, vote: v });
  };

  const toss = (dir: Dir) => {
    setFly(dir);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setIdx(target.current);
      setFly(0);
      setDrag({ x: 0, y: 0, active: false });
    }, FLY_MS);
  };

  const swipe = (dir: Dir) => {
    if (fly) return;
    target.current = idx + 1;
    session.send('call:advance', { game: 'deck', to: target.current });
    toss(dir);
  };

  // They swiped: follow along.
  useEffect(
    () =>
      session.on('call:advance', ({ game, to }) => {
        if (game !== 'deck' || to <= target.current) return;
        target.current = to;
        start.current = null;
        toss(1);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    if (fly) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    setDrag({ x: 0, y: 0, active: true });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.4, active: true });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const speed = Math.abs(dx) / Math.max(1, performance.now() - start.current.t); // px per ms
    start.current = null;
    if (Math.abs(dx) > SWIPE_PX || (speed > 0.6 && Math.abs(dx) > 24)) swipe(dx > 0 ? 1 : -1);
    else setDrag({ x: 0, y: 0, active: false }); // snap back
  };

  // How far the next card has come forward (0 = resting, 1 = in front).
  const progress = fly ? 1 : Math.min(Math.abs(drag.x) / (SWIPE_PX * 1.4), 1);
  const ease = `${FLY_MS}ms cubic-bezier(0.2,0.8,0.3,1)`;

  return (
    <div className={compact ? 'flex min-h-0 flex-1 flex-col' : undefined}>
      <style>{`
        @keyframes brkDeckIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes luxTagIn { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
      `}</style>

      <div className={compact ? 'relative mx-1 mb-6 min-h-[11rem] flex-1' : 'relative mx-auto mb-8 aspect-[5/7.4] w-[min(82%,280px,calc((90dvh-19.5rem)/1.5))]'}>
        {Array.from({ length: VISIBLE }, (_, p) => VISIBLE - 1 - p).map((p) => {
          const n = idx + p;
          const prompt = prompts[n % prompts.length];
          const isTop = p === 0;
          const cardVotes = votes[prompt.id] ?? {};
          const depth = isTop ? 0 : p - progress; // back cards slide forward while you drag
          const rotate = isTop ? (fly ? fly * 18 : drag.x * 0.05) : 0;
          const transform = isTop
            ? fly
              ? `translate(${fly * 150}%, ${drag.y - 20}px) rotate(${rotate}deg)`
              : `translate(${drag.x}px, ${drag.y}px) rotate(${rotate}deg)`
            : `translateY(${depth * 12}px) scale(${1 - depth * 0.05})`;
          return (
            <div
              key={n}
              aria-hidden={!isTop}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
              className={`absolute inset-0 select-none border border-lux-line shadow-[0_24px_44px_-16px_rgba(0,0,0,0.85)] ${
                isTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''
              }`}
              style={{
                zIndex: VISIBLE - p,
                background: FACES[n % FACES.length],
                transformOrigin: '50% 100%',
                transform,
                opacity: isTop && fly ? 0 : 1,
                filter: isTop ? undefined : `brightness(${1 - depth * 0.2})`,
                transition: drag.active && !fly ? (isTop ? 'none' : 'transform 120ms linear, filter 120ms linear') : `transform ${ease}, opacity ${ease}, filter ${ease}`,
                animation: p === VISIBLE - 1 ? 'brkDeckIn 300ms ease both' : undefined,
              }}
            >
              {/* Double frame, like an engraved playing card */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-2 border border-lux-line" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[11px] border border-lux-line-soft" />
              {/* Faint diamond in the middle of the face */}
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[42%] h-[46%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-lux-line-soft" style={{ aspectRatio: '1 / 1' }} />
              {/* Corner marks */}
              {!compact && (
                <>
                  <span aria-hidden="true" className="absolute left-5 top-4 font-lux-display text-2xl italic text-lux-champagne">?</span>
                  <span aria-hidden="true" className="absolute bottom-4 right-5 rotate-180 font-lux-display text-2xl italic text-lux-champagne">?</span>
                </>
              )}

              <div className={`relative flex h-full flex-col ${compact ? 'px-5 pb-4 pt-4' : 'px-6 pb-10 pt-10'}`}>
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <span className="font-lux-label text-[11px] text-lux-champagne">{prompt.category}</span>
                  <p className={`font-lux-display leading-[1.15] text-lux-ivory ${compact ? `mt-1.5 px-5 ${prompt.question.length > 55 ? 'text-[1.02rem]' : 'text-[1.2rem]'}` : 'mt-4 text-[1.35rem]'}`}>{prompt.question}</p>
                </div>

                {/* Voting: YES garnet, NO champagne. Tags mark who picked what. */}
                <div className="grid grid-cols-2 gap-2.5">
                  {(['yes', 'no'] as Vote[]).map((v) => {
                    const mine = cardVotes.mine === v;
                    const theirs = cardVotes.theirs === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        tabIndex={isTop ? 0 : -1}
                        disabled={!!cardVotes.mine}
                        aria-pressed={mine}
                        aria-label={`Vote ${v}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => vote(prompt.id, v)}
                        className="relative h-11 border font-lux-label text-[13px] transition-[background-color,border-color,color,opacity] duration-300 enabled:hover:border-lux-champagne"
                        style={{
                          background: mine ? VOTE_FILL[v].bg : 'transparent',
                          color: mine ? VOTE_FILL[v].fg : 'var(--lux-ivory)',
                          borderColor: mine ? VOTE_FILL[v].bg : 'var(--lux-line)',
                          opacity: cardVotes.mine && !mine && !theirs ? 0.45 : 1,
                        }}
                      >
                        <span className="inline-flex items-center gap-2">
                          {!mine && <span className="h-1.5 w-1.5 rotate-45" style={{ background: VOTE_FILL[v].bg }} />}
                          {v}
                        </span>
                        {mine && (
                          <span className="absolute -top-2.5 left-1.5 border border-lux-champagne bg-lux-onyx px-1 font-lux-label text-[11px] leading-[14px] text-lux-champagne">
                            You
                          </span>
                        )}
                        {theirs && (
                          <span
                            className="absolute -top-2.5 right-1.5 bg-lux-ivory px-1 font-lux-label text-[11px] leading-[14px] text-lux-onyx"
                            style={{ animation: 'luxTagIn 380ms cubic-bezier(0.22,1,0.36,1) both' }}
                          >
                            Them
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className={`h-4 text-center font-lux-label ${compact ? 'mt-2' : 'mt-3'} text-[11px] text-lux-taupe`}>
                  {!cardVotes.mine
                    ? 'Pick a side'
                    : !cardVotes.theirs
                      ? `${partnerName} is voting…`
                      : cardVotes.mine === cardVotes.theirs
                        ? 'Same side. Suspicious.'
                        : 'Opposite sides. Discuss.'}
                </p>
              </div>
              {compact && isTop && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => swipe(1)}
                  aria-label="Next debate"
                  className="absolute right-3 top-3 grid h-11 w-11 place-items-center text-lux-taupe transition-colors duration-300 hover:text-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-lux-champagne"
                >
                  <ArrowRight size={18} strokeWidth={1.5} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!compact && <div className="flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => swipe(-1)}
          aria-label="Next debate"
          className="grid h-10 w-10 place-items-center border border-lux-line-soft text-lux-taupe transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
        </button>
        <span className="font-lux-label text-[12px] text-lux-taupe">Vote, argue, then swipe</span>
        <button
          type="button"
          onClick={() => swipe(1)}
          aria-label="Next debate"
          className="grid h-10 w-10 place-items-center border border-lux-line-soft text-lux-taupe transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
        >
          <ArrowRight size={16} strokeWidth={1.5} />
        </button>
      </div>}
    </div>
  );
};