/**
 * Call: where Start matching leads. Placeholder for now: it shows that we're looking for someone
 * on the chosen frequency, with a way back. The real matching + video call UI gets designed in its own pass.
 * Full-screen (no top nav) on purpose: a call should feel like stepping into a booth.
 */
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { zoneFor, lightColor } from '../vibe/VibeKnob';

/**
 * Avatars that pop up on the ripples and float away: other people in the lounge (decorative).
 * angle: 0° = right, -90° = up. Kept to the top and sides so they don't drift over the headline.
 */
// TODO(backend): could use real (blurred / initials-only) avatars of people currently matching.
const FLOATERS = [
  { initials: 'AK', angle: -165, delay: 0.0, size: 34, bg: 'var(--brk-cherry-500)', fg: 'var(--brk-cherry-950)' },
  { initials: 'MS', angle: -112, delay: 1.2, size: 30, bg: 'var(--brk-lime-300)', fg: 'var(--brk-lime-950)' },
  { initials: 'RJ', angle: -60, delay: 2.4, size: 36, bg: 'var(--brk-cobalt-500)', fg: 'var(--brk-cobalt-50)' },
  { initials: 'TN', angle: 12, delay: 3.6, size: 28, bg: 'var(--brk-amber-400)', fg: 'var(--brk-amber-950)' },
  { initials: 'PD', angle: -138, delay: 4.8, size: 30, bg: 'var(--brk-cobalt-400)', fg: 'var(--brk-cobalt-950)' },
  { initials: 'LV', angle: -85, delay: 6.0, size: 32, bg: 'var(--brk-cherry-400)', fg: 'var(--brk-cherry-950)' },
  { initials: 'ZO', angle: -32, delay: 7.2, size: 34, bg: 'var(--brk-lime-200)', fg: 'var(--brk-lime-950)' },
  { initials: 'IB', angle: 190, delay: 8.4, size: 28, bg: 'var(--brk-amber-300)', fg: 'var(--brk-amber-950)' },
  { initials: 'SY', angle: -8, delay: 9.6, size: 30, bg: 'var(--brk-cherry-300)', fg: 'var(--brk-cherry-950)' },
  { initials: 'HC', angle: -150, delay: 10.8, size: 32, bg: 'var(--brk-lime-300)', fg: 'var(--brk-lime-950)' },
];
const FLOAT_S = 12; // one avatar's full trip; the 10 delays (1.2 s apart) spread evenly across it

export interface CallPageProps {
  /** Knob value (0–100) the member started matching with. */
  vibe: number;
  onLeave: () => void;
}

export const CallPage: React.FC<CallPageProps> = ({ vibe, onLeave }) => {
  const zone = zoneFor(vibe);
  const color = lightColor(vibe / 100);

  // TODO(backend): join the matching queue with { vibe } and move to the live call when a match is found.
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-brk-bg-ink px-6 font-body text-brk-text-cream">
      <style>{`
        @keyframes brkCallIn { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @keyframes brkCallPulse { 0% { transform: scale(0.6); opacity: 0.3 } 100% { transform: scale(1.6); opacity: 0 } }
        /* Drift: one continuous move outwards along the avatar's angle (single segment = no speed jumps). */
        @keyframes brkAvatarDrift {
          from { transform: rotate(var(--a)) translateX(96px) rotate(calc(-1 * var(--a))) }
          to   { transform: rotate(var(--a)) translateX(var(--r)) rotate(calc(-1 * var(--a))) }
        }
        /* Fade: grow in gently, hold, then fade and shrink as it leaves. */
        @keyframes brkAvatarFade {
          0%   { opacity: 0; transform: scale(0.5) }
          18%  { opacity: 1; transform: scale(1) }
          62%  { opacity: 0.9; transform: scale(0.96) }
          100% { opacity: 0; transform: scale(0.8) }
        }
      `}</style>

      <button
        type="button"
        onClick={onLeave}
        className="absolute left-4 top-4 flex h-11 animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both] items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 text-sm text-brk-text-smoke backdrop-blur-md transition-colors hover:text-brk-text-cream sm:left-6 sm:top-6"
      >
        <ArrowLeft size={16} /> Leave
      </button>

      {/* Background is solid from the first frame (Home fades to the same colour); only the content eases in. */}
      <div className="flex flex-col items-center animate-[brkCallIn_700ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]">
      {/* Searching pulse in the chosen mood's colour */}
      <div className="relative grid h-40 w-40 place-items-center" aria-hidden="true">
        {/* Grey glow: lightest at the centre of the circle, fading into the page */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[1100px] w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(200,196,192,0.10) 10%, rgba(160,156,152,0.05) 26%, transparent 58%)',
          }}
        />
        {[0, 1400, 2800].map((delay) => (
          <span
            key={delay}
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: color, animation: `brkCallPulse 4.2s cubic-bezier(0.25, 0.6, 0.45, 1) ${delay}ms infinite both` }}
          />
        ))}
        <span className="relative h-4 w-4 rounded-full" style={{ background: color, boxShadow: `0 0 24px ${color}` }} />

        {/* People popping up on the ripples and floating away */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 motion-reduce:hidden">
          {FLOATERS.map((f) => (
            // Outer span moves, inner span fades/scales: two simple animations instead of one jumpy one.
            <span
              key={f.initials}
              className="absolute"
              style={
                {
                  width: f.size,
                  height: f.size,
                  marginLeft: -f.size / 2,
                  marginTop: -f.size / 2,
                  '--a': `${f.angle}deg`,
                  '--r': `${240 + (f.size % 3) * 30}px`,
                  animation: `brkAvatarDrift ${FLOAT_S}s cubic-bezier(0.25, 0.6, 0.45, 1) ${f.delay}s infinite both`,
                  willChange: 'transform',
                } as React.CSSProperties
              }
            >
              <span
                className="grid h-full w-full place-items-center rounded-full font-display font-extrabold shadow-[0_6px_18px_rgba(0,0,0,0.45)] ring-2 ring-white/15"
                style={{
                  fontSize: f.size * 0.36,
                  background: f.bg,
                  color: f.fg,
                  animation: `brkAvatarFade ${FLOAT_S}s ease-in-out ${f.delay}s infinite both`,
                  willChange: 'opacity, transform',
                }}
              >
                {f.initials}
              </span>
            </span>
          ))}
        </div>
      </div>

      <h1 className="mt-10 text-center font-display text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.5rem]">
        Finding someone on your frequency
      </h1>
      <p className="mt-3 text-center text-[15px] text-brk-text-smoke" aria-live="polite">
        {zone.label} · {zone.tagline}
      </p>
      </div>
    </main>
  );
};
