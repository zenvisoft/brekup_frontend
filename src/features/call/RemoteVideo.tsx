/**
 * The match's video, with their sound. Initials when they have no camera; blurred while the safety check
 * is not happy with it (see safety/), with a note on why.
 */
import React, { useEffect, useState } from 'react';
import { EyeOff, ShieldAlert } from 'lucide-react';
import type { SafetyStatus } from './safety/useVideoSafety';

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

export const REVEAL_MS = 1600;
const SOFT_BLUR = 'blur(14px)';

const NOTE_BUTTON =
  'h-11 border px-5 font-lux-label text-[12px] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne';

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
  safety: { status: SafetyStatus; blurred: boolean; showAnyway: () => void };
  onReport: () => void;
  /** Small tile (phones): shorter notes that fit it. */
  compact?: boolean;
}> = ({ videoRef, stream, name, connecting, problem, cameraOff, revealed, muted, blurFaces, safety, onReport, compact = false }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) return;
    el.srcObject = stream;
    el.play().catch(() => {});
  }, [stream, videoRef]);

  const covered = !visible || cameraOff;
  const { status } = safety;
  // Heavy: something may be wrong with the picture, or you are reporting it. Soft: waiting for them to reveal,
  // and on until the first check is done, so the reveal is one smooth move from soft to sharp.
  const heavy = !visible || blurFaces || (revealed && safety.blurred && status !== 'checking');
  const soft = !revealed || safety.blurred;

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        aria-label={`${name}'s video`}
        data-safety={status}
        onResize={(e) => setVisible(e.currentTarget.videoWidth > 0)}
        onPlaying={(e) => setVisible(e.currentTarget.videoWidth > 0)}
        className="h-full w-full object-cover"
        // Blurs at once, clears gently. Scaled up so the edge of the blur stays out of view.
        style={
          heavy
            ? { filter: 'blur(48px) saturate(0.7)', transform: 'scale(1.2)' }
            : soft
              ? { filter: SOFT_BLUR, transform: 'scale(1.08)' }
              : { filter: 'blur(0px)', transform: 'scale(1)', transition: `filter ${REVEAL_MS}ms cubic-bezier(0.4,0,0.2,1), transform ${REVEAL_MS}ms cubic-bezier(0.4,0,0.2,1)` }
        }
      />
      {covered && (
        <div className="absolute inset-0 grid place-items-center bg-lux-oxblood">
          <div className={`flex flex-col items-center px-3 text-center ${compact ? 'gap-2 pb-7' : 'gap-5'}`}>
            <span className={`font-lux-display italic text-lux-champagne ${compact ? 'text-[2.6rem] leading-none' : 'text-6xl'}`}>{initials(name)}</span>
            <span className={`font-lux-label text-lux-taupe ${compact ? 'text-[11px] leading-snug' : 'text-[12px]'}`}>{problem ?? (cameraOff ? 'Camera off' : connecting ? 'Connecting…' : 'No video from them yet')}</span>
          </div>
        </div>
      )}
      {!covered && (!revealed || status === 'checking') && (
        <div
          role="status"
          className={`absolute z-[1] flex items-center gap-2 border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-onyx)_60%,transparent)] font-lux-label text-lux-ivory backdrop-blur-md ${
            compact ? 'left-2 top-2 px-2 py-1 text-[11px]' : 'left-5 top-32 px-3 py-1.5 text-[12px] sm:left-7 sm:top-40 lg:left-auto lg:right-6 lg:top-6'
          }`}
        >
          <EyeOff size={13} strokeWidth={1.5} className="text-lux-champagne" /> {revealed ? 'Revealing' : compact ? 'Blurred' : 'Not revealed yet'}
        </div>
      )}
      {!covered && revealed && safety.blurred && status !== 'checking' && (
        <div
          role="status"
          className={`absolute inset-0 z-[1] grid place-items-center bg-[color-mix(in_srgb,var(--lux-onyx)_60%,transparent)] text-center ${compact ? 'px-2 pb-6' : 'px-6'}`}
        >
          <div className="flex max-w-[19rem] flex-col items-center">
            <ShieldAlert size={26} strokeWidth={1.25} className="text-lux-champagne" />
            <div className={`font-lux-display italic leading-tight text-lux-ivory ${compact ? 'mt-2 text-[1.1rem]' : 'mt-3 text-[1.6rem]'}`}>{status === 'hidden' ? 'Hidden for your safety' : 'Video not checked'}</div>
            <p className={`text-lux-ivory ${compact ? 'mt-1 text-[12px] leading-snug' : 'mt-2 text-[14px] leading-relaxed'}`}>
              {status === 'hidden'
                ? compact
                  ? 'May be nudity. Comes back once it looks fine.'
                  : 'This may be nudity. The video comes back by itself once it looks fine.'
                : compact
                  ? 'Nudity can’t be blurred on this device.'
                  : 'The safety check doesn’t work on this device, so nudity can’t be blurred for you.'}
            </p>
            <button
              type="button"
              onClick={status === 'hidden' ? onReport : safety.showAnyway}
              className={`${NOTE_BUTTON} ${compact ? 'mt-2' : 'mt-4'} border-lux-champagne bg-lux-champagne text-lux-onyx hover:bg-transparent hover:text-lux-champagne`}
            >
              {status === 'hidden' ? 'Report' : 'Show video'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
