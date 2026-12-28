/**
 * Warm specks drifting up over a page, like dust in candlelight. Decoration only: never catches clicks,
 * pauses while the tab is hidden, and is off for reduced motion.
 */
import React, { useEffect, useRef } from 'react';

export const Embers: React.FC<{ count?: number; /** Faster and brighter, e.g. while searching. */ lively?: boolean }> = ({ count = 26, lively = false }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(lively);
  live.current = lively;

  useEffect(() => {
    const el = ref.current;
    const c = el?.getContext('2d');
    if (!el || !c || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    let [w, h] = [0, 0];
    const fit = () => {
      [w, h] = [window.innerWidth, window.innerHeight];
      [el.width, el.height] = [Math.round(w * ratio), Math.round(h * ratio)];
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    fit();
    // One soft dot, drawn once and stamped: much cheaper than a gradient per speck.
    const dot = document.createElement('canvas');
    dot.width = dot.height = 32;
    const d = dot.getContext('2d')!;
    const g = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,232,186,1)');
    g.addColorStop(0.25, 'rgba(226,190,120,0.65)');
    g.addColorStop(1, 'rgba(201,166,107,0)');
    d.fillStyle = g;
    d.fillRect(0, 0, 32, 32);

    const make = (anywhere: boolean) => ({ x: Math.random(), y: anywhere ? Math.random() : 1.04, size: 3 + Math.random() * 9, rise: 0.012 + Math.random() * 0.03, sway: Math.random() * 6.3, glow: 0.12 + Math.random() * 0.36 });
    const specks = Array.from({ length: count }, () => make(true));
    let boost = 1;
    let last = 0;
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 30) return; // about 30 a second is plenty
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      boost += ((live.current ? 3.2 : 1) - boost) * 0.05;
      c.clearRect(0, 0, w, h);
      specks.forEach((s, i) => {
        s.y -= s.rise * boost * dt;
        if (s.y < -0.05) specks[i] = make(false);
        const t = now / 1000 + s.sway;
        c.globalAlpha = s.glow * (0.6 + 0.4 * Math.sin(t * 1.7)) * Math.min(1, s.y * 5);
        c.drawImage(dot, s.x * w + Math.sin(t * 0.6) * 22 - s.size / 2, s.y * h, s.size, s.size);
      });
    };
    const onHide = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [count]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full mix-blend-screen motion-reduce:hidden" />;
};
