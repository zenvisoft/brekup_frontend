/** Tiled, faint "your ID" watermark over protected media (PRD 5.5, web deterrent). */
import React from 'react';
import { useSession } from '../../services/session';

export const Watermark: React.FC = () => {
  const { me } = useSession();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='90'><text x='0' y='55' transform='rotate(-18 90 45)' font-family='monospace' font-size='11' font-weight='700' fill='white' fill-opacity='0.22'>${me?.viewerId ?? ''}</text></svg>`;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 mix-blend-overlay"
      style={{ backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")` }}
    />
  );
};
