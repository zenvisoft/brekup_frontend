/**
 * Left-hand hero panel content for the desktop split-screen layout.
 * Steps are grouped into phases, so the hero stays put while the form on the right moves forward.
 *
 * Hero photos live in /public/onboarding/ (free Unsplash photos; see imageCredit). Set `image` to swap one.
 * Without an image, the panel renders the palette shape art defined in `art`.
 */
import type { OnboardingStep } from './types';

export type HeroPhase = 'intro' | 'apply' | 'review' | 'approved' | 'blocked';

export type ArtColor = 'cherry' | 'cobalt' | 'lime' | 'amber' | 'cream';

export interface ArtShape {
  color: ArtColor;
  kind: 'circle' | 'squircle' | 'pill';
  /** Size, position and rotation, in % of the panel. */
  size: number;
  x: number;
  y: number;
  rotate?: number;
}

export interface HeroContent {
  /** Headline split so the middle part renders as a serif italic accent. */
  headline: [before: string, accent: string, after: string];
  accent: 'cherry' | 'lime' | 'amber' | 'cobalt';
  body: string;
  image?: string;
  imageAlt?: string;
  /** CSS object-position, so faces stay above the dark fade. */
  imagePosition?: string;
  /** Where the photo came from. */
  imageCredit?: string;
  /** Panel background behind the art. */
  base: 'cherry' | 'cobalt' | 'ink' | 'lime' | 'amber';
  art: ArtShape[];
}

export const PHASE_FOR_STEP: Record<OnboardingStep, HeroPhase> = {
  splash: 'intro',
  'existing-account': 'intro',
  'get-started': 'apply',
  'basic-profile': 'apply',
  'selfie-liveness': 'apply',
  'link-public-profile': 'apply',
  'review-submit': 'apply',
  'under-review': 'review',
  'human-review': 'review',
  'id-verification': 'review',
  waitlist: 'review',
  rejected: 'review',
  welcome: 'approved',
  'community-rules': 'approved',
  'vibe-dial-tutorial': 'approved',
  'blocked-underage': 'blocked',
  blocked: 'blocked',
};

export const HERO_CONTENT: Record<HeroPhase, HeroContent> = {
  intro: {
    image: '/onboarding/kyle-hinkson-8H4Ws3MeUv8-unsplash.jpg',
    imageAlt: 'Strangers pairing up to dance on a crowded plaza',
    imagePosition: '50% center',
    imageCredit: 'https://unsplash.com/photos/8H4Ws3MeUv8', // Kyle Hinkson, Unsplash
    headline: ['Three minutes. One ', 'stranger', '. Zero small talk.'],
    accent: 'lime',
    body: 'Spin your vibe, match with someone on the same wavelength, and decide together if it’s worth keeping in touch.',
    base: 'cherry',
    art: [
      { color: 'cobalt', kind: 'squircle', size: 46, x: -6, y: 6, rotate: -10 },
      { color: 'lime', kind: 'circle', size: 34, x: 46, y: -4 },
      { color: 'amber', kind: 'circle', size: 14, x: 78, y: 30 },
      { color: 'cream', kind: 'pill', size: 30, x: 40, y: 34, rotate: 18 },
    ],
  },
  apply: {
    image: '/onboarding/vitaly-gariev-q3335Xue5RM-unsplash.jpg',
    imageAlt: 'A group of smiling friends taking a selfie together',
    imagePosition: '45% center',
    imageCredit: 'https://unsplash.com/photos/q3335Xue5RM', // Vitaly Gariev, Unsplash
    headline: ['Real people only. That’s the ', 'whole point', '.'],
    accent: 'cherry',
    body: 'Every member is age-checked and verified, so the person on the other side of the call is who they say they are. It takes about three minutes.',
    base: 'cobalt',
    art: [
      { color: 'cherry', kind: 'circle', size: 40, x: 52, y: 2 },
      { color: 'lime', kind: 'squircle', size: 30, x: 4, y: 14, rotate: 12 },
      { color: 'cream', kind: 'pill', size: 26, x: 30, y: 40, rotate: -24 },
      { color: 'amber', kind: 'circle', size: 10, x: 36, y: 6 },
    ],
  },
  review: {
    image: '/onboarding/zachary-delorenzo-ESnaAYxZnhA-unsplash.jpg',
    imageAlt: 'Close-up of two hands resting on a plaid flannel sleeve',
    imagePosition: 'center 30%',
    imageCredit: 'https://unsplash.com/photos/ESnaAYxZnhA', // Zachary DeLorenzo, Unsplash
    headline: ['We keep the booth ', 'small', ' on purpose.'],
    accent: 'amber',
    body: 'New members join in batches so every call stays safe and the vibe stays right. We’ll let you know the moment there’s news.',
    base: 'ink',
    art: [
      { color: 'amber', kind: 'circle', size: 44, x: 30, y: 0 },
      { color: 'cobalt', kind: 'squircle', size: 24, x: 4, y: 30, rotate: -14 },
      { color: 'cherry', kind: 'pill', size: 22, x: 66, y: 34, rotate: 30 },
    ],
  },
  approved: {
    image: '/onboarding/approved.jpg',
    imageAlt: 'A crowd of friends cheering at a party',
    imagePosition: 'center 30%',
    imageCredit: 'https://unsplash.com/photos/happy-people-cheering-at-festive-event-17Ldl9CE6zA', // Unsplash License (free for commercial use)
    headline: ['You’re ', 'in', '. Let’s find your people.'],
    accent: 'cherry',
    body: 'Spin the dial, meet someone new for three minutes, and only keep in touch if you both say yes.',
    base: 'lime',
    art: [
      { color: 'cherry', kind: 'squircle', size: 42, x: 30, y: 2, rotate: 10 },
      { color: 'cobalt', kind: 'circle', size: 26, x: 4, y: 26 },
      { color: 'amber', kind: 'circle', size: 18, x: 72, y: 30 },
    ],
  },
  blocked: {
    headline: ['Brekup only works if it’s ', 'safe', ' for everyone.'],
    accent: 'cherry',
    body: 'We’re strict about age and identity so every conversation can be fun without worrying about who’s on the other side.',
    base: 'ink',
    art: [
      { color: 'cream', kind: 'circle', size: 30, x: 36, y: 6 },
      { color: 'cherry', kind: 'squircle', size: 22, x: 10, y: 30, rotate: -8 },
    ],
  },
};

/** Labels for the application checklist shown on the left during S2–S8. */
export const APPLICATION_STEP_LABELS: { step: OnboardingStep; label: string }[] = [
  { step: 'get-started', label: 'Get started' },
  { step: 'basic-profile', label: 'About you' },
  { step: 'selfie-liveness', label: 'Live selfie' },
  { step: 'link-public-profile', label: 'Public profile' },
  { step: 'review-submit', label: 'Review & submit' },
];
