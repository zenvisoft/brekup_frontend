/**
 * Frosted-glass background for the knob panel: ONE shape = rounded-top panel + the round hump
 * the knob sits on. Built as a single clip-path (measured from the layout) so the translucent
 * glass doesn't double up where the hump overlaps the panel.
 *
 * Render it as the first child of the (position: relative) panel; pass the hump element's ref.
 */
import React, { useLayoutEffect, useState } from 'react';

interface Shape {
  top: number; // px above the panel top where the hump starts (negative)
  width: number;
  height: number;
  path: string;
  /** Top edge only (left → over the hump → right), for the lux hairline. */
  topPath: string;
}

const CORNER = 40; // px, panel top corners
const HUMP_SCALE = 1.14; // hump diameter relative to the knob block

export const GlassHumpPanel: React.FC<{
  panelRef: React.RefObject<HTMLElement>;
  humpRef: React.RefObject<HTMLElement>;
  /** 'lux': square corners, smoky onyx glass and a single champagne hairline along the top edge. */
  variant?: 'classic' | 'lux';
}> = ({ panelRef, humpRef, variant = 'classic' }) => {
  const lux = variant === 'lux';
  const [shape, setShape] = useState<Shape | null>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const hump = humpRef.current;
    if (!panel || !hump) return;

    const measure = () => {
      const p = panel.getBoundingClientRect();
      const h = hump.getBoundingClientRect();
      const W = p.width;
      const H = p.height;
      const R = (h.width * HUMP_SCALE) / 2;
      const cx = h.left - p.left + h.width / 2;
      const cy = h.top - p.top + h.height / 2; // circle centre, relative to the panel top
      const off = Math.max(0, R - cy); // how far the hump pokes above the panel
      const dx = Math.sqrt(Math.max(0, R * R - cy * cy));
      const y0 = off; // panel top line inside our box
      const r = lux ? 0 : Math.min(CORNER, W / 2);
      const path = [
        `M 0 ${y0 + r}`,
        `A ${r} ${r} 0 0 1 ${r} ${y0}`,
        `L ${cx - dx} ${y0}`,
        `A ${R} ${R} 0 0 1 ${cx + dx} ${y0}`,
        `L ${W - r} ${y0}`,
        `A ${r} ${r} 0 0 1 ${W} ${y0 + r}`,
        `L ${W} ${H + off}`,
        `L 0 ${H + off}`,
        'Z',
      ].join(' ');
      const topPath = `M 0 ${y0} L ${cx - dx} ${y0} A ${R} ${R} 0 0 1 ${cx + dx} ${y0} L ${W} ${y0}`;
      setShape({ top: -off, width: W, height: H + off, path, topPath });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    ro.observe(hump);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [panelRef, humpRef, lux]);

  if (!shape) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0"
      style={{ top: shape.top, width: shape.width, height: shape.height }}
    >
      {/* The glass itself */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: `path('${shape.path}')`,
          background: lux
            ? 'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 62%, transparent) 0%, color-mix(in srgb, var(--lux-onyx) 88%, transparent) 45%, var(--lux-onyx) 100%)'
            : 'linear-gradient(to bottom, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 35%, rgba(255,255,255,0.02) 100%)',
          backdropFilter: lux ? 'blur(18px) saturate(80%)' : 'blur(22px) saturate(160%)',
          WebkitBackdropFilter: lux ? 'blur(18px) saturate(80%)' : 'blur(22px) saturate(160%)',
        }}
      />
      {/* Edge highlight: bright along the top rim, fading down the sides */}
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${shape.width} ${shape.height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="glass-rim" x1="0" y1="0" x2="0" y2={shape.height} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="0.35" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {lux ? (
          // Hairline along the top edge and over the hump only, not down the sides.
          <path d={shape.topPath} fill="none" stroke="var(--lux-champagne)" strokeOpacity={0.45} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ) : (
          <path d={shape.path} fill="none" stroke="url(#glass-rim)" strokeWidth={1.2} />
        )}
      </svg>
    </div>
  );
};
