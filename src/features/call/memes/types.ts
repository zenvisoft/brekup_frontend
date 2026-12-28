export type Eyes = 'open' | 'side' | 'dead' | 'wide' | 'closed' | 'heart' | 'angry' | 'sparkle';
export type Mouth = 'flat' | 'smile' | 'wobble' | 'scream' | 'smirk' | 'frown' | 'tongue' | 'tiny';
export type Extra = 'none' | 'tear' | 'sweat' | 'fire' | 'coffee' | 'crown' | 'phone' | 'blanket' | 'shades' | 'ghost';
/** Background colour, body colour, eyes, mouth, extra. The backend checks the same lists (memes.js). */
export type Look = [bg: number, body: number, eyes: Eyes, mouth: Mouth, extra: Extra];

export interface Meme {
  cat: 'dating' | 'work' | 'desi' | 'chaos' | 'own';
  top: string;
  bottom: string;
  look: Look;
}

export const EYES: Eyes[] = ['open', 'side', 'dead', 'wide', 'closed', 'heart', 'angry', 'sparkle'];
export const MOUTHS: Mouth[] = ['flat', 'smile', 'wobble', 'scream', 'smirk', 'frown', 'tongue', 'tiny'];
export const EXTRAS: Extra[] = ['none', 'tear', 'sweat', 'fire', 'coffee', 'crown', 'phone', 'blanket', 'shades', 'ghost'];

/** Two shades each: the card behind the character. */
export const BACKGROUNDS: [string, string][] = [
  ['#F2B84B', '#E0893A'],
  ['#EE6C7E', '#B92C4C'],
  ['#6FA8E8', '#3C62B8'],
  ['#A8C76A', '#5F8F4A'],
  ['#A98BE0', '#6646A8'],
  ['#F29A6B', '#C9553F'],
  ['#66BFB2', '#2F7F80'],
  ['#E8A0C4', '#B25590'],
];
/** Body and its darker edge. */
export const BODIES: [string, string][] = [
  ['#FFE3B8', '#D9A869'],
  ['#FFF6E6', '#D8C6A6'],
  ['#FFD166', '#D59B2E'],
  ['#FF9F80', '#CF6547'],
  ['#C9F0D0', '#7FBF93'],
  ['#BDE0FE', '#7BA9D6'],
  ['#E4C9FF', '#A986D6'],
  ['#FFC2D4', '#D9839F'],
];
