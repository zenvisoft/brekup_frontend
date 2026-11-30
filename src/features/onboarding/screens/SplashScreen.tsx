/** S1 · Splash / Landing */
import React from 'react';
import { BadgeCheck, Camera, Smartphone } from 'lucide-react';
import { Accent, BottomActions, Button, Tag, TextLink } from '../components/ui';

export interface SplashScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const NEEDS = [
  { icon: <BadgeCheck size={18} />, text: 'You’re 18 or older' },
  { icon: <Smartphone size={18} />, text: 'A phone number, Google or Apple account' },
  { icon: <Camera size={18} />, text: 'A camera and good light for a quick selfie' },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted, onSignIn }) => (
  <>
    {/* ── Mobile: full-bleed intro (the hero panel covers this on desktop) ── */}
    <div className="flex flex-1 flex-col lg:hidden">
      <header className="flex h-10 items-center justify-between">
        <span className="font-display text-sm font-extrabold tracking-tight">brekup</span>
        <Tag tone="neutral">18+ only</Tag>
      </header>

      <div className="relative mt-10 flex flex-1 flex-col justify-center">
        <div aria-hidden="true" className="relative mb-10 h-44">
          <div className="absolute left-0 top-6 h-32 w-32 rotate-[-8deg] rounded-[2rem] bg-brk-cobalt-500" />
          <div className="absolute left-20 top-0 h-32 w-32 rotate-[6deg] rounded-full bg-brk-cherry-500" />
          <div className="absolute left-44 top-10 h-28 w-28 rotate-[12deg] rounded-[1.5rem] bg-brk-lime-300" />
          <div className="absolute left-[15.5rem] top-2 h-16 w-16 rounded-full bg-brk-amber-400" />
        </div>

        <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-tight">
          Three minutes.
          <br />
          One <Accent>stranger</Accent>.
          <br />
          Zero small talk.
        </h1>
        <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-brk-text-smoke">
          Spin your vibe, match with someone on the same wavelength, and decide together if it's worth keeping in touch.
        </p>
      </div>
    </div>

    {/* ── Desktop: the right-hand "join" panel ── */}
    <div className="hidden lg:flex lg:flex-col">
      <img src="/onboarding/Logo.png" alt="Brekup" width={1221} height={306} className="mb-8 h-10 w-auto self-start" />
      <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight">
        Apply to <Accent color="cherry">join</Accent>.
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-brk-text-smoke">
        Every member is age-checked and verified. Applying takes about three minutes, and an invite code gets you reviewed first.
      </p>
      <div className="mt-8 rounded-3xl border border-brk-line-chrome bg-brk-bg-booth p-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brk-text-ash">You’ll need</span>
        <ul className="mt-4 flex flex-col gap-4">
          {NEEDS.map((n) => (
            <li key={n.text} className="flex items-center gap-3 text-[15px]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brk-bg-vinyl text-brk-text-smoke">{n.icon}</span>
              {n.text}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <BottomActions>
      <Button onClick={onGetStarted}>Get started</Button>
      <p className="text-center text-sm text-brk-text-smoke">
        Already a member? <TextLink onClick={onSignIn}>Sign in</TextLink>
      </p>
    </BottomActions>
  </>
);
