/** DEV-ONLY, in the preview call: what the nudity check sees, and a button to see the blur without needing a reason. */
import React from 'react';
import type { useVideoSafety } from './useVideoSafety';

const pct = (n = 0) => `${Math.round(n * 100)}%`;

export const SafetyDevPanel: React.FC<{ safety: ReturnType<typeof useVideoSafety> }> = ({ safety: { status, last, pretend } }) => (
  <div className="fixed left-10 top-24 z-30 w-48 border border-lux-line bg-lux-surface p-3 font-lux-body text-[12px] leading-relaxed text-lux-ivory">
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
);
