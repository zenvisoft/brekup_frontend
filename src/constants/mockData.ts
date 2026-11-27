import { DebatePrompt, RolodexContact, Meme, AdminApp, AdminReport } from '../types';

export const DEBATE_PROMPTS: DebatePrompt[] = [
  {
    id: 'dp-1',
    question: 'Is cereal technically a cold soup, or is society lying to itself?',
    category: 'Absurd Food Law',
  },
  {
    id: 'dp-2',
    question: 'Would you rather fight one horse-sized duck or 100 duck-sized horses?',
    category: 'Classic Chaos',
  },
  {
    id: 'dp-3',
    question: 'Should replying "k" in a group chat carry a 24-hour timeout?',
    category: 'Internet Etiquette',
  },
  {
    id: 'dp-4',
    question: 'If animals could talk, which species would be the rudest?',
    category: 'Wildcard',
  },
];

export const INITIAL_ROLODEX: RolodexContact[] = [
  {
    id: 'rol-1',
    alias: 'Neon Mango #412',
    avatarSeed: 'NM',
    badgeColor: '#E5F52D',
    vibeZone: 'Chaotic Energy',
    metDate: 'Nov 18, 2026',
    promptTopic: 'Is cereal technically a cold soup?',
    note: 'Defended cold soup theory for 180s straight. Great energy!',
  },
  {
    id: 'rol-2',
    alias: 'Midnight Chai #109',
    avatarSeed: 'MC',
    badgeColor: '#1769E8',
    vibeZone: 'Low Battery',
    metDate: 'Nov 15, 2026',
    promptTopic: 'Best rainy-day comfort movie?',
    note: 'Recommended 3 indie films. Super chill vibe.',
  },
];

export const INITIAL_MEMES: Meme[] = [
  {
    id: 'm-1',
    mood: 'Low Battery',
    title: 'Social Battery at 4%',
    caption: 'Me entering a 180s call knowing I have a hard exit at 0:00.',
    accent: '#1769E8',
    stolen: true,
  },
  {
    id: 'm-2',
    mood: 'Chaotic Energy',
    title: 'Debate Mode Activated',
    caption: 'When the prompt asks if hotdogs are tacos and you have 2 minutes left.',
    accent: '#FF873D',
    stolen: false,
  },
  {
    id: 'm-3',
    mood: 'Casual Chill',
    title: 'Zero Small Talk',
    caption: 'Skipping "what do you do for work" straight to ranking snacks.',
    accent: '#E5F52D',
    stolen: false,
  },
  {
    id: 'm-4',
    mood: 'Chaotic Energy',
    title: '5-Second Decision Sweat',
    caption: 'Trying to hit Keep in Touch before the 5-second fuse vanishes.',
    accent: '#FF5C55',
    stolen: true,
  },
];

export const INITIAL_APPS: AdminApp[] = [
  {
    id: 'APP-901',
    handle: 'kavya_writes',
    age: 23,
    liveness: 'Verified Selfie',
    inviteCode: 'LATE-NIGHT-24',
    languages: ['English', 'Hindi'],
    promptAnswer: 'I can rank every biscuit in India in under 90 seconds.',
    status: 'Pending',
  },
  {
    id: 'APP-902',
    handle: 'rohan_frames',
    age: 26,
    liveness: 'Verified Selfie',
    inviteCode: 'WAITLIST',
    languages: ['English'],
    promptAnswer: 'Ask me about street photography at 2 AM.',
    status: 'Pending',
  },
];

export const INITIAL_REPORTS: AdminReport[] = [
  {
    id: 'REP-44',
    reportedAlias: 'Turbo Ghost #88',
    reportedMemberId: 'USR-772',
    reason: 'Two distinct approved-member reports within 24h',
    autoAction: 'Auto-Suspended · Awaiting Human Review',
    evidenceStatus: '2 Blurred Safety Frames Attached (Consent Logged)',
  },
];
