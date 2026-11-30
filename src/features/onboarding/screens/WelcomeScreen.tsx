/** S11 · Welcome to Brekup — the last onboarding screen; continues to Home. */
import React from 'react';
import { Accent, BottomActions, Button, Tag } from '../components/ui';

export interface WelcomeScreenProps {
  displayName: string;
  onContinue: () => void;
  finishing?: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ displayName, onContinue, finishing = false }) => (
  <>
    <div className="flex h-10 items-center justify-between">
      <span className="font-display text-sm font-extrabold tracking-tight lg:invisible">brekup</span>
      <Tag tone="lime">Approved</Tag>
    </div>

    <div className="flex flex-1 flex-col justify-center lg:mt-6 lg:flex-none">
      {/* Decorative shapes: mobile only, the hero panel covers this on desktop */}
      <div aria-hidden="true" className="relative mb-12 h-40 lg:hidden">
        <div className="absolute left-4 top-4 h-28 w-28 rounded-full bg-brk-lime-300" />
        <div className="absolute left-24 top-0 h-36 w-36 rotate-12 rounded-[2rem] bg-brk-cherry-500" />
        <div className="absolute left-52 top-14 h-20 w-20 rounded-full bg-brk-cobalt-500" />
      </div>
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brk-lime-300">You're in</span>
      <h1 className="mt-3 font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-tight">
        Welcome to Brekup, <Accent color="lime">{displayName || 'friend'}</Accent>.
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-brk-text-smoke">
        You're verified and ready. Your first conversation is one tap away.
      </p>
    </div>

    <BottomActions>
      <Button onClick={onContinue} loading={finishing}>
        Let's go
      </Button>
    </BottomActions>
  </>
);
