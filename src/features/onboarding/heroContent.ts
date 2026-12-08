/**
 * Left-hand hero panel content for the desktop split-screen layout.
 * Steps are grouped into phases, so the hero stays put while the form on the right moves forward.
 *
 * Hero videos (VIDEO_FOR_STEP) are free Pexels clips in /public/home/, played muted and looping.
 * They sit behind the form, so prefer calm, slow-moving footage: busy clips pull attention away from it.
 * With reduced motion the video stays paused on an early frame.
 * Without a video, the panel renders the palette shape art defined in `art`.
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
  /** Panel background, and the art shown when the step has no video. */
  base: 'cherry' | 'cobalt' | 'ink' | 'lime' | 'amber';
  art: ArtShape[];
}

export interface HeroVideo {
  /** Muted, looping background clip. */
  src: string;
  alt: string;
  /** CSS object-position, so faces stay above the dark fade. */
  position: string;
  /** Where the clip came from. */
  credit: string;
}

const HERO_VIDEOS = {
  splash: {
    src: '/home/6225147-hd_1920_1080_30fps.mp4',
    alt: 'A group of friends hanging out and laughing in a retro living room',
    position: '45% center',
    credit: 'https://www.pexels.com/video/6225147/',
  },
  signIn: {
    src: '/home/8113142-hd_1080_1920_30fps.mp4',
    alt: 'Friends on a couch throwing their arms up and cheering',
    position: 'center 40%',
    credit: 'https://www.pexels.com/video/8113142/',
  },
  profile: {
    src: '/home/9808827-hd_1366_720_25fps.mp4',
    alt: 'Three friends chatting and laughing under pink neon light',
    position: '40% center',
    credit: 'https://www.pexels.com/video/9808827/',
  },
} satisfies Record<string, HeroVideo>;

/**
 * Background video per step, independent of the hero text phases.
 * Steps that share a clip keep it playing (no restart) as the form moves on.
 * Blocked screens have none and fall back to the shape art.
 */
export const VIDEO_FOR_STEP: Record<OnboardingStep, HeroVideo | undefined> = {
  splash: HERO_VIDEOS.splash,
  'get-started': HERO_VIDEOS.signIn,
  'existing-account': HERO_VIDEOS.signIn,
  'basic-profile': HERO_VIDEOS.profile,
  'selfie-liveness': HERO_VIDEOS.profile,
  'link-public-profile': HERO_VIDEOS.profile,
  'review-submit': HERO_VIDEOS.profile,
  'under-review': HERO_VIDEOS.profile,
  'human-review': HERO_VIDEOS.profile,
  'id-verification': HERO_VIDEOS.profile,
  waitlist: HERO_VIDEOS.profile,
  rejected: HERO_VIDEOS.profile,
  welcome: HERO_VIDEOS.profile,
  'community-rules': HERO_VIDEOS.profile,
  'vibe-dial-tutorial': HERO_VIDEOS.profile,
  'blocked-underage': undefined,
  blocked: undefined,
};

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
