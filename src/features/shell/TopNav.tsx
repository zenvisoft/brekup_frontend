/**
 * Top navigation shared by every signed-in page: the logo (→ Home) on the left and a menu button
 * on the right, at every screen size. The menu opens full-screen in the luxury theme: large Playfair
 * links with numbers, your name and avatar, and the small account links.
 * Links are real <a href> elements (open-in-new-tab works); plain clicks are handled in-app.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, LogOut, X } from 'lucide-react';

export type AppPage = 'home' | 'vault' | 'rolodex' | 'profile';

export const PAGE_PATHS: Record<AppPage, string> = {
  home: '/home',
  vault: '/vault',
  rolodex: '/rolodex',
  profile: '/profile',
};

export interface TopNavProps {
  current: AppPage;
  onNavigate: (page: AppPage) => void;
  /** Used for the avatar initials and the menu greeting. */
  displayName?: string;
  /** Optional profile photo; falls back to initials. */
  avatarUrl?: string;
  onSignOut: () => void;
}

const LINKS: { page: AppPage; label: string; note: string }[] = [
  { page: 'home', label: 'Find a table', note: 'Spin your vibe, meet someone new' },
  { page: 'rolodex', label: 'Rolodex', note: 'Notes and memes from your people' },
  { page: 'vault', label: 'Meme Vault', note: 'Everything you stole, kept safe' },
  { page: 'profile', label: 'Profile', note: 'Your pass, invites and standing' },
];

// TODO: wire these once the pages exist.
const SMALL_LINKS = ['House rules', 'Privacy', 'Help'];

const initialsOf = (name?: string) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || 'Y';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

export const TopNav: React.FC<TopNavProps> = ({ current, onNavigate, displayName, avatarUrl, onSignOut }) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // While open: Escape closes, the page behind doesn't scroll, focus moves into the menu and back after.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false);
      if (e.key !== 'Tab') return;
      // Keep Tab inside the menu.
      const menu = document.getElementById(menuId);
      const items = menu ? [...menu.querySelectorAll<HTMLElement>('a[href], button')].filter((el) => el.tabIndex >= 0) : [];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
      else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    const button = buttonRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      button?.focus();
    };
  }, [open, menuId]);

  const go = (page: AppPage) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    onNavigate(page);
  };

  const firstName = displayName?.trim().split(/\s+/)[0];
  const focus = 'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne';

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-40"
        style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 85%, transparent), transparent)' }}
      >
        <nav aria-label="Main" className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8 sm:py-7">
          <a href={PAGE_PATHS.home} onClick={go('home')} aria-label="Brekup home" className={`shrink-0 ${focus}`}>
            <img src="/onboarding/Logo.png" alt="Brekup" className="h-7 w-auto sm:h-8" />
          </a>

          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label="Open menu"
            className={`group flex h-11 items-center gap-3 pl-3 text-lux-ivory transition-colors duration-300 hover:text-lux-champagne ${focus}`}
          >
            <span className="hidden font-lux-label text-[12px] sm:inline">Menu</span>
            <span aria-hidden="true" className="flex w-7 flex-col items-end gap-[7px]">
              <span className="h-px w-7 bg-current" />
              <span className="h-px w-5 bg-current transition-[width] duration-300 group-hover:w-7" />
            </span>
          </button>
        </nav>
      </header>

      {/* Full-screen menu */}
      <div
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        className={`fixed inset-0 z-50 flex flex-col overflow-y-auto bg-lux-onyx text-lux-ivory transition-[opacity,visibility] duration-500 ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        style={{ background: 'radial-gradient(80% 60% at 100% 0%, color-mix(in srgb, var(--lux-oxblood) 85%, transparent), transparent 70%), var(--lux-onyx)' }}
      >
        <style>{`@media (prefers-reduced-motion: reduce) { #${CSS.escape(menuId)}, #${CSS.escape(menuId)} * { transition: none !important } }`}</style>
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-8 sm:px-8">
          {/* Top bar, mirroring the header */}
          <div className="flex items-center justify-between py-5 sm:py-7">
            <a href={PAGE_PATHS.home} onClick={go('home')} aria-label="Brekup home" tabIndex={open ? 0 : -1} className={`shrink-0 ${focus}`}>
              <img src="/onboarding/Logo.png" alt="Brekup" className="h-7 w-auto sm:h-8" />
            </a>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              tabIndex={open ? 0 : -1}
              className={`flex h-11 items-center gap-3 pl-3 text-lux-ivory transition-colors duration-300 hover:text-lux-champagne ${focus}`}
            >
              <span className="hidden font-lux-label text-[12px] sm:inline">Close</span>
              <X size={22} strokeWidth={1.25} />
            </button>
          </div>

          {/* Who's signed in */}
          <div
            className="mt-4 flex items-center gap-4 border-b border-lux-line pb-6 transition-[opacity,transform] duration-700"
            style={{ transitionTimingFunction: EASE, opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(10px)' }}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-lux-champagne bg-lux-oxblood">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="font-lux-display text-[19px] italic text-lux-champagne">{initialsOf(displayName)}</span>
              )}
            </span>
            <div className="min-w-0">
              <div className="font-lux-label text-[11px] text-lux-taupe">Signed in</div>
              <div className="truncate font-lux-display text-[1.3rem] italic text-lux-ivory">{firstName || 'Member'}</div>
            </div>
          </div>

          {/* The pages */}
          <ul className="flex flex-col">
            {LINKS.map(({ page, label, note }, i) => {
              const active = page === current;
              return (
                <li
                  key={page}
                  className="border-b border-lux-line-soft transition-[opacity,transform] duration-700"
                  style={{
                    transitionTimingFunction: EASE,
                    transitionDelay: open ? `${120 + i * 70}ms` : '0ms',
                    opacity: open ? 1 : 0,
                    transform: open ? 'none' : 'translateY(16px)',
                  }}
                >
                  <a
                    href={PAGE_PATHS[page]}
                    onClick={go(page)}
                    tabIndex={open ? 0 : -1}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex items-center gap-5 py-5 sm:gap-8 sm:py-6 ${focus}`}
                  >
                    <span className={`w-7 shrink-0 font-lux-display text-[15px] italic ${active ? 'text-lux-champagne' : 'text-lux-taupe'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-lux-display text-[2.1rem] uppercase leading-none tracking-[-0.03em] transition-colors duration-300 sm:text-[3.4rem] ${
                          active ? 'text-lux-champagne' : 'text-lux-ivory group-hover:text-lux-champagne'
                        }`}
                      >
                        {active ? <span className="normal-case italic">{label}</span> : label}
                      </span>
                      <span className="mt-2 block text-[13px] text-lux-taupe sm:text-[14px]">{note}</span>
                    </span>
                    <ArrowUpRight
                      size={22}
                      strokeWidth={1.25}
                      className="shrink-0 text-lux-taupe transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lux-champagne"
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Small links */}
          <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-3 pt-10 font-lux-label text-[12px] text-lux-taupe">
            {SMALL_LINKS.map((l) => (
              <button key={l} type="button" tabIndex={open ? 0 : -1} className={`transition-colors hover:text-lux-ivory ${focus}`}>
                {l}
              </button>
            ))}
            <button type="button" onClick={onSignOut} tabIndex={open ? 0 : -1} className={`ml-auto flex items-center gap-1.5 transition-colors hover:text-lux-ivory ${focus}`}>
              <LogOut size={14} strokeWidth={1.5} /> Sign out
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
