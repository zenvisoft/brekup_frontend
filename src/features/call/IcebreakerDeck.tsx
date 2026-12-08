/**
 * Debate deck (the PRD's Daily Breakup Debate): tall, playing-card style prompt cards in a stack.
 * Each card has YES (red) / NO (blue) voting; both votes show on the card so you can argue it out.
 * Swipe the top card left or right (Tinder style) to toss it and bring the next one forward; the
 * arrow buttons do the same swipe.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DEBATE_PROMPTS } from '../../constants/mockData';
import type { Debate } from './BreakupCertificate';

const COLORS = ['var(--brk-cherry-500)', 'var(--brk-cobalt-400)'];
const SWIPE_PX = 90; // drag past this to toss the card
const FLY_MS = 380;
const VISIBLE = 3; // cards drawn in the stack

type Dir = -1 | 1;
type Vote = 'yes' | 'no';

/** PRD 4.2: red is Yes, blue is No. */
const VOTE_COLOR: Record<Vote, string> = { yes: 'var(--brk-cherry-500)', no: 'var(--brk-cobalt-500)' };

export const IcebreakerDeck: React.FC<{
  partnerName: string;
  /** Called once both of you have voted on a debate. */
  onDebate?: (debate: Debate) => void;
}> = ({ partnerName, onDebate }) => {
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [fly, setFly] = useState<Dir | 0>(0);
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const timer = useRef<number>();
  // Votes per card (keyed by deck position, so each card in the stack keeps its own).
  const [votes, setVotes] = useState<Record<number, { mine?: Vote; theirs?: Vote }>>({});
  const partnerTimers = useRef<number[]>([]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      partnerTimers.current.forEach(window.clearTimeout);
    },
    [],
  );

  const vote = (n: number, v: Vote) => {
    if (votes[n]?.mine) return;
    setVotes((all) => ({ ...all, [n]: { ...all[n], mine: v } }));
    // TODO(backend): the partner's vote arrives over the call's data channel.
    const theirs: Vote = Math.random() < 0.5 ? 'yes' : 'no';
    partnerTimers.current.push(
      window.setTimeout(() => {
        setVotes((all) => ({ ...all, [n]: { ...all[n], theirs } }));
        onDebate?.({ question: DEBATE_PROMPTS[n % DEBATE_PROMPTS.length].question, mine: v, theirs });
      }, 900 + Math.random() * 900),
    );
  };

  const swipe = (dir: Dir) => {
    if (fly) return;
    setFly(dir);
    timer.current = window.setTimeout(() => {
      setIdx((i) => i + 1);
      setFly(0);
      setDrag({ x: 0, y: 0, active: false });
    }, FLY_MS);
  };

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
    <div>
      <style>{`
        @keyframes brkDeckIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes brkStickerIn { from { opacity: 0; transform: scale(0.4) rotate(20deg) } to { opacity: 1 } }
        .brk-vote { box-shadow: 3px 3px 0 0 var(--brk-bg-ink); transition: transform 100ms ease, box-shadow 100ms ease, background-color 150ms ease, opacity 200ms ease }
        .brk-vote:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 0 var(--brk-bg-ink) }
        .brk-vote:active:not(:disabled), .brk-vote[aria-pressed="true"] { transform: translate(3px, 3px); box-shadow: 0 0 0 0 var(--brk-bg-ink) }
      `}</style>

      <div className="relative mx-auto mb-9 aspect-[5/7.6] w-[min(82%,290px)]">
        {Array.from({ length: VISIBLE }, (_, p) => VISIBLE - 1 - p).map((p) => {
          const n = idx + p;
          const prompt = DEBATE_PROMPTS[n % DEBATE_PROMPTS.length];
          const isTop = p === 0;
          const cardVotes = votes[n] ?? {};
          const depth = isTop ? 0 : p - progress; // back cards slide forward while you drag
          const rotate = isTop ? (fly ? fly * 28 : drag.x * 0.07) : 0;
          const transform = isTop
            ? fly
              ? `translate(${fly * 150}%, ${drag.y - 30}px) rotate(${rotate}deg)`
              : `translate(${drag.x}px, ${drag.y}px) rotate(${rotate}deg)`
            : `translateY(${depth * 14}px) scale(${1 - depth * 0.06})`;
          return (
            <div
              key={n}
              aria-hidden={!isTop}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
              className={`absolute inset-0 select-none rounded-[22px] bg-white p-[7px] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.8)] ${
                isTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''
              }`}
              style={{
                zIndex: VISIBLE - p,
                transformOrigin: '50% 100%',
                transform,
                opacity: isTop && fly ? 0 : 1,
                filter: isTop ? undefined : `brightness(${1 - depth * 0.15})`,
                transition: drag.active && !fly ? (isTop ? 'none' : 'transform 120ms linear, filter 120ms linear') : `transform ${ease}, opacity ${ease}, filter ${ease}`,
                animation: p === VISIBLE - 1 ? 'brkDeckIn 300ms ease both' : undefined,
              }}
            >
              <div
                className="relative flex h-full flex-col overflow-hidden rounded-[16px] text-brk-bg-ink"
                style={{ background: COLORS[n % COLORS.length] }}
              >
                {/* Tilted oval in the middle, like a playing card's face */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 h-[72%] w-[92%] -translate-x-1/2 -translate-y-1/2 rotate-[-28deg] rounded-[50%] bg-white/20"
                />
                {/* Corner marks */}
                <span aria-hidden="true" className="absolute left-3 top-2 font-display text-2xl font-black italic text-white drop-shadow-[2px_2px_0_rgba(0,0,0,0.35)]">
                  ?
                </span>
                <span aria-hidden="true" className="absolute bottom-2 right-3 rotate-180 font-display text-2xl font-black italic text-white drop-shadow-[2px_2px_0_rgba(0,0,0,0.35)]">
                  ?
                </span>

                <div className="relative flex h-full flex-col px-4 pb-10 pt-9">
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      {prompt.category}
                    </span>
                    <p className="mt-3 font-display text-[19px] font-black leading-tight">{prompt.question}</p>
                  </div>

                  {/* Voting: YES red, NO blue. Stickers mark who picked what. */}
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
                          onClick={() => vote(n, v)}
                          className="brk-vote relative h-11 rounded-xl border-2 border-brk-bg-ink font-display text-sm font-black uppercase tracking-wide"
                          style={{
                            background: mine ? VOTE_COLOR[v] : 'white',
                            color: mine ? 'white' : 'var(--brk-bg-ink)',
                            opacity: cardVotes.mine && !mine && !theirs ? 0.55 : 1,
                          }}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {!mine && <span className="h-2.5 w-2.5 rounded-full" style={{ background: VOTE_COLOR[v] }} />}
                            {v}
                          </span>
                          {mine && (
                            <span className="absolute -left-1.5 -top-2.5 -rotate-6 rounded-md border-2 border-brk-bg-ink bg-white px-1 text-[9px] font-black leading-[14px] text-brk-bg-ink">
                              YOU
                            </span>
                          )}
                          {theirs && (
                            <span
                              className="absolute -right-1.5 -top-2.5 rotate-6 rounded-md border-2 border-brk-bg-ink bg-[var(--brk-text-cream)] px-1 text-[9px] font-black uppercase leading-[14px] text-brk-bg-ink"
                              style={{ animation: 'brkStickerIn 380ms cubic-bezier(0.34,1.56,0.64,1) both' }}
                            >
                              {partnerName}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 h-4 text-center text-[11px] font-extrabold">
                    {!cardVotes.mine
                      ? 'Pick a side'
                      : !cardVotes.theirs
                        ? `${partnerName} is voting…`
                        : cardVotes.mine === cardVotes.theirs
                          ? 'Same side. Suspicious. 🤝'
                          : 'Opposite sides. Fight! 🔥'}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => swipe(-1)}
          aria-label="Next debate"
          className="brk-wobble grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 transition-colors hover:bg-white/15 active:scale-90"
        >
          <ArrowLeft size={18} />
        </button>
        <span className="text-xs font-semibold text-brk-text-smoke">Vote, argue, then swipe</span>
        <button
          type="button"
          onClick={() => swipe(1)}
          aria-label="Next debate"
          className="brk-wobble grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 transition-colors hover:bg-white/15 active:scale-90"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
