import { VibeDetails } from '../types';

// --- BRAND & MOOD HELPERS ---
export const getVibeDetails = (val: number): VibeDetails => {
  if (val <= 33) {
    return {
      zone: 'Low Battery',
      emoji: '🪫',
      color: '#1769E8',
      glow: 'rgba(23, 105, 232, 0.24)',
      textColor: '#FFFFFF',
      tagline: 'Quiet company, late-night tea, zero small-talk pressure.',
      subtags: ['Late-Night Tea', 'Lo-Fi Brainrot', 'Quiet Company', 'Overthinking'],
    };
  }
  if (val <= 66) {
    return {
      zone: 'Casual Chill',
      emoji: '✌️',
      color: '#E5F52D',
      glow: 'rgba(229, 245, 45, 0.34)',
      textColor: '#252525',
      tagline: 'Easy banter, hot takes, and spontaneous curiosity.',
      subtags: ['Shower Thoughts', 'Music Swap', 'Coffee Break', 'Storytime'],
    };
  }
  return {
    zone: 'Chaotic Energy',
    emoji: '🔥',
    color: '#FF873D',
    glow: 'rgba(255, 135, 61, 0.28)',
    textColor: '#252525',
    tagline: 'Unhinged debates, rapid-fire laughs, pure main-character energy.',
    subtags: ['Hot Takes', 'Conspiracy Hour', 'Fast Talker', 'Pure Chaos'],
  };
};
