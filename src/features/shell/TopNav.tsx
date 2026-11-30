/**
 * Floating top navigation shared by every signed-in page.
 * Logo (→ Home) on the left; Vault, Rolodex and the profile avatar on the right.
 * Links are real <a href> elements (open-in-new-tab works); plain clicks are handled in-app.
 */
import React from 'react';
import { Archive, Users } from 'lucide-react';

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
  /** Used for the avatar initials and its label. */
  displayName?: string;
  /** Optional profile photo; falls back to initials. */
  avatarUrl?: string;
}

const initialsOf = (name?: string) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || 'Y';

const NavLink: React.FC<{
  page: AppPage;
  current: AppPage;
  onNavigate: (p: AppPage) => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ page, current, onNavigate, icon, children }) => {
  const active = page === current;
  return (
    <a
      href={PAGE_PATHS[page]}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate(page);
      }}
      aria-current={active ? 'page' : undefined}
      className={`flex h-10 items-center gap-2 rounded-full px-4 font-display text-sm font-bold transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brk-cobalt-400 ${
        active ? 'bg-brk-lime-300 text-brk-lime-950' : 'text-brk-text-smoke hover:bg-brk-bg-vinyl hover:text-brk-text-cream'
      }`}
    >
      {icon}
      <span className="max-sm:sr-only">{children}</span>
    </a>
  );
};

export const TopNav: React.FC<TopNavProps> = ({ current, onNavigate, displayName, avatarUrl }) => {
  const go = (page: AppPage) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(page);
  };
  const profileActive = current === 'profile';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <nav
        aria-label="Main"
        className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-full border border-brk-line-chrome py-2 pl-5 pr-2 shadow-[0_5px_0_0_var(--brk-cobalt-500)] backdrop-blur-md"
        style={{ backgroundColor: 'color-mix(in srgb, var(--brk-bg-booth) 88%, transparent)' }}
      >
        <a
          href={PAGE_PATHS.home}
          onClick={go('home')}
          aria-label="Brekup home"
          className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brk-cobalt-400"
        >
          <img src="/onboarding/Logo.png" alt="Brekup" className="h-7 w-auto sm:h-8" />
        </a>

        <div className="flex items-center gap-1 sm:gap-2">
          <NavLink page="vault" current={current} onNavigate={onNavigate} icon={<Archive size={16} />}>
            Vault
          </NavLink>
          <NavLink page="rolodex" current={current} onNavigate={onNavigate} icon={<Users size={16} />}>
            Rolodex
          </NavLink>

          <a
            href={PAGE_PATHS.profile}
            onClick={go('profile')}
            aria-label="Your profile"
            aria-current={profileActive ? 'page' : undefined}
            className={`ml-1 grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-brk-cherry-500 font-display text-sm font-extrabold text-brk-cherry-950 ring-2 ring-offset-2 ring-offset-brk-bg-booth transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:-rotate-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brk-cobalt-400 ${
              profileActive ? 'ring-brk-lime-300' : 'ring-transparent'
            }`}
          >
            {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initialsOf(displayName)}
          </a>
        </div>
      </nav>
    </header>
  );
};
