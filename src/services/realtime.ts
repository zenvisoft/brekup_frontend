/**
 * Live connection (Socket.io): lounge presence, matching, and everything that happens during a call.
 * Video itself does not come through here; see features/call/useCallConnection.ts.
 */
import { io, Socket } from 'socket.io-client';
import type { DebatePrompt } from '../types';
import { BACKEND, session } from './backend';

export const socket: Socket = io(BACKEND, { autoConnect: false, auth: (send) => send({ token: session.get() }) });

// The server could not reach its database just then: Socket.io does not try again by itself after a refusal.
socket.on('connect_error', (e) => {
  if (e.message === 'try-again') window.setTimeout(() => socket.connect(), 3000);
});

/** Subscribe; returns the unsubscribe function, so it can be returned from useEffect. */
export const listen = (event: string, fn: (data: any) => void) => {
  socket.on(event, fn);
  return () => {
    socket.off(event, fn);
  };
};

export interface MatchFound {
  callId: string;
  partner: { handle: string; vibe: string; language: string };
  /** This side makes the first video offer. */
  initiator: boolean;
  /** Same cards, same order, on both screens. */
  debates: DebatePrompt[];
  callSeconds: number;
  keepSeconds: number;
  iceServers: RTCIceServer[];
}

export interface CallEnded {
  reason: 'time-up' | 'left' | 'not-connected' | 'safety';
  seconds: number;
  /** True when the Keep in Touch choice follows. */
  decide: boolean;
}

/** One call: events and messages that belong to it only. */
export interface CallSession extends MatchFound {
  on: (event: string, fn: (data: any) => void) => () => void;
  send: (event: string, data?: Record<string, unknown>) => void;
}

export const createSession = (match: MatchFound): CallSession => ({
  ...match,
  on: (event, fn) => listen(event, (d) => d?.callId === match.callId && fn(d)),
  send: (event, data = {}) => {
    socket.emit(event, { callId: match.callId, ...data });
  },
});
