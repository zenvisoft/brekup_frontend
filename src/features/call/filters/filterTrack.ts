/**
 * Puts a filter on your camera. The result is an ordinary video track, sent instead of the camera, so the
 * other person sees it too. Everything is drawn on this device.
 *
 * Finding the face takes a moment, and by then you have moved. So the picture waits for its own answer: frames are
 * held back just long enough to be drawn with the face as it was in that very frame. The filter stays on your
 * nose instead of trailing behind it.
 */
import { drawFilter, FilterId } from './filters';
import type { Points } from './tracker';

const LONGEST_SIDE = 640;
const LOOK_SIDE = 256; // size of the picture the face is searched in
const FPS = 24;
const KEEP_MS = 500; // a face lost for longer than this takes the filter with it
const LATE_MS = 20_000;
const HELD = 10; // frames kept back at most
const MAX_WAIT_MS = 240; // longer than this and your lips would visibly trail your voice

export interface FilterTrack {
  track: MediaStreamTrack;
  set: (id: FilterId) => void;
  stop: () => void;
}
/** face: following you. looking: no face in the picture. */
export type FilterStatus = 'loading' | 'face' | 'looking' | 'failed';

export const createFilterTrack = (camera: MediaStreamTrack, onStatus: (s: FilterStatus) => void): FilterTrack => {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream([camera]);
  // On the page but out of sight: some phones pause a video that isn't.
  video.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.01;pointer-events:none';
  video.setAttribute('aria-hidden', 'true');
  document.body.append(video);
  video.play().catch(() => {});

  const canvas = document.createElement('canvas');
  const set = camera.getSettings();
  const first = Math.min(1, LONGEST_SIDE / Math.max(set.width ?? LONGEST_SIDE, set.height ?? 480));
  canvas.width = Math.round((set.width ?? LONGEST_SIDE) * first);
  canvas.height = Math.round((set.height ?? 480) * first);
  const c = canvas.getContext('2d')!;
  const look = document.createElement('canvas');
  const l = look.getContext('2d', { willReadFrequently: true })!;

  let id: FilterId = 'none';
  let since = 0;
  let status: FilterStatus = 'loading';
  const say = (next: FilterStatus) => next !== status && onStatus((status = next));

  let ready = false;
  let busy = false;
  let asked = 0; // when the frame being looked at was taken
  let wait = 90; // how far the picture is held back, following how long an answer takes
  let answers: { at: number; points: Points | null }[] = []; // oldest first
  let latest: Points | null = null;
  let seen = 0;
  const held = Array.from({ length: HELD }, () => ({ at: 0, canvas: document.createElement('canvas') }));
  let next = 0;
  const worker = new Worker(new URL('./filters.worker.ts', import.meta.url), { type: 'module' });
  const fail = (why: unknown) => {
    console.warn('Filters:', why);
    window.clearTimeout(late);
    ready = false;
    answers = [];
    worker.terminate();
    say('failed');
  };
  const late = window.setTimeout(() => !ready && fail('took too long to load'), LATE_MS);
  worker.onerror = (e) => fail(e.message);
  worker.onmessage = ({ data }: MessageEvent<{ type: string; points: Points | null; error?: string }>) => {
    if (data.type === 'failed') return fail(data.error);
    if (data.type === 'ready') {
      ready = true;
      window.clearTimeout(late);
      return;
    }
    busy = false;
    const now = performance.now();
    wait += (Math.min(MAX_WAIT_MS, (now - asked) * 1.15 + 1000 / FPS) - wait) * 0.12;
    if (data.points) {
      const points = data.points;
      if (latest && now - seen < KEEP_MS) {
        // Calm the small trembling of a still face; follow real movement as it is.
        let moved = 0;
        for (let i = 0; i < points.length; i++) moved += Math.abs(points[i] - latest[i]);
        const trust = Math.min(1, 0.4 + (moved / points.length) * 90);
        for (let i = 0; i < points.length; i++) points[i] = latest[i] + (points[i] - latest[i]) * trust;
      }
      latest = points;
      seen = now;
      say('face');
    } else if (now - seen > KEEP_MS) {
      latest = null;
      say('looking');
    }
    answers.push({ at: asked, points: latest });
    if (answers.length > 12) answers.shift();
  };

  /** The face at moment `t`, between the two answers around it. */
  const faceAt = (t: number): Points | null => {
    const after = answers.findIndex((a) => a.at >= t);
    if (after < 0) return answers[answers.length - 1]?.points ?? null;
    const [to, from] = [answers[after], answers[after - 1]];
    if (!from?.points || !to.points) return to.points;
    const part = (t - from.at) / (to.at - from.at || 1);
    return to.points.map((v, i) => from.points![i] + (v - from.points![i]) * part);
  };

  const draw = () => {
    const { videoWidth: vw, videoHeight: vh } = video;
    if (!vw || !vh || video.readyState < 2) return;
    const k = Math.min(1, LONGEST_SIDE / Math.max(vw, vh));
    const [w, h] = [Math.round(vw * k), Math.round(vh * k)];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    const now = performance.now();

    // Take a frame, and have it looked at when the worker is free.
    const slot = held[next];
    next = (next + 1) % HELD;
    if (slot.canvas.width !== w || slot.canvas.height !== h) [slot.canvas.width, slot.canvas.height] = [w, h];
    slot.canvas.getContext('2d')!.drawImage(video, 0, 0, w, h);
    slot.at = now;
    if (ready && !busy) {
      const small = LOOK_SIDE / Math.max(w, h);
      const [lw, lh] = [Math.round(w * small), Math.round(h * small)];
      if (look.width !== lw || look.height !== lh) [look.width, look.height] = [lw, lh];
      l.drawImage(slot.canvas, 0, 0, lw, lh);
      const data = new Uint8Array(l.getImageData(0, 0, lw, lh).data.buffer);
      busy = true;
      asked = now;
      worker.postMessage({ data, width: lw, height: lh }, [data.buffer]);
    }

    // Show the newest frame that has waited long enough (or the oldest one there is).
    let show = slot;
    for (const f of held) {
      if (!f.at || f.canvas.width !== w || f.canvas.height !== h) continue;
      const [due, best] = [f.at <= now - wait, show.at <= now - wait];
      if (due ? !best || f.at > show.at : !best && f.at < show.at) show = f;
    }
    c.drawImage(show.canvas, 0, 0);
    const points = id === 'none' ? null : faceAt(show.at);
    if (points) drawFilter(c, id, show.canvas, w, h, points, now / 1000, (now - since) / 1000);
  };
  c.fillRect(0, 0, canvas.width, canvas.height);
  const [track] = canvas.captureStream(FPS).getVideoTracks();
  const timer = window.setInterval(draw, 1000 / FPS); // not animation frames: those stop when the tab is hidden
  onStatus(status);

  return {
    track,
    set: (chosen) => {
      id = chosen;
      since = performance.now();
    },
    stop: () => {
      window.clearInterval(timer);
      window.clearTimeout(late);
      worker.terminate();
      track.stop();
      video.srcObject = null;
      video.remove();
    },
  };
};
