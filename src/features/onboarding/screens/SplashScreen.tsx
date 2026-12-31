/** S1 · Splash / Landing */
import React from 'react';
import { BadgeCheck, Camera, Smartphone } from 'lucide-react';
import { Accent, BottomActions, Button, Rule, TextLink, Wordmark } from '../components/lux';
import { GradedVideo, useIsDesktop } from '../components/HeroPanel';
import { VIDEO_FOR_STEP } from '../heroContent';

export interface SplashScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const NEEDS = [
  { icon: <BadgeCheck size={18} strokeWidth={1.25} />, text: 'At least 18 birthdays' },
  { icon: <Smartphone size={18} strokeWidth={1.25} />, text: 'A phone number, Google or Apple account' },
  { icon: <Camera size={18} strokeWidth={1.25} />, text: 'Your face, in good light, for a quick selfie' },
];

const splashVideo = VIDEO_FOR_STEP.splash!;
const mobileVideo = splashVideo.mobile ?? splashVideo;

/**
 * Mobile: the video fills the top of the screen and fades into the page before the text starts.
 * Full height would crop a landscape scene to a narrow strip, mostly hidden behind the text anyway.
 */
const MobileIntroVideo: React.FC = () => {
  if (useIsDesktop()) return null; // the hero panel covers this
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 h-[min(62svh,120vw)] overflow-hidden lg:hidden">
      <GradedVideo src={mobileVideo.src} poster={splashVideo.mobile?.poster} position={mobileVideo.position} alt="" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 60%, transparent) 0%, transparent 28%, transparent 48%, color-mix(in srgb, var(--lux-onyx) 75%, transparent) 72%, var(--lux-onyx) 90%)',
        }}
      />
    </div>
  );
};

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted, onSignIn }) => (
  <>
    <MobileIntroVideo />

    <div className="relative flex flex-1 flex-col lg:hidden">
      <header className="flex h-10 items-center justify-between">
        <Wordmark />
        <span className="font-lux-label text-[12px] text-lux-champagne">18+ only</span>
      </header>

      <div className="mt-auto flex flex-col pt-[34dvh]">
        <h1 className="lux-title">
          Your next favourite person is a <Accent>stranger</Accent>.
        </h1>
        <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-lux-taupe">
          Three-minute video chats. Keep in touch only if you both say yes.
        </p>
      </div>
    </div>

    {/* ── Desktop: the right-hand "join" panel ── */}
    <div className="hidden lg:flex lg:flex-col">
      <h1 className="lux-heading">
        Got three <Accent>minutes</Accent>?
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-lux-taupe">
        That’s about all it takes to apply. Got an invite code? You’ll be seen first.
      </p>
      <div className="mt-10">
        <span className="font-lux-label text-[12px] text-lux-taupe">What to bring</span>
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
        <Button onClick={onGetStarted} className="lux-pulse">Apply now</Button>
        <p className="text-center text-sm text-lux-taupe">
          Already a member? <TextLink onClick={onSignIn}>Sign in</TextLink>
        </p>
      </BottomActions>
    </div>
  </>
);
