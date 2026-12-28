/**
 * DEV-ONLY: a pretend call, so the call screens can be checked without a second member. Your camera is
 * real; the partner is
 * your own camera again (to try the nudity blur) and simply answers. Nothing reaches the backend and no match is used up.
 */
import type { CallSession, MatchFound } from '../../services/realtime';
import type { DebatePrompt } from '../../types';

const CALL_ID = 'preview';

export const createPreviewSession = (debates: DebatePrompt[]): CallSession => {
  const listeners = new Map<string, Set<(d: any) => void>>();
  const emit = (event: string, data: Record<string, unknown>, delay = 0) =>
    window.setTimeout(() => listeners.get(event)?.forEach((fn) => fn({ callId: CALL_ID, ...data })), delay);
  const match: MatchFound = {
    callId: CALL_ID,
    partner: { handle: 'Preview-PRTN', vibe: 'Casual chill', language: 'English' },
    initiator: false,
    debates,
    callSeconds: 180,
    keepSeconds: 5,
    iceServers: [],
  };
  let startedAt = 0;
  let ended = false;
  const end = (reason: string) => {
    if (ended) return;
    ended = true;
    emit('call:ended', { reason, seconds: Math.round((Date.now() - startedAt) / 1000), decide: true });
  };
  return {
    ...match,
    on: (event, fn) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(fn);
      return () => void listeners.get(event)!.delete(fn);
    },
    send: (event, data: any = {}) => {
      if (event === 'call:ready' && !startedAt) {
        startedAt = Date.now();
        emit('call:started', { agora: null }, 600);
        emit('call:reveal', {}, 5000);
        window.setTimeout(() => end('time-up'), 180_600);
      }
      if (event === 'call:end' && !data.skip) end('left');
      if (event === 'call:safety') emit('call:safety', { hidden: data.hidden }); // you are also the one being hidden
      if (event === 'call:share') {
        const post = data.post ?? { id: `own-${Date.now()}`, source: 'meme', handle: 'You', time: '', text: '', meme: { cat: 'own', ...data.made } };
        emit('call:shared', { ref: data.ref, post }, 80);
        [0, 2, 0].forEach((kind, i) => emit('call:react', { kind }, 1500 + i * 260));
      }
      if (event === 'call:vote') emit('call:vote', { debateId: data.debateId, mine: data.vote, theirs: Math.random() < 0.5 ? 'yes' : 'no' }, 900);
      if (event === 'call:pick') emit('call:pick', { round: data.round, theirs: Math.random() < 0.5 ? 0 : 1 }, 900);
      if (event === 'call:choice') emit('call:result', { mutual: data.keep }, 1200);
    },
  };
};
