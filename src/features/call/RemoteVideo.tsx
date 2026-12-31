/**
 * The match's video, with their sound. Initials when they have no camera; blurred until they
 * reveal themselves, or while you report them.
 */
import React, { useEffect, useRef, useState } from 'react';
import { EyeOff } from 'lucide-react';

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

export const REVEAL_MS = 1600;
const SOFT_BLUR = 'blur(14px)';
/** At least this much of their picture stays in view, however different their screen is from yours. */
const KEEP_WIDTH = 0.42;
const KEEP_HEIGHT = 0.55;

export const RemoteVideo: React.FC<{
  videoRef: React.RefObject<HTMLVideoElement>;
  stream: MediaStream | null;
  name: string;
  connecting: boolean;
  problem?: string | null;
  cameraOff: boolean;
  /** They tapped "Reveal my face". Until then only a blur arrives. */
  revealed: boolean;
  muted: boolean;
  /** You blurred it yourself (reporting). */
  blurFaces: boolean;
}> = ({ videoRef, stream, name, connecting, problem, cameraOff, revealed, muted, blurFaces }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) return;
    el.srcObject = stream;
    el.play().catch(() => {});
  }, [stream, videoRef]);

  // Their picture fills the space, unless that would cut off most of it (an upright phone on a wide screen, or the
  // other way round). Then it is only partly cropped, over a soft copy of itself.
  const box = useRef<HTMLDivElement>(null);
  const soft = useRef<HTMLVideoElement>(null);
  const [shape, setShape] = useState(0); // width / height of their picture
  const [space, setSpace] = useState(0); // and of the room for it
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.clientHeight && setSpace(el.clientWidth / el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const tall = shape > 0 && shape / space < KEEP_HEIGHT; // bars left and right
  const flat = shape > 0 && space / shape < KEEP_WIDTH; // bars above and below
  const fitted = space > 0 && (tall || flat);
  useEffect(() => {
    const el = soft.current;
    if (!el || !stream) return;
    el.muted = true;
    el.srcObject = stream;
    el.play().catch(() => {});
  }, [fitted, stream]);
  const measure = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const { videoWidth: w, videoHeight: h } = e.currentTarget;
    setVisible(w > 0);
    if (w && h) setShape(w / h);
  };

  const covered = !visible || cameraOff;
  // Heavy: no picture yet, or you are reporting it. Soft: waiting for them to reveal.
  const heavy = !visible || blurFaces;

  return (
    <div ref={box} className="absolute inset-0 grid place-items-center overflow-hidden bg-lux-onyx">
      {fitted && !covered && <video ref={soft} autoPlay playsInline muted aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60" style={{ filter: 'blur(36px)' }} />}
      <div
        className="relative overflow-hidden"
        style={{
          width: fitted && tall ? `${(shape / KEEP_HEIGHT / space) * 100}%` : '100%',
          height: fitted && flat ? `${(space / (shape * KEEP_WIDTH)) * 100}%` : '100%',
          // Its edges melt into the soft copy
          maskImage: fitted ? `linear-gradient(to ${tall ? 'right' : 'bottom'}, transparent, #000 9%, #000 91%, transparent)` : undefined,
          WebkitMaskImage: fitted ? `linear-gradient(to ${tall ? 'right' : 'bottom'}, transparent, #000 9%, #000 91%, transparent)` : undefined,
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          aria-label={`${name}'s video`}
          onResize={measure}
          onPlaying={measure}
          className="h-full w-full object-cover"
          // Blurs at once, clears gently. Scaled up so the edge of the blur stays out of view.
          style={
            heavy
              ? { filter: 'blur(48px) saturate(0.7)', transform: 'scale(1.2)' }
              : !revealed
                ? { filter: SOFT_BLUR, transform: 'scale(1.08)' }
                : { filter: 'blur(0px)', transform: 'scale(1)', transition: `filter ${REVEAL_MS}ms cubic-bezier(0.4,0,0.2,1), transform ${REVEAL_MS}ms cubic-bezier(0.4,0,0.2,1)` }
          }
        />
      </div>
      {covered && (
        <div className="absolute inset-0 grid place-items-center bg-lux-oxblood">
          <div className="flex flex-col items-center px-3 text-center gap-4">
            <span className="font-lux-display italic text-lux-champagne text-[3.2rem] leading-none">{initials(name)}</span>
            <span className="font-lux-label text-lux-taupe text-[12px]">{problem ?? (cameraOff ? 'Camera off' : connecting ? 'Connecting…' : 'No video from them yet')}</span>
          </div>
        </div>
      )}
      {!covered && !revealed && (
        <div
          role="status"
          className="absolute left-4 top-[5.25rem] z-[1] flex items-center gap-2 border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-onyx)_60%,transparent)] px-2.5 py-1 font-lux-label text-[11px] text-lux-ivory backdrop-blur-md sm:left-6 lg:top-[6.5rem]"
        >
          <EyeOff size={13} strokeWidth={1.5} className="text-lux-champagne" /> Not revealed yet
        </div>
      )}
    </div>
  );
};
