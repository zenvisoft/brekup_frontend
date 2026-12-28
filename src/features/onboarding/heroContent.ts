/**
 * Left-hand hero panel content for the desktop split-screen layout.
 * Steps are grouped into phases, so the hero stays put while the form on the right moves forward.
 *
 * Hero videos (VIDEO_FOR_STEP) are free Pexels clips in /public/home/, played muted and looping.
 * They sit behind the form, so prefer calm, slow-moving footage: busy clips pull attention away from it.
 * With reduced motion the video stays paused on an early frame.
 * Without a video, the panel shows the champagne seal on oxblood.
 */
import type { OnboardingStep } from './types';

export type HeroPhase = 'intro' | 'signin' | 'apply' | 'review' | 'approved' | 'blocked';

export interface HeroContent {
  /** Headline split so the middle part renders as a champagne serif italic accent. */
  headline: [before: string, accent: string, after: string];
  /** Small spaced-capitals line above the headline. */
  eyebrow: string;
  body: string;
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
  // Landing and sign-in: one clip, so it keeps playing (no restart) from the splash into Get started.
  dinner: {
    src: '/home/6839664-uhd_4096_2160_25fps.mp4',
    alt: 'A candlelit table for two with wine, cheese and grapes, hands reaching for the glasses',
    // Slightly left of centre: a tall phone crop then holds the left candle and the bottle,
    // and the wider desktop panel keeps both candles. The hands come in from the sides.
    position: '46% center',
    // Assumed from the file name (Pexels clip id).
    credit: 'https://www.pexels.com/video/6839664/',
  },
  // Application steps 3–5 (Live selfie, Public profile, Review & submit).
  dance: {
    src: '/home/15375836_1080_1920_30fps.mp4',
    alt: 'A crowd dancing together in a cobbled street lined with old balconies',
    // Portrait clip; the dancers fill the lower half, so favour that part of the frame.
    position: 'center 70%',
    // Assumed from the file name (Pexels clip id).
    credit: 'https://www.pexels.com/video/15375836/',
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
 * Blocked screens have none and fall back to the seal.
 */
export const VIDEO_FOR_STEP: Record<OnboardingStep, HeroVideo | undefined> = {
  splash: HERO_VIDEOS.dinner,
  'sign-in': HERO_VIDEOS.profile,
  'get-started': HERO_VIDEOS.dinner,
  'existing-account': HERO_VIDEOS.dinner,
  'basic-profile': HERO_VIDEOS.profile,
  'selfie-liveness': HERO_VIDEOS.dance,
  'link-public-profile': HERO_VIDEOS.dance,
  'review-submit': HERO_VIDEOS.dance,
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
  'sign-in': 'signin',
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
    eyebrow: 'Members only · 18+',
    headline: ['Three minutes. One ', 'stranger', '. Zero small talk.'],
    body: 'Spin your vibe, match with someone on the same wavelength, and decide together if it’s worth keeping in touch.',
  },
  signin: {
    eyebrow: 'Members’ entrance',
    headline: ['Same table. New ', 'stranger', '.'],
    body: 'Your Rolodex, your stolen memes and today’s matches are right where you left them.',
  },
  apply: {
    eyebrow: 'Your application',
    headline: ['Real people only. That’s the ', 'whole point', '.'],
    body: 'Every member is age-checked and verified, so the person on the other side of the call is who they say they are. It takes about three minutes.',
  },
  review: {
    eyebrow: 'Under review',
    headline: ['We keep the room ', 'small', ' on purpose.'],
    body: 'New members join in batches so every call stays safe and the vibe stays right. We’ll let you know the moment there’s news.',
  },
  approved: {
    eyebrow: 'Welcome',
    headline: ['You’re ', 'in', '. Let’s find your people.'],
    body: 'Spin the dial, meet someone new for three minutes, and only keep in touch if you both say yes.',
  },
  blocked: {
    eyebrow: 'Safety first',
    headline: ['Brekup.com only works if it’s ', 'safe', ' for everyone.'],
    body: 'We’re strict about age and identity so every conversation can be fun without worrying about who’s on the other side.',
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
