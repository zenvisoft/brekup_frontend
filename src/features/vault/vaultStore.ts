/** Meme Vault: posts stolen on a call. Kept on the server only, never on the device (PRD 5.5). */
import { http } from '../../services/api';
import type { Post } from '../call/posts';

/** Base Vault capacity for free members (PRD 7: expansions are paid). The server enforces it. */
export const VAULT_CAPACITY = 50;

export type VaultItem = Post & {
  postId: string;
  stolenAt: number;
  /** Anonymous handle of the person who showed it on the call. */
  from: string;
  /** What you were arguing about at the time. */
  debate?: string;
};

export const fetchVault = () => http.get<{ items: VaultItem[] }>('/me/vault').then((r) => r.items);
/** Steal something your match showed you. */
export const stealPost = (callId: string, postId: string) => http.post<VaultItem>('/me/vault', { callId, postId });
/** Let a meme go. */
export const releaseItem = (id: string) => http.del(`/me/vault/${id}`);
