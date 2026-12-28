/** The search screen's extra life: rings that spread while we look, and a burst when someone is found. */
import React, { useMemo } from 'react';

export const SearchRings: React.FC<{ color: string }> = ({ color }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="absolute left-1/2 top-1/2 h-[min(560px,130vw)] w-[min(560px,130vw)] rounded-full border"
        style={{ borderColor: color, animation: `luxRing 4.2s cubic-bezier(0.2,0.6,0.4,1) ${i * 1.4}s infinite both` }}
      />
    ))}
  </div>
);

const COLOURS = ['var(--lux-champagne)', 'var(--lux-champagne-soft)', 'var(--lux-garnet-light)', 'var(--lux-garnet)', 'var(--lux-ivory)'];

export const MatchBurst: React.FC = () => {
  const bits = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const a = (i / 46) * Math.PI * 2 + Math.random() * 0.4;
        const far = 160 + Math.random() * 320;
        return {
          '--dx': `${Math.cos(a) * far}px`,
          '--dy': `${Math.sin(a) * far * 0.8 + 90}px`,
          '--dr': `${Math.random() * 900 - 450}deg`,
          background: COLOURS[i % COLOURS.length],
          width: 5 + Math.random() * 6,
          height: 8 + Math.random() * 10,
          animation: `luxBurst ${1100 + Math.random() * 700}ms cubic-bezier(0.15,0.75,0.35,1) ${Math.random() * 90}ms both`,
        } as React.CSSProperties;
      }),
    [],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-50 motion-reduce:hidden">
      <span className="fixed inset-0 bg-lux-champagne-soft" style={{ animation: 'luxFlash 500ms ease-out both' }} />
      {bits.map((style, i) => (
        <span key={i} className="absolute left-1/2 top-1/2" style={style} />
      ))}
    </div>
  );
};
