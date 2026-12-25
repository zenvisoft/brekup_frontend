/** The match's video, with their sound. Blurred until their first frame; initials when they have no camera. */
import React, { useEffect, useRef, useState } from 'react';

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

export const RemoteVideo: React.FC<{
  stream: MediaStream | null;
  name: string;
  connecting: boolean;
  problem?: string | null;
  cameraOff: boolean;
  muted: boolean;
  style?: React.CSSProperties;
}> = ({ stream, name, connecting, problem, cameraOff, muted, style }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !stream) return;
    el.srcObject = stream;
    el.play().catch(() => {});
  }, [stream]);

  return (
    <>
      <video
        ref={ref}
        autoPlay
        playsInline
        muted={muted}
        aria-label={`${name}'s video`}
        onResize={(e) => setVisible(e.currentTarget.videoWidth > 0)}
        onPlaying={(e) => setVisible(e.currentTarget.videoWidth > 0)}
        className="h-full w-full object-cover"
        style={{ filter: visible ? undefined : 'blur(28px)', transition: 'filter 900ms ease', ...(style?.filter ? style : {}) }}
      />
      {(!visible || cameraOff) && (
        <div className="absolute inset-0 grid place-items-center bg-lux-oxblood">
          <div className="flex flex-col items-center gap-5 text-center">
            <span className="font-lux-display text-6xl italic text-lux-champagne">{initials(name)}</span>
            <span className="font-lux-label text-[12px] text-lux-taupe">{problem ?? (cameraOff ? 'Camera off' : connecting ? 'Connecting…' : 'No video from them yet')}</span>
          </div>
        </div>
      )}
    </>
  );
};
