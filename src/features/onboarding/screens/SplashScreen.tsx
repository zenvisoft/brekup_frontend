/** S1 · Splash / Landing */
import React from 'react';
import { BadgeCheck, Camera, Smartphone } from 'lucide-react';
import { Accent, BottomActions, Button, Eyebrow, Rule, TextLink, Wordmark } from '../components/lux';
import { GradedVideo } from '../components/HeroPanel';
import { VIDEO_FOR_STEP } from '../heroContent';

export interface SplashScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const NEEDS = [
  { icon: <BadgeCheck size={18} strokeWidth={1.25} />, text: 'You’re 18 or older' },
  { icon: <Smartphone size={18} strokeWidth={1.25} />, text: 'A phone number, Google or Apple account' },
  { icon: <Camera size={18} strokeWidth={1.25} />, text: 'A camera and good light for a quick selfie' },
];

const splashVideo = VIDEO_FOR_STEP.splash!;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted, onSignIn }) => (
  <>
    {/* ── Mobile: full-bleed video intro (the hero panel covers this on desktop) ── */}
    <div aria-hidden="true" className="fixed inset-0 lg:hidden">
      <GradedVideo src={splashVideo.src} alt="" position={splashVideo.position} />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 60%, transparent) 0%, transparent 30%, color-mix(in srgb, var(--lux-onyx) 80%, transparent) 55%, var(--lux-onyx) 78%)',
        }}
      />
    </div>

    <div className="relative flex flex-1 flex-col lg:hidden">
      <header className="flex h-10 items-center justify-between">
        <Wordmark />
        <span className="font-lux-label text-[12px] text-lux-champagne">18+ only</span>
      </header>

      <div className="mt-auto flex flex-col pt-[34dvh]">
        <Eyebrow>Members only</Eyebrow>
        <h1 className="mt-5 font-lux-display text-[2.9rem] uppercase leading-[0.94] tracking-[-0.04em]">
          Three minutes. One <Accent>stranger</Accent>. Zero small talk.
        </h1>
        <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-lux-taupe">
          Spin your vibe, match with someone on the same wavelength, and decide together if it's worth keeping in touch.
        </p>
      </div>
    </div>

    {/* ── Desktop: the right-hand "join" panel ── */}
    <div className="hidden lg:flex lg:flex-col">
      <Eyebrow>By application</Eyebrow>
      <h1 className="mt-5 font-lux-display text-[3rem] uppercase leading-[0.95] tracking-[-0.04em]">
        Apply to <Accent>join</Accent>.
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-lux-taupe">
        Every member is age-checked and verified. Applying takes about three minutes, and an invite code gets you reviewed first.
      </p>
      <div className="mt-10">
        <span className="font-lux-label text-[12px] text-lux-taupe">You’ll need</span>
        <Rule className="mt-4" />
        <ul>
          {NEEDS.map((n) => (
            <li key={n.text} className="flex items-center gap-4 border-b border-lux-line py-4 text-[15px]">
              <span className="text-lux-champagne">{n.icon}</span>
              {n.text}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="relative">
      <BottomActions>
        <Button onClick={onGetStarted}>Apply now</Button>
        <p className="text-center text-sm text-lux-taupe">
          Already a member? <TextLink onClick={onSignIn}>Sign in</TextLink>
        </p>
      </BottomActions>
    </div>
  </>
);
