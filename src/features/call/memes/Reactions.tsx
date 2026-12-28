/** Quick reactions: tap one and it floats up on both screens. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { CallSession } from '../../../services/realtime';

/** The backend passes on the position in this list. */
export const REACTIONS = [
  { icon: '😂', label: 'Laughing' },
  { icon: '💀', label: 'Dead' },
  { icon: '🔥', label: 'Fire' },
  { icon: '👏', label: 'Clapping' },
  { icon: '🙄', label: 'Eye roll' },
  { icon: '❤️', label: 'Heart' },
];

interface Bubble {
  id: number;
  icon: string;
  mine: boolean;
  left: number;
  sway: number;
  spin: number;
  size: number;
}

export const useReactions = (session: CallSession) => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const nextId = useRef(0);
  const float = useCallback((kind: number, mine: boolean) => {
    const icon = REACTIONS[kind]?.icon;
    if (!icon) return;
    const id = nextId.current++;
    const near = (n: number) => (Math.random() - 0.5) * n;
    // Theirs rise on the left, yours on the right.
    setBubbles((b) => [...b.slice(-24), { id, icon, mine, left: (mine ? 72 : 28) + near(26), sway: near(120), spin: near(50), size: 34 + Math.random() * 16 }]);
    window.setTimeout(() => setBubbles((b) => b.filter((x) => x.id !== id)), 2700);
  }, []);
  useEffect(() => session.on('call:react', ({ kind }) => float(kind, false)), [session, float]);
  const react = useCallback(
    (kind: number) => {
      session.send('call:react', { kind });
      float(kind, true);
      navigator.vibrate?.(8);
    },
    [session, float],
  );
  return { bubbles, react };
};

export const ReactionBar: React.FC<{ onReact: (kind: number) => void; className?: string }> = ({ onReact, className = '' }) => (
  <div role="group" aria-label="React" className={`flex items-center justify-between gap-1 ${className}`}>
    {REACTIONS.map(({ icon, label }, i) => (
      <button
        key={label}
        type="button"
        aria-label={label}
        title={label}
        onClick={() => onReact(i)}
        className="grid h-11 w-11 place-items-center rounded-full text-[24px] leading-none transition-transform duration-200 hover:-translate-y-1 hover:scale-125 active:scale-90 focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne"
      >
        {icon}
      </button>
    ))}
  </div>
);

export const FloatingReactions: React.FC<{ bubbles: Bubble[] }> = ({ bubbles }) => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
    {bubbles.map((b) => (
      <span
        key={b.id}
        className="absolute bottom-[16vh] leading-none"
        style={{ left: `${b.left}%`, fontSize: b.size, animation: 'reactUp 2600ms cubic-bezier(0.2,0.7,0.3,1) both', ['--sway' as string]: `${b.sway}px`, ['--spin' as string]: `${b.spin}deg` }}
      >
        {b.icon}
      </span>
    ))}
  </div>
);
