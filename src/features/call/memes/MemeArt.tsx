/** The meme character: one round fellow with many moods, drawn from a short recipe (`look`). */
import React from 'react';
import { BODIES, type Look } from './types';

const INK = '#2A1A1E';
const line = { fill: 'none', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const Star: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`} fill="#fff" />
);

const Eye: React.FC<{ x: number; mood: Look[2]; side: 1 | -1 }> = ({ x, mood, side }) => {
  const y = 92;
  switch (mood) {
    case 'side':
      return (
        <>
          <ellipse cx={x} cy={y} rx="15" ry="16" fill="#fff" stroke={INK} strokeWidth="4" />
          <circle cx={x + 7} cy={y + 2} r="7" fill={INK} />
          <path d={`M${x - 16} ${y - 6} H${x + 16}`} {...line} />
        </>
      );
    case 'dead':
      return <path d={`M${x - 10} ${y - 10} L${x + 10} ${y + 10} M${x + 10} ${y - 10} L${x - 10} ${y + 10}`} {...line} />;
    case 'wide':
      return (
        <>
          <circle cx={x} cy={y} r="20" fill="#fff" stroke={INK} strokeWidth="4" />
          <circle cx={x} cy={y} r="5" fill={INK} />
        </>
      );
    case 'closed':
      return <path d={`M${x - 13} ${y} Q${x} ${y + 12} ${x + 13} ${y}`} {...line} />;
    case 'heart':
      return <path d={`M${x} ${y + 17} C${x - 30} ${y - 4} ${x - 14} ${y - 22} ${x} ${y - 7} C${x + 14} ${y - 22} ${x + 30} ${y - 4} ${x} ${y + 17}Z`} fill="#E0314F" stroke={INK} strokeWidth="3.5" />;
    case 'angry':
      return (
        <>
          <circle cx={x} cy={y + 3} r="11" fill={INK} />
          <circle cx={x + 3} cy={y} r="3.5" fill="#fff" />
          <path d={`M${x + 15 * side} ${y - 25} L${x - 13 * side} ${y - 13}`} {...line} />
        </>
      );
    case 'sparkle':
      return (
        <>
          <ellipse cx={x} cy={y} rx="17" ry="19" fill={INK} />
          <Star x={x + 5} y={y - 6} r={8} />
          <circle cx={x - 6} cy={y + 8} r="3.5" fill="#fff" />
        </>
      );
    default:
      return (
        <>
          <ellipse cx={x} cy={y} rx="9" ry="12" fill={INK} />
          <circle cx={x + 3} cy={y - 4} r="3.5" fill="#fff" />
        </>
      );
  }
};

const MouthShape: React.FC<{ mood: Look[3] }> = ({ mood }) => {
  switch (mood) {
    case 'smile':
      return <path d="M78 122 Q100 146 122 122" {...line} />;
    case 'wobble':
      return <path d="M76 132 q8 -11 16 0 t16 0 t16 0" {...line} />;
    case 'scream':
      return (
        <>
          <ellipse cx="100" cy="137" rx="17" ry="22" fill={INK} />
          <ellipse cx="100" cy="149" rx="10" ry="7" fill="#E5677C" />
        </>
      );
    case 'smirk':
      return <path d="M82 130 Q104 136 121 120" {...line} />;
    case 'frown':
      return <path d="M80 138 Q100 118 120 138" {...line} />;
    case 'tongue':
      return (
        <>
          <path d="M94 130 v12 q8 16 17 0 v-12Z" fill="#E5677C" stroke={INK} strokeWidth="4" />
          <path d="M76 124 Q100 142 124 124" {...line} />
        </>
      );
    case 'tiny':
      return <circle cx="100" cy="130" r="5.5" fill={INK} />;
    default:
      return <path d="M82 130 H118" {...line} />;
  }
};

const Flame: React.FC<{ x: number; y: number; s: number; d: number }> = ({ x, y, s, d }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="meme-flicker" style={{ animationDelay: `${d}ms` }}>
      <path d="M0 0 C-24 0 -26 -26 -12 -38 C-12 -28 -4 -28 -5 -40 C-6 -54 2 -62 10 -68 C8 -52 26 -40 24 -20 C23 -8 14 0 0 0Z" fill="#F2662E" />
      <path d="M1 0 C-11 0 -12 -14 -4 -22 C-2 -14 6 -20 6 -32 C14 -22 16 0 1 0Z" fill="#FFD04A" />
    </g>
  </g>
);

const ExtraBehind: React.FC<{ kind: Look[4] }> = ({ kind }) =>
  kind === 'fire' ? (
    <>
      <Flame x={34} y={186} s={1.25} d={0} />
      <Flame x={168} y={186} s={1.35} d={180} />
      <Flame x={100} y={64} s={0.8} d={90} />
    </>
  ) : null;

const ExtraFront: React.FC<{ kind: Look[4] }> = ({ kind }) => {
  switch (kind) {
    case 'tear':
      return <path className="meme-drip" d="M62 108 c-11 15 -9 25 0 25 s11 -10 0 -25Z" fill="#7CC4F5" stroke={INK} strokeWidth="3" />;
    case 'sweat':
      return (
        <>
          <path className="meme-drip" d="M150 50 c-9 13 -8 21 0 21 s9 -8 0 -21Z" fill="#7CC4F5" stroke={INK} strokeWidth="3" />
          <path className="meme-drip" style={{ animationDelay: '500ms' }} d="M46 58 c-7 10 -6 16 0 16 s7 -6 0 -16Z" fill="#7CC4F5" stroke={INK} strokeWidth="3" />
        </>
      );
    case 'fire':
      return <Flame x={62} y={196} s={0.8} d={260} />;
    case 'coffee':
      return (
        <g transform="translate(128 142)">
          <path className="meme-steam" d="M12 -8 q-7 -9 0 -17 M27 -8 q7 -9 0 -17" {...line} stroke="#fff" strokeWidth={4} />
          <path d="M40 8 h8 a9 9 0 0 1 0 20 h-9" {...line} />
          <path d="M0 0 H40 L36 42 Q20 48 4 42Z" fill="#fff" stroke={INK} strokeWidth="4" />
          <ellipse cx="20" cy="1" rx="20" ry="6" fill="#6B3F26" stroke={INK} strokeWidth="4" />
        </g>
      );
    case 'crown':
      return <path d="M66 44 L60 6 L82 24 L100 -2 L118 24 L140 6 L134 44 Q100 54 66 44Z" fill="#F4C64F" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />;
    case 'phone':
      return (
        <g className="meme-buzz">
          <rect x="136" y="126" width="34" height="56" rx="7" fill={INK} transform="rotate(12 153 154)" />
          <rect x="141" y="132" width="24" height="40" rx="3" fill="#9FE0FF" transform="rotate(12 153 154)" />
        </g>
      );
    case 'blanket':
      return (
        <path d="M20 200 V150 Q14 60 60 34 Q100 10 140 34 Q186 60 180 150 V200Z M58 146 Q54 66 100 62 Q146 66 142 146 Q100 172 58 146Z" fillRule="evenodd" fill="#5B6BB5" stroke={INK} strokeWidth="4.5" />
      );
    case 'shades':
      return (
        <g className="meme-shades">
          <path d="M46 80 H154 V88 Q152 112 128 112 Q108 112 105 90 H95 Q92 112 72 112 Q48 112 46 88Z" fill={INK} />
          <path d="M58 88 L68 88 L62 100Z M116 88 L126 88 L120 100Z" fill="#fff" opacity="0.6" />
        </g>
      );
    case 'ghost':
      return (
        <g className="meme-float">
          <path d="M138 62 V34 a19 19 0 0 1 38 0 V62 l-7 -6 l-6 6 l-6 -6 l-6 6 l-6 -6Z" fill="#fff" stroke={INK} strokeWidth="3.5" opacity="0.92" strokeLinejoin="round" />
          <circle cx="151" cy="36" r="3" fill={INK} />
          <circle cx="164" cy="36" r="3" fill={INK} />
        </g>
      );
    default:
      return null;
  }
};

/** `still`: no idle motion (small previews in long lists). */
export const MemeArt: React.FC<{ look: Look; still?: boolean; className?: string }> = ({ look, still = false, className = '' }) => {
  const [, body, eyes, mouth, extra] = look;
  const [fill, edge] = BODIES[body] ?? BODIES[0];
  return (
    <svg viewBox="-6 -8 212 208" aria-hidden="true" className={`${still ? '' : 'meme-live'} ${className}`}>
      <ExtraBehind kind={extra} />
      <g className="meme-body">
        <path d="M100 30 C148 30 170 72 172 116 C174 156 166 200 166 200 H34 C34 200 26 156 28 116 C30 72 52 30 100 30Z" fill={fill} stroke={INK} strokeWidth="5" />
        <path d="M150 70 C162 100 162 150 158 197 H166 C166 197 174 156 172 116 C170 94 164 76 156 62Z" fill={edge} opacity="0.55" />
        <ellipse cx="54" cy="118" rx="11" ry="7" fill="#E5677C" opacity="0.45" />
        <ellipse cx="146" cy="118" rx="11" ry="7" fill="#E5677C" opacity="0.45" />
        <g className="meme-eyes">
          <Eye x={72} mood={eyes} side={-1} />
          <Eye x={128} mood={eyes} side={1} />
        </g>
        <MouthShape mood={mouth} />
        <ExtraFront kind={extra} />
      </g>
    </svg>
  );
};
