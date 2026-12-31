/**
 * Layout for every signed-in page: top nav (logo + menu) and the page content underneath.
 * Pages render only their own content; the shell owns the background and spacing.
 */
import React from 'react';
import { Embers } from '../../components/common/Embers';
import { AppPage, TopNav } from './TopNav';

export interface AppShellProps {
  current: AppPage;
  onNavigate: (page: AppPage) => void;
  displayName?: string;
  avatarUrl?: string;
  /** Edge-to-edge content: no side or bottom padding, no max width (e.g. Home's bottom panel). */
  bleed?: boolean;
  /** The page fills the window under the nav and lays out its own columns (Rolodex). The nav keeps its usual width. */
  wide?: boolean;
  onSignOut: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ current, onNavigate, displayName, avatarUrl, bleed = false, wide = false, onSignOut, children }) => (
  <div className="flex min-h-dvh flex-col bg-lux-onyx font-lux-body text-lux-ivory antialiased selection:bg-lux-champagne selection:text-lux-onyx">
    <TopNav current={current} onNavigate={onNavigate} displayName={displayName} avatarUrl={avatarUrl} onSignOut={onSignOut} />
    <Embers />
    {/* A new page fades in. Only fades: some pages have full-screen backdrops that a moving parent would drag along. */}
    <main
      key={current}
      className={
        bleed
          ? 'lux-fade flex w-full flex-1 flex-col pt-24 sm:pt-32'
          : wide
          ? 'lux-fade w-full flex-1 px-5 pb-16 pt-24 sm:px-8 sm:pt-32 lg:p-0 lg:pt-[100px]' // 100px: the nav's height
          : 'lux-fade mx-auto w-full max-w-6xl px-5 pb-16 pt-24 sm:px-8 sm:pt-32' // same width and side padding as the nav, so edges line up
      }
    >
      {children}
    </main>
  </div>
);
