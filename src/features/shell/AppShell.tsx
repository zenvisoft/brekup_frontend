/**
 * Layout for every signed-in page: floating top nav + page content underneath.
 * Pages render only their own content; the shell owns the background and spacing.
 */
import React from 'react';
import { AppPage, TopNav } from './TopNav';

export interface AppShellProps {
  current: AppPage;
  onNavigate: (page: AppPage) => void;
  displayName?: string;
  avatarUrl?: string;
  /** Edge-to-edge content: no side or bottom padding, no max width (e.g. Home's bottom panel). */
  bleed?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ current, onNavigate, displayName, avatarUrl, bleed = false, children }) => (
  <div className="flex min-h-dvh flex-col bg-brk-bg-ink font-body text-brk-text-cream">
    <TopNav current={current} onNavigate={onNavigate} displayName={displayName} avatarUrl={avatarUrl} />
    <main
      className={
        bleed
          ? 'flex w-full flex-1 flex-col pt-28 sm:pt-32'
          : 'mx-auto w-full max-w-5xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32'
      }
    >
      {children}
    </main>
  </div>
);

/** Simple page title block, shared by the placeholder pages. */
export const PageTitle: React.FC<{ eyebrow?: string; title: React.ReactNode; subtitle?: string }> = ({ eyebrow, title, subtitle }) => (
  <div className="flex flex-col gap-3">
    {eyebrow && <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brk-lime-300">{eyebrow}</span>}
    <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight">{title}</h1>
    {subtitle && <p className="max-w-xl text-[15px] leading-relaxed text-brk-text-smoke">{subtitle}</p>}
  </div>
);
