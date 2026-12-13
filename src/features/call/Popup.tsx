/**
 * Popup shell shared by every dialog in the app (Report, Keep in touch, Breakup certificate, the Vault's
 * meme): a native modal <dialog> over a blurred, dimmed page.
 *
 * Desktop: a centred panel. Phones (under 640px): a bottom sheet, the same as the call's Playground drawer:
 * full width, anchored to the bottom, always 90% of the screen tall (content scrolls inside), sliding up, with a grab handle you can
 * swipe down to close.
 *
 * The native dialog gives the focus trap, inert background and Escape for free. Escape, clicks on the
 * blurred backdrop and a swipe down call `onClose`; the parent owns `open`.
 */
import React, { useEffect, useRef } from 'react';
import { FluidGlow } from './FluidGlow';
import { PINK } from './Playground';

export interface PopupProps {
  open: boolean;
  onClose: () => void;
  /** id of the popup's heading. */
  labelledBy: string;
  /** id of the popup's description, if any. */
  describedBy?: string;
  /** Max width in px on desktop. Phones always get the full width. */
  width?: number;
  /** Padding etc. for the panel. */
  className?: string;
  /** Let content poke out past the panel edges (desktop only; small screens scroll as usual). */
  bleed?: boolean;
  /**
   * Luxury theme: square corners, onyx panel with a faint oxblood wash, a champagne hairline frame,
   * and a quieter garnet / champagne glow.
   */
  lux?: boolean;
  children: React.ReactNode;
}

/** How far (px) a swipe down on the handle must travel to close the sheet. */
const CLOSE_AFTER = 110;

const CSS = `
  .brk-popup-lux::backdrop { background: color-mix(in srgb, #0A0708 62%, transparent); backdrop-filter: blur(16px) saturate(0.7); -webkit-backdrop-filter: blur(16px) saturate(0.7) }
  .brk-popup::backdrop { background: rgba(8, 8, 14, 0.45); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2) }
  .brk-popup[open] { animation: brkPopupIn 380ms cubic-bezier(0.22,1,0.36,1) both }
  .brk-popup[open]::backdrop { animation: brkPopupFade 300ms ease both }
  @keyframes brkPopupIn { from { opacity: 0; transform: translateY(16px) scale(0.97) } to { opacity: 1; transform: none } }
  @keyframes brkSheetIn { from { transform: translateY(100%) } to { transform: none } }
  @keyframes brkPopupFade { from { opacity: 0 } to { opacity: 1 } }

  /* Phones: a bottom sheet */
  @media (max-width: 639.98px) {
    .brk-popup {
      margin: auto 0 0 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      height: 90dvh !important;
      max-height: 90dvh !important;
      border-radius: 0 !important;
      border-left-width: 0 !important;
      border-right-width: 0 !important;
      border-bottom-width: 0 !important;
    }
    .brk-popup[open] { animation: brkSheetIn 460ms cubic-bezier(0.22,1,0.36,1) both }
    .brk-popup .brk-popup-panel {
      border-radius: 0 !important;
      padding-top: 2.25rem !important; /* room for the handle */
      padding-bottom: max(1.5rem, env(safe-area-inset-bottom)) !important;
      min-height: 100%; /* short content: the panel still fills the sheet */
    }
  }
  @media (prefers-reduced-motion: reduce) { .brk-popup[open], .brk-popup[open]::backdrop { animation: none } }
`;

export const Popup: React.FC<PopupProps> = ({ open, onClose, labelledBy, describedBy, width = 560, className = 'p-5 sm:p-6', bleed = false, lux = false, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.style.transform = '';
      el.style.transition = '';
      el.showModal();
      el.scrollTop = 0;
    } else if (!open && el.open) el.close();
  }, [open]);

  /* Swipe down on the handle (phones) to close. The sheet follows the finger, then either closes or springs back. */
  const onHandleDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, dy: 0 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture isn't essential; the drag still works while the finger stays on the handle */
    }
    if (ref.current) ref.current.style.transition = 'none';
  };
  const onHandleMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !ref.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    ref.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onHandleUp = () => {
    const d = drag.current;
    drag.current = null;
    const el = ref.current;
    if (!d || !el) return;
    el.style.transition = 'transform 300ms cubic-bezier(0.22,1,0.36,1)';
    if (d.dy > CLOSE_AFTER) {
      el.style.transform = 'translateY(100%)';
      window.setTimeout(onClose, 220);
    } else el.style.transform = '';
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`brk-popup m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto ${bleed ? 'md:overflow-visible' : ''} bg-transparent p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        lux
          ? 'brk-popup-lux border border-lux-line font-lux-body text-lux-ivory antialiased'
          : 'rounded-[32px] border border-white/15 font-body text-brk-text-cream'
      }`}
      style={{ width: `min(100% - 2rem, ${width}px)` }}
    >
      <style>{CSS}</style>
      <div
        className={`brk-popup-panel relative isolate ${lux ? '' : 'rounded-[32px]'} ${bleed ? 'overflow-hidden md:overflow-visible' : 'overflow-hidden'} ${className}`}
        style={{
          background: lux
            ? 'radial-gradient(80% 50% at 0% 0%, color-mix(in srgb, var(--lux-oxblood) 80%, transparent), transparent 70%), var(--lux-onyx)'
            : // Same gradient as the Playground panel, laid over solid ink so nothing shows through.
              'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent)), var(--brk-bg-ink)',
          boxShadow: lux ? '0 40px 90px -30px rgba(0,0,0,0.95)' : 'inset 0 1px 0 rgba(255,255,255,0.18), 0 40px 90px -30px rgba(0,0,0,0.9)',
        }}
      >
        {/* Grab handle (phones): swipe down to close */}
        <div
          aria-hidden="true"
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          // Centre only, so it never sits over a close button in a corner.
          className="absolute left-1/2 top-0 z-20 flex h-8 w-32 -translate-x-1/2 cursor-grab touch-none justify-center pt-2.5 active:cursor-grabbing sm:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-lux-line" />
        </div>
        <div className={`absolute inset-0 -z-10 overflow-hidden ${lux ? '' : 'rounded-[32px]'}`}>
          <FluidGlow color={lux ? 'var(--lux-garnet)' : PINK} contained lux={lux} />
        </div>
        {/* Lux: inner champagne hairline frame (desktop; on a sheet it would box in the handle) */}
        {lux && <div aria-hidden="true" className="pointer-events-none absolute inset-2 -z-10 hidden border border-lux-line-soft sm:block" />}
        {open && children}
      </div>
    </dialog>
  );
};
