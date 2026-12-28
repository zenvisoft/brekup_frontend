/** The page's side of the safety worker. One worker is shared by all calls and loaded while you wait for a match. */
import type { Frame } from './model';
import type { Scan } from './policy';

export interface Checker {
  ready: Promise<void>;
  scan: (frame: Frame, turn: number | null) => Promise<Scan>;
}

const SCAN_TIMEOUT_MS = 15_000;

let current: Checker | null = null;

const create = (): Checker => {
  const worker = new Worker(new URL('./safety.worker.ts', import.meta.url), { type: 'module' });
  const waiting = new Map<number, { resolve: (s: Scan) => void; reject: (e: Error) => void }>();
  let nextId = 0;
  let broken: Error | null = null;
  let resolveReady!: () => void;
  let rejectReady!: (e: Error) => void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  ready.catch(() => {}); // whoever scans hears about it

  const checker: Checker = {
    ready,
    scan: (frame, turn) =>
      new Promise((resolve, reject) => {
        if (broken) return reject(broken);
        const id = nextId++;
        const timer = window.setTimeout(() => fail('The safety check stopped answering'), SCAN_TIMEOUT_MS);
        waiting.set(id, {
          resolve: (s) => (window.clearTimeout(timer), resolve(s)),
          reject: (e) => (window.clearTimeout(timer), reject(e)),
        });
        worker.postMessage({ id, frame, turn }, [frame.data.buffer as ArrayBuffer]);
      }),
  };
  const fail = (why: string) => {
    if (broken) return;
    broken = new Error(why);
    console.warn('Video safety check:', why);
    worker.terminate();
    rejectReady(broken);
    waiting.forEach((w) => w.reject(broken!));
    waiting.clear();
    if (current === checker) current = null; // the next try starts a fresh one
  };
  worker.onmessage = ({ data }) => {
    if (data.type === 'ready') resolveReady();
    else if (data.type === 'failed') fail(data.error);
    else {
      waiting.get(data.id)?.resolve(data.scan);
      waiting.delete(data.id);
    }
  };
  worker.onerror = (e) => fail(e.message || 'The safety check could not start');
  return checker;
};

/** The shared checker; the first call starts loading it. */
export const safetyChecker = () => (current ??= create());
