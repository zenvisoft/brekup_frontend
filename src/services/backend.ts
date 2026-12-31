/**
 * Where the backend is. The browser calls it directly.
 * To use one on this computer, put VITE_BACKEND_URL=http://localhost:4000 in brekup_frontend/.env.local and restart.
 */
const chosen: string | undefined = (import.meta as any).env?.VITE_BACKEND_URL;
export const BACKEND = (chosen || 'https://brekup-backend.onrender.com').replace(/\/+$/, '');

/** Kept by the browser: who is signed in, and which device this is. Without storage they last until the page closes. */
const memory: Record<string, string> = {};
const slot = (key: string) => ({
  get: (): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return memory[key] ?? null;
    }
  },
  set: (value: string | null) => {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      if (value) memory[key] = value;
      else delete memory[key];
    }
  },
});
export const session = slot('brk-session');
export const device = slot('brk-device');
