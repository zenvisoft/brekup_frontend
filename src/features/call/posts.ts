/** Things shown on a call and kept in the Meme Vault. New ones are memes; older Vaults may hold the other kinds. */
import { Instagram, Laugh, type LucideIcon, Music, Twitter, Youtube } from 'lucide-react';
import type { Meme } from './memes/types';

export type Source = 'meme' | 'instagram' | 'youtube' | 'x' | 'spotify';

export interface Post {
  id: string;
  source: Source;
  handle: string;
  time: string;
  text: string;
  /** Drawn by the app from this recipe. */
  meme?: Meme;
  /** Picture or video thumbnail. */
  media?: string;
  /** Spotify: the track. */
  track?: { title: string; artist: string };
  /** Like count, where the source has likes. */
  likes?: string;
}

export const SOURCES: Record<Source, { label: string; Icon: LucideIcon }> = {
  meme: { label: 'Meme', Icon: Laugh },
  instagram: { label: 'Instagram', Icon: Instagram },
  youtube: { label: 'YouTube', Icon: Youtube },
  x: { label: 'X', Icon: Twitter },
  spotify: { label: 'Spotify', Icon: Music },
};
