export type AppScreen = 
  | 'invite'               // Screen 1: Invite code & phone
  | 'verify-phone'         // Screen 2: 6-digit OTP verification
  | 'safety-check'         // Screen 3: Live selfie & liveness
  | 'your-vibe'            // Screen 4: 3 conversation starter questions
  | 'lounge'               // Screen 5: The Lounge & Vibe Dial
  | 'matching'             // Screen 6: Finding your table (radar queue)
  | 'call'                 // Screen 7: Live 180s call & Shared Canvas
  | 'keep-in-touch'        // Screen 9: 05s Mutual Spark Keep in Touch
  | 'rolodex-vault'        // Screen 10: Platonic Rolodex & Vault
  | 'breakup-certificate'; // Screen 11: Diner receipt Breakup Certificate

export type VibeMode = 'low-battery' | 'casual-chill' | 'chaotic-energy';
export type VibeType = VibeMode;

export type MoodType = 'hyped' | 'bored' | 'vent' | 'memes' | 'late-night' | 'gaming';

export interface VibeItem {
  id: VibeMode;
  name: string;
  tagline: string;
  angle: number; // For dial rotation
  iconName: 'moon' | 'coffee' | 'zap';
  description: string;
}

export interface VibeConfig {
  id: VibeType;
  label: string;
  angle: number;
  tagline: string;
  color: string;
  accentHex: string;
  glowClass: string;
}

export interface DebatePrompt {
  id: string;
  question: string;
  category: string;
  yesLabel: string;
  noLabel: string;
  initialYesVotes: number;
  initialNoVotes: number;
}

export interface MemeItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  vibe: VibeType;
  tags: string[];
  stealsCount: number;
  rarity: 'Common' | 'Rare' | 'Legendary';
  isStolen?: boolean;
}

export interface RolodexContact {
  id: string;
  handle: string;
  avatarSeed: string;
  vibe: VibeType;
  mood: MoodType;
  connectedAt: string;
  debateTopic: string;
  notes: string[];
  memesShared: number;
  sparkDate: string;
  trustScore: number;
}

export interface UserSession {
  handle: string;
  invitesCount: number;
  trustScore: number;
  approved: boolean;
  ageVerified: boolean;
  onboardingCompleted: boolean;
  strikes: number;
  deviceId: string;
}

export type ViewState = 
  | 'vetting'
  | 'home'
  | 'matching'
  | 'call'
  | 'keep-in-touch'
  | 'breakup'
  | 'rolodex'
  | 'vault'
  | 'courtroom';

export interface StickyNote {
  id: string;
  text: string;
  author: string;
  time: string;
  color: 'purple' | 'mint';
  x?: number;
  y?: number;
}

export interface CanvasMeme {
  id: string;
  title: string;
  captionTop: string;
  captionBottom: string;
  imageUrl: string;
}
