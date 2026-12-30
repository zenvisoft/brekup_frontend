/** DEV-ONLY, in the preview call: what the nudity check sees, and a button to see the blur without needing a reason. */
import React, { useState } from 'react';
import type { useVideoSafety } from './useVideoSafety';

const pct = (n = 0) => `${Math.round(n * 100)}%`;

export const SafetyDevPanel: React.FC<{
  safety: ReturnType<typeof useVideoSafety>;
  /** Phones: a small button until it is needed, so it covers nothing. */
  compact?: boolean;
}> = ({ safety: { status, last, pretend }, compact = false }) => {
  const [open, setOpen] = useState(false);
  return (
  <>
  {compact && (
    <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Nudity check (dev)" className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-30 grid h-10 w-10 place-items-center text-[11px] text-lux-taupe">
      Dev
    </button>
  )}
  {(!compact || open) && (
  <div className={`fixed ${compact ? 'bottom-20 left-3' : 'left-10 top-24'} z-30 w-48 border border-lux-line bg-lux-surface p-3 font-lux-body text-[12px] leading-relaxed text-lux-ivory`}>
    <div className="text-lux-champagne">Nudity check (dev)</div>
    <div>Status: {status}</div>
    {last && (
      <>
        <div>Nudity: {pct(last.scan.views[0].explicit)} / {pct(last.scan.views[1].explicit)}</div>
        <div>Close-up: {last.scan.close ? pct(last.scan.close.explicit) : 'skipped'}</div>
        <div>Face: {pct(last.scan.face)}</div>
        <div>Took {Math.round(last.ms)} ms</div>
      </>
    )}
    <button type="button" onClick={pretend} className="mt-2 h-9 w-full border border-lux-champagne text-lux-champagne">
      Test the blur
    </button>
  </div>
  )}
  </>
  );
};
