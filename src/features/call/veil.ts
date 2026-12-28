/**
 * Your camera before you reveal your face: live and moving, but too coarse to make out who you are. It is made
 * on this device and sent instead of the real picture, so nobody can undo the blur on the other side.
 */
const DOTS = 28; // colour samples along the longer side: you see them move and gesture, not their features
const SIDE = 320;
const FPS = 24;

/** Null when this browser can't do it; then no video is sent until you reveal. */
export const createVeil = (camera: MediaStreamTrack): { track: MediaStreamTrack; stop: () => void } | null => {
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.srcObject = new MediaStream([camera]);
    // On the page but out of sight: some phones pause a video that isn't.
    video.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.01;pointer-events:none';
    video.setAttribute('aria-hidden', 'true');
    document.body.append(video);
    video.play().catch(() => {});

    const mid = document.createElement('canvas'); // halfway, so the dots don't flicker when you move
    const small = document.createElement('canvas');
    const big = document.createElement('canvas');
    big.width = SIDE;
    big.height = SIDE * 0.75;
    const m = mid.getContext('2d')!;
    const s = small.getContext('2d')!;
    const b = big.getContext('2d')!;
    const draw = () => {
      const { videoWidth: w, videoHeight: h } = video;
      if (!w || !h) return b.fillRect(0, 0, big.width, big.height);
      const k = Math.max(w, h);
      const size = (side: number, n: number) => Math.max(2, Math.round((side * n) / k / 2) * 2);
      const [dotsW, dotsH] = [size(w, DOTS), size(h, DOTS)];
      if (small.width !== dotsW || small.height !== dotsH) {
        big.width = size(w, SIDE);
        big.height = size(h, SIDE);
        mid.width = dotsW * 4;
        mid.height = dotsH * 4;
        small.width = dotsW;
        small.height = dotsH;
      }
      m.imageSmoothingQuality = 'high';
      m.drawImage(video, 0, 0, mid.width, mid.height);
      s.imageSmoothingQuality = 'high';
      s.drawImage(mid, 0, 0, small.width, small.height);
      b.imageSmoothingEnabled = true;
      b.drawImage(small, 0, 0, big.width, big.height);
    };
    draw();
    const [track] = big.captureStream(FPS).getVideoTracks();
    const timer = window.setInterval(draw, 1000 / FPS);
    return {
      track,
      stop: () => {
        window.clearInterval(timer);
        track.stop();
        video.srcObject = null;
        video.remove();
      },
    };
  } catch (e) {
    console.warn('Could not blur the camera; sending no video until it is revealed.', e);
    return null;
  }
};
