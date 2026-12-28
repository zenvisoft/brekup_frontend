/** One meme: the character between its two lines, on a bright card. Square; the text scales with the card. */
import React from 'react';
import { MemeArt } from './MemeArt';
import { BACKGROUNDS, type Meme } from './types';

/** Long lines get smaller letters so they always fit. */
const size = (text: string) => (text.length > 44 ? 5.6 : text.length > 30 ? 6.6 : text.length > 18 ? 7.8 : 9.2);

const Line: React.FC<{ children: string }> = ({ children }) => (
  <p className="meme-line px-[4cqw] text-center leading-[1.05]" style={{ fontSize: `${size(children)}cqw` }}>
    {children}
  </p>
);

export const MemeCard: React.FC<{ meme: Pick<Meme, 'top' | 'bottom' | 'look'>; still?: boolean; className?: string }> = ({ meme, still, className = '' }) => {
  const [from, to] = BACKGROUNDS[meme.look[0]] ?? BACKGROUNDS[0];
  return (
    <div
      role="img"
      aria-label={[meme.top, meme.bottom].filter(Boolean).join('. ')}
      className={`relative flex aspect-square w-full flex-col overflow-hidden ${className}`}
      style={{ containerType: 'inline-size', background: `radial-gradient(circle at 50% 55%, ${from}, ${to})` }}
    >
      {/* Rays behind the character */}
      <span aria-hidden="true" className={`absolute inset-[-40%] ${still ? '' : 'meme-rays'}`} style={{ background: 'repeating-conic-gradient(from 0deg at 50% 52%, rgba(255,255,255,0.13) 0deg 12deg, transparent 12deg 24deg)' }} />
      <div className="relative flex min-h-[20%] items-center justify-center pt-[5cqw]">{meme.top && <Line>{meme.top}</Line>}</div>
      <div className="relative min-h-0 flex-1">
        <MemeArt look={meme.look} still={still} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="relative flex min-h-[20%] items-center justify-center bg-[rgba(20,10,14,0.88)] py-[2.5cqw]">{meme.bottom && <Line>{meme.bottom}</Line>}</div>
    </div>
  );
};
