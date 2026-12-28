/**
 * Watches the video you receive and says when to blur it. Everything happens on your own device:
 * pictures from the video are checked in memory, never saved and never sent.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { safetyChecker } from './checker';
import { next, Phase, recheck, Safety, Scan, START } from './policy';

const EVERY_MS = 600; // start of one check to the start of the next, if the device keeps up
const LONGEST_SIDE = 448;
const SLOW_MS = 900; // checks slower than this skip the close-up
const START_TIMEOUT_MS = 25_000;
// When they reveal, the last coarse blurred pictures are still arriving. They look like bare skin to the model.
const SETTLE_MS = 500; // wait before the first check
const GRACE_MS = 2500; // until then a find keeps the video softly blurred and starts over, without the warning

/** unavailable: the check can't run here, so you decide whether to see the video. */
export type SafetyStatus = Phase | 'unavailable';

export const useVideoSafety = (video: React.RefObject<HTMLVideoElement>, stream: MediaStream | null, cameraOff: boolean) => {
  const [status, setStatus] = useState<SafetyStatus>('checking');
  const [anyway, setAnyway] = useState(false);
  /** The latest result and how long it took; for the development panel. */
  const [last, setLast] = useState<{ scan: Scan; ms: number } | null>(null);
  const safety = useRef<Safety>(START);
  const pretendUntil = useRef(0);

  useEffect(() => {
    if (!stream || cameraOff) return;
    let stopped = false;
    let timer = 0;
    let turn = 0;
    let ms = 0;
    const opened = performance.now();
    let looked = 0; // when a check last finished
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const show = (s: Safety) => {
      safety.current = s;
      setStatus(s.phase);
    };
    show(recheck(safety.current));

    const picture = () => {
      const el = video.current;
      if (!ctx || !el || el.srcObject !== stream || el.readyState < 2 || !el.videoWidth) return null;
      const k = Math.min(1, LONGEST_SIDE / Math.max(el.videoWidth, el.videoHeight));
      const width = Math.max(1, Math.round(el.videoWidth * k));
      const height = Math.max(1, Math.round(el.videoHeight * k));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.drawImage(el, 0, 0, width, height);
      return { data: new Uint8Array(ctx.getImageData(0, 0, width, height).data.buffer), width, height };
    };

    const check = async () => {
      const began = performance.now();
      try {
        const frame = picture();
        if (frame) {
          const scan = await checker.scan(frame, ms > SLOW_MS ? null : turn++);
          if (stopped) return;
          const now = performance.now();
          ms = now - began;
          if (now < pretendUntil.current) scan.views[0].explicit = 1;
          // A long gap (the computer slept, the tab was frozen) means we don't know what is on screen now.
          const before = looked && now - looked > Math.max(6000, ms * 3) ? recheck(safety.current) : safety.current;
          looked = now;
          setLast({ scan, ms });
          const after = next(before, scan, now);
          const early = before.phase === 'checking' && after.phase === 'hidden' && now - opened < GRACE_MS;
          show(early ? recheck(before) : after);
        }
      } catch {
        if (!stopped) setStatus('unavailable');
        return;
      }
      // Rest at least a third of the time a check takes, so a slow phone stays usable.
      timer = window.setTimeout(check, Math.max(EVERY_MS - (performance.now() - began), ms / 3, 50));
    };

    const checker = safetyChecker();
    const late = window.setTimeout(() => !stopped && setStatus('unavailable'), START_TIMEOUT_MS);
    checker.ready.then(
      () => {
        window.clearTimeout(late);
        if (!stopped) {
          setStatus(safety.current.phase); // it did start after all
          timer = window.setTimeout(check, Math.max(0, SETTLE_MS - (performance.now() - opened)));
        }
      },
      () => {
        window.clearTimeout(late);
        if (!stopped) setStatus('unavailable');
      },
    );
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(late);
    };
  }, [video, stream, cameraOff]);

  const showAnyway = useCallback(() => setAnyway(true), []);
  /** Development only: act as if something was found for a moment. */
  const pretend = useCallback(() => void (pretendUntil.current = performance.now() + 2500), []);

  return { status, blurred: status === 'unavailable' ? !anyway : status !== 'clear', showAnyway, last, pretend };
};
