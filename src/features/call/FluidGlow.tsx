/**
 * Soft colour gradients that follow the pointer like a thick liquid on the matching screen.
 *
 * Several gradient blobs sit on springs with different stiffness and damping: the lead blob keeps up,
 * the others lag, overshoot and wobble back, so the colour smears behind the pointer and pools when
 * it stops. Each blob also stretches along its direction of travel and breathes slightly.
 * Invisible until the pointer moves; fades out after it rests. Behind the content, never catches clicks.
 * Off for reduced motion.
 *
 * `contained`: fills its positioned parent instead of the viewport (for panels and popups); the
 * pointer is tracked relative to that parent.
 */
import React, { useEffect, useRef } from 'react';

interface Blob {
  color: string;
  size: number; // px
  stiffness: number; // spring pull towards its target per frame
  damping: number; // velocity kept per frame
  /** Offset from the pointer when settled, so the colours don't sit exactly on top of each other. */
  ox: number;
  oy: number;
  opacity: number;
}

/** Luxury theme: champagne and garnet instead of cobalt and cherry, and quieter overall. */
const luxBlobsFor = (moodColor: string): Blob[] => [
  { color: moodColor, size: 380, stiffness: 0.06, damping: 0.8, ox: 0, oy: 0, opacity: 0.3 },
  { color: 'var(--lux-champagne)', size: 460, stiffness: 0.025, damping: 0.86, ox: 70, oy: 50, opacity: 0.18 },
  { color: 'var(--lux-garnet)', size: 420, stiffness: 0.018, damping: 0.88, ox: -80, oy: 40, opacity: 0.35 },
  { color: moodColor, size: 300, stiffness: 0.012, damping: 0.9, ox: 20, oy: -70, opacity: 0.2 },
];

const blobsFor = (moodColor: string): Blob[] => [
  { color: moodColor, size: 380, stiffness: 0.06, damping: 0.8, ox: 0, oy: 0, opacity: 0.55 },
  { color: 'var(--brk-cobalt-500)', size: 460, stiffness: 0.025, damping: 0.86, ox: 70, oy: 50, opacity: 0.45 },
  { color: 'var(--brk-cherry-500)', size: 420, stiffness: 0.018, damping: 0.88, ox: -80, oy: 40, opacity: 0.38 },
  { color: moodColor, size: 300, stiffness: 0.012, damping: 0.9, ox: 20, oy: -70, opacity: 0.35 },
];

const IDLE_MS = 1200; // start fading after the pointer rests this long

export const FluidGlow: React.FC<{ color: string; contained?: boolean; lux?: boolean }> = ({ color, contained = false, lux = false }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const blobRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blobs = lux ? luxBlobsFor(color) : blobsFor(color);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    // Pointer position in this layer's own coordinates (the viewport unless contained).
    const origin = () => (contained && rootRef.current ? rootRef.current.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight });
    const o = origin();
    const target = { x: o.width / 2, y: o.height / 2 };
    const state = blobs.map(() => ({ x: target.x, y: target.y, vx: 0, vy: 0 }));
    let started = false;
    let lastMove = 0;
    let shown = 0;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      const { left, top } = origin();
      target.x = e.clientX - left;
      target.y = e.clientY - top;
      if (!started) {
        state.forEach((s) => {
          s.x = target.x;
          s.y = target.y;
        });
        started = true;
      }
      lastMove = performance.now();
    };

    const frame = (now: number) => {
      const t = now / 1000;
      const active = started && now - lastMove < IDLE_MS;
      shown += ((active ? 1 : 0) - shown) * (active ? 0.05 : 0.02);

      state.forEach((s, i) => {
        const b = blobs[i];
        // Slow wander around the settle point so the pool keeps moving a little.
        const wx = b.ox + Math.sin(t * 0.7 + i * 1.9) * 30;
        const wy = b.oy + Math.cos(t * 0.6 + i * 2.3) * 30;
        s.vx = (s.vx + (target.x + wx - s.x) * b.stiffness) * b.damping;
        s.vy = (s.vy + (target.y + wy - s.y) * b.stiffness) * b.damping;
        s.x += s.vx;
        s.y += s.vy;

        const el = blobRefs.current[i];
        if (!el) return;
        // Stretch along the direction of travel (volume-preserving), plus a gentle breathe.
        const speed = Math.hypot(s.vx, s.vy);
        const stretch = 1 + Math.min(speed * 0.025, 0.9);
        const angle = Math.atan2(s.vy, s.vx);
        const breathe = 1 + Math.sin(t * 1.3 + i) * 0.05;
        el.style.transform =
          `translate3d(${s.x - b.size / 2}px, ${s.y - b.size / 2}px, 0) rotate(${angle}rad) ` +
          `scale(${stretch * breathe}, ${breathe / stretch})`;
        el.style.opacity = String(b.opacity * shown);
      });

      raf = requestAnimationFrame(frame);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
    // Blob settings only change with the mood colour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, contained, lux]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 overflow-hidden motion-reduce:hidden`}
    >
      {blobs.map((b, i) => (
        <div
          key={i}
          ref={(el) => {
            blobRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 rounded-full mix-blend-screen"
          style={{
            width: b.size,
            height: b.size,
            opacity: 0,
            background: `radial-gradient(circle at center, ${b.color} 0%, color-mix(in oklab, ${b.color} 45%, transparent) 30%, transparent 68%)`,
            filter: 'blur(24px)',
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  );
};
