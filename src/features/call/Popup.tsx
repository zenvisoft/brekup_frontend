/**
 * Popup shell shared by the call's dialogs (Report, Breakup certificate): a native modal <dialog>
 * over a blurred, dimmed page, with the Playground's gradient on solid ink and the pointer-following
 * glow from the search screen inside it.
 *
 * The native dialog gives the focus trap, inert background and Escape for free. Escape and clicks on
 * the blurred backdrop call `onClose`; the parent owns `open`.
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
  /** Max width in px (it shrinks to fit small screens). */
  width?: number;
  /** Padding etc. for the panel. */
  className?: string;
  /** Let content poke out past the panel edges (desktop only; small screens scroll as usual). */
  bleed?: boolean;
  children: React.ReactNode;
}

const CSS = `
  .brk-popup::backdrop { background: rgba(8, 8, 14, 0.45); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2) }
  .brk-popup[open] { animation: brkPopupIn 380ms cubic-bezier(0.22,1,0.36,1) both }
  .brk-popup[open]::backdrop { animation: brkPopupFade 300ms ease both }
  @keyframes brkPopupIn { from { opacity: 0; transform: translateY(16px) scale(0.97) } to { opacity: 1; transform: none } }
  @keyframes brkPopupFade { from { opacity: 0 } to { opacity: 1 } }
  @media (prefers-reduced-motion: reduce) { .brk-popup[open], .brk-popup[open]::backdrop { animation: none } }
`;

export const Popup: React.FC<PopupProps> = ({ open, onClose, labelledBy, describedBy, width = 560, className = 'p-5 sm:p-6', bleed = false, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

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
      className={`brk-popup m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto ${bleed ? 'md:overflow-visible' : ''} rounded-[32px] border border-white/15 bg-transparent p-0 font-body text-brk-text-cream [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      style={{ width: `min(100% - 2rem, ${width}px)` }}
    >
      <style>{CSS}</style>
      <div
        className={`relative isolate rounded-[32px] ${bleed ? 'overflow-hidden md:overflow-visible' : 'overflow-hidden'} ${className}`}
        style={{
          // Same gradient as the Playground panel, laid over solid ink so nothing shows through.
          background:
            'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent)), var(--brk-bg-ink)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 40px 90px -30px rgba(0,0,0,0.9)',
        }}
      >
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-[32px]">
          <FluidGlow color={PINK} contained />
        </div>
        {open && children}
      </div>
    </dialog>
  );
};
