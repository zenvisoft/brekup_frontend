/**
 * The one place errors are shown: a toast that slides down from the top of the screen.
 *
 * Call `showError(message)` from anywhere; <ErrorToast /> is mounted once, in App. It never blocks the page.
 * It leaves by itself, or when closed or swiped up. One with an action stays until it is used, closed, or the
 * screen changes (`hideError`). A new error replaces the one on screen.
 *
 * It is a popover, so it sits above open dialogs. A modal dialog also makes everything outside it unclickable,
 * so while one is open the toast is rendered inside it.
 */
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface ErrorOptions {
  /** Headline. Say what went wrong in a few words. */
  title?: string;
  /** A way forward, e.g. "Try again". */
  action?: { label: string; run: () => void };
  /** id of the field that needs fixing: it gets the cursor straight away. */
  focus?: string;
}

interface Shown extends ErrorOptions {
  id: number;
  message: string;
}

let current: Shown | null = null;
let count = 0;
const listeners = new Set<() => void>();
const set = (next: Shown | null) => {
  current = next;
  listeners.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

export const showError = (message: string, options: ErrorOptions = {}) => {
  set({ ...options, message, id: ++count });
  if (options.focus) focusField(options.focus);
};

/** Takes the toast away, e.g. when the screen it was about is gone. */
export const hideError = () => set(null);

/** Scrolls to a field and puts the cursor in it. */
export const focusField = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus({ preventScroll: true });
  (el.closest('label') ?? el).scrollIntoView({ block: 'center', behavior: 'smooth' });
};

const OUT_MS = 260;
/** Long enough to read twice. */
const showFor = (text: string) => Math.max(6000, 3000 + text.length * 60);

const CSS = `
  .lux-toast { inset: 0 0 auto 0; margin: max(1rem, env(safe-area-inset-top)) auto 0; animation: luxToastIn 460ms cubic-bezier(0.22, 1, 0.36, 1) both }
  .lux-toast[data-leaving] { animation: luxToastOut ${OUT_MS}ms ease-in both }
  @keyframes luxToastIn { from { opacity: 0; transform: translateY(calc(-100% - 1.5rem)) } to { opacity: 1; transform: none } }
  @keyframes luxToastOut { to { opacity: 0; transform: translateY(calc(-100% - 1.5rem)) } }
  @media (prefers-reduced-motion: reduce) { .lux-toast, .lux-toast[data-leaving] { animation: none } }
`;

/** The dialog on top, if one is open. */
const topDialog = () => [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].pop() ?? document.body;

export const ErrorToast: React.FC = () => {
  const error = useSyncExternalStore(subscribe, () => current);
  // A new key per error replays the slide.
  return error ? <Card key={error.id} error={error} /> : null;
};

const Card: React.FC<{ error: Shown }> = ({ error }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement>(topDialog);
  const [leaving, setLeaving] = useState(false);
  const [held, setHeld] = useState(false); // pointer or keyboard is on it: don't take it away
  const swipeFrom = useRef<number | null>(null);

  useLayoutEffect(() => {
    // Older browsers have no popovers; there it is a plain fixed box.
    ref.current?.setAttribute('popover', 'manual'); // React 18 has no type for it
    ref.current?.showPopover?.();
    // The dialog closed: carry on over the page.
    const onClose = () => setHost(topDialog());
    host.addEventListener('close', onClose);
    return () => host.removeEventListener('close', onClose);
  }, [host]);

  useEffect(() => {
    if (error.action || held || leaving) return;
    const t = window.setTimeout(() => setLeaving(true), showFor(error.message));
    return () => window.clearTimeout(t);
  }, [error, held, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => current === error && set(null), OUT_MS);
    return () => window.clearTimeout(t);
  }, [leaving, error]);

  return createPortal(
    <div
      ref={ref}
      role="alert"
      data-leaving={leaving || undefined}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerDown={(e) => (swipeFrom.current = e.clientY)}
      onPointerMove={(e) => {
        if (swipeFrom.current !== null && swipeFrom.current - e.clientY > 24) setLeaving(true);
      }}
      onPointerUp={() => (swipeFrom.current = null)}
      className="lux-toast fixed z-[100] w-[min(100%-2rem,27rem)] touch-none overflow-hidden border border-lux-garnet-light bg-lux-oxblood p-0 font-lux-body text-lux-ivory antialiased shadow-2xl"
    >
      <style>{CSS}</style>
      <div className="flex items-start gap-4 py-4 pl-5 pr-2">
        <span aria-hidden="true" className="relative mt-1 grid h-7 w-7 shrink-0 place-items-center">
          <span className="absolute h-5 w-5 rotate-45 border border-lux-garnet-light" />
          <span className="text-[13px] font-semibold leading-none text-lux-garnet-light">!</span>
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-lux-display text-[1.2rem] leading-snug">{error.title ?? 'That didn’t work'}</p>
          <p className="mt-1 break-words text-[14px] leading-relaxed text-lux-ivory">{error.message}</p>
          {error.action && (
            <button
              type="button"
              onClick={() => {
                const { run } = error.action!;
                set(null);
                run();
              }}
              className="mt-3 border border-lux-champagne px-4 py-2.5 font-lux-label text-[12px] text-lux-champagne transition-colors hover:bg-lux-champagne hover:text-lux-onyx focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne"
            >
              {error.action.label}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setLeaving(true)}
          aria-label="Dismiss"
          className="-mt-1.5 grid h-11 w-11 shrink-0 place-items-center text-lux-taupe transition-colors hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-lux-champagne"
        >
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>
    </div>,
    host
  );
};
