/** S11 · Welcome to Brekup — the last onboarding screen; continues to Home. */
import React from 'react';
import { Accent, BottomActions, Button, Eyebrow, Seal, Wordmark } from '../components/lux';

export interface WelcomeScreenProps {
  displayName: string;
  onContinue: () => void;
  finishing?: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ displayName, onContinue, finishing = false }) => (
  <>
    <div className="flex h-10 items-center">
      <Wordmark className="lg:invisible" />
    </div>

    <div className="flex flex-1 flex-col justify-center lg:mt-6 lg:flex-none">
      <Seal className="mb-12" label="Approved member · Verified · 18+ ·" />
      <Eyebrow>You're in</Eyebrow>
      <h1 className="mt-5 font-lux-display text-[2.9rem] uppercase leading-[0.95] tracking-[-0.04em]">
        Welcome to Brekup, <Accent>{displayName || 'friend'}</Accent>.
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-lux-taupe">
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
