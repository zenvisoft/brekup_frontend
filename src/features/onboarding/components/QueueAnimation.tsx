/**
 * Decorative "queue" loop for the waiting page.
 * Dark dots sit on a line. The front dot slides to the gate at the end, turns pink and pops away,
 * then every dot behind it hops forward one place and a new dot fades in at the back.
 * Purely visual: it doesn't reflect real queue data. Static when the user prefers reduced motion.
 */
import React, { useEffect, useRef, useState } from 'react';

type DotState = 'queued' | 'exiting' | 'gone';
interface Dot {
  id: number;
  state: DotState;
  /** Cycle in which this dot appeared at the back (fades in instead of hopping). */
  born: number;
}

const SLOTS = 6;
const FRONT_PCT = 80; // front of the line; the gate sits at 100%
const DOT = 18; // px

const slotLeft = (i: number) => FRONT_PCT - i * (FRONT_PCT / (SLOTS - 1));

const EXIT_MS = 650; // slide to gate + turn pink
const POP_MS = 320; // fade out at gate
const REST_MS = 1000; // pause before the next dot leaves

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const QueueAnimation: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [dots, setDots] = useState<Dot[]>(() => Array.from({ length: SLOTS }, (_, i) => ({ id: i, state: 'queued', born: -1 })));
  const [cycle, setCycle] = useState(0);
  const nextId = useRef(SLOTS);
  const cycleRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timers: number[] = [];
    const run = () => {
      setDots((d) => d.map((dot, i) => (i === 0 ? { ...dot, state: 'exiting' } : dot)));
      timers.push(
        window.setTimeout(() => setDots((d) => d.map((dot, i) => (i === 0 ? { ...dot, state: 'gone' } : dot))), EXIT_MS),
        window.setTimeout(() => {
          const next = ++cycleRef.current;
          const id = nextId.current++;
          setDots((d) => [...d.slice(1), { id, state: 'queued', born: next }]);
          setCycle(next);
        }, EXIT_MS + POP_MS)
      );
    };
    const interval = window.setInterval(run, EXIT_MS + POP_MS + REST_MS);
    timers.push(window.setTimeout(run, 600));
    return () => {
      window.clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className={`relative h-16 w-full ${className}`} aria-hidden="true">
      <style>{`
        @keyframes brkQueueHop { 0% { transform: translateY(0) } 45% { transform: translateY(-18px) scaleY(1.08) } 80% { transform: translateY(0) scaleY(0.88) scaleX(1.1) } 100% { transform: translateY(0) } }
        @keyframes brkQueueIn { from { opacity: 0; transform: scale(0.2) } to { opacity: 1; transform: scale(1) } }
        @keyframes brkGatePulse { 0%,100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--brk-cherry-400) 45%, transparent) } 50% { box-shadow: 0 0 0 8px transparent } }
      `}</style>

      {/* Track */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-brk-line-chrome" />

      {/* Gate */}
      <div
        className="absolute top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border-2 border-brk-cherry-400 bg-brk-bg-ink"
        style={{ left: 'calc(100% - 36px)', animation: 'brkGatePulse 2s ease-in-out infinite' }}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-brk-cherry-400" />
      </div>

      {dots.map((dot, i) => {
        const atGate = dot.state !== 'queued';
        const left = atGate ? `calc(100% - ${18 + DOT / 2}px)` : `calc(${slotLeft(i)}% - ${DOT / 2}px)`;
        const isNew = dot.born === cycle && cycle > 0;
        return (
          <div
            key={dot.id}
            className="absolute top-1/2"
            style={{
              left,
              marginTop: -DOT / 2,
              width: DOT,
              height: DOT,
              transition: `left ${atGate ? EXIT_MS : 420}ms cubic-bezier(0.34, 1.4, 0.64, 1)`,
            }}
          >
            <span
              // Re-keyed each cycle so the hop replays for every dot that moved up.
              key={`${dot.id}-${cycle}`}
              className="block h-full w-full rounded-full"
              style={{
                backgroundColor: atGate ? 'var(--brk-cherry-400)' : 'var(--brk-neutral-600)',
                boxShadow: atGate ? '0 0 14px var(--brk-cherry-500)' : 'inset 0 0 0 1.5px var(--brk-neutral-500)',
                opacity: dot.state === 'gone' ? 0 : 1,
                transform: dot.state === 'gone' ? 'scale(1.8)' : undefined,
                transition: `background-color ${EXIT_MS}ms ease, box-shadow ${EXIT_MS}ms ease, opacity ${POP_MS}ms ease-out, transform ${POP_MS}ms ease-out`,
                animation: isNew
                  ? 'brkQueueIn 420ms ease-out both'
                  : cycle > 0 && !atGate
                  ? 'brkQueueHop 420ms cubic-bezier(0.34, 1.4, 0.64, 1)'
                  : undefined,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
