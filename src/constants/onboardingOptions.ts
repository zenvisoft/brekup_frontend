/**
 * Static onboarding content. Mock data for now.
 * TODO(backend): languages / interests / rules may come from a config endpoint
 *                (GET /config/onboarding) so they can change without an app release.
 */

export const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi', 'Kannada', 'Malayalam', 'Gujarati', 'Punjabi'];

export const INTEREST_OPTIONS = [
  'Hot takes',
  'Music',
  'Movies & TV',
  'Gaming',
  'Startups',
  'Cricket',
  'Football',
  'Food',
  'Travel',
  'Memes',
  'Books',
  'Fitness',
  'Art & design',
  'Tech',
  'Philosophy',
  'Comedy',
];

export const COMMUNITY_RULES_VERSION = '2026-11-v1';

export const COMMUNITY_RULES: { title: string; body: string }[] = [
  { title: 'Keep it platonic', body: 'Brekup.com is for conversations, not hookups. No flirting, no sexual content, ever.' },
  { title: 'Respect, always', body: 'No hate, harassment, threats or slurs. Disagree with the take, not the person.' },
  { title: 'No recording', body: 'Screenshots, screen recordings and second-device filming get you banned.' },
  { title: 'Stay on camera, stay yourself', body: 'Show your real face. No pre-recorded video, filters that hide you, or impersonation.' },
  { title: 'Keep personal info private', body: 'Don’t ask for or share phone numbers, addresses or socials during calls.' },
  { title: 'Report, don’t retaliate', body: 'If something feels off, end the call and report it. Our team reviews every report.' },
];

export const VIBE_DIAL_ZONES = [
  // Same three moods and thresholds as utils/vibeHelpers.ts.
  { max: 33, label: 'Low battery', color: 'cobalt', tagline: 'Quiet company. Zero small-talk pressure.' },
  { max: 66, label: 'Casual chill', color: 'lime', tagline: 'Easy laughs. Zero agenda.' },
  { max: 100, label: 'Chaotic energy', color: 'cherry', tagline: 'Hot takes. Fast laughs. Main-character energy.' },
] as const;
