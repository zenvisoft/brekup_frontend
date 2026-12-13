/** S13 · Vibe Dial Tutorial → S14 Home */
import React from 'react';
import { VIBE_DIAL_ZONES } from '../../../constants/onboardingOptions';
import { Accent, BottomActions, Button, Card, ScreenTitle, StepHeader, TextLink } from '../components/lux';

export interface VibeDialTutorialScreenProps {
  /** 0, 1 or 2 */
  slide: number;
  onSlideChange: (slide: number) => void;
  dialValue: number;
  onDialChange: (v: number) => void;
  finishing: boolean;
  onFinish: () => void;
}

const ZONE_STYLES = {
  // Low → high energy: taupe, champagne, garnet.
  cobalt: { text: 'text-lux-taupe', css: 'var(--lux-taupe)' },
  lime: { text: 'text-lux-champagne', css: 'var(--lux-champagne)' },
  amber: { text: 'text-lux-champagne', css: 'var(--lux-champagne)' },
  cherry: { text: 'text-lux-garnet-light', css: 'var(--lux-garnet)' },
};

const SLIDES = [
  {
    title: (
      <>
        Set your <Accent>vibe</Accent>.
      </>
    ),
    body: 'Drag the dial to how you feel right now. Chill, curious, spicy — there’s no wrong answer. Try it.',
  },
  {
    title: (
      <>
        Match in the <Accent>same zone</Accent>.
      </>
    ),
    body: 'We pair you with someone near your vibe who speaks your language. If it takes a while, we widen the search a little.',
  },
  {
    title: (
      <>
        Three minutes, then <Accent>you both decide</Accent>.
      </>
    ),
    body: 'Calls last 3 minutes with a debate prompt to break the ice. At the end you both silently pick Yes or No. Only a double Yes keeps you in touch.',
  },
];

export const VibeDialTutorialScreen: React.FC<VibeDialTutorialScreenProps> = ({
  slide,
  onSlideChange,
  dialValue,
  onDialChange,
  finishing,
  onFinish,
}) => {
  const zone = VIBE_DIAL_ZONES.find((z) => dialValue <= z.max) ?? VIBE_DIAL_ZONES[VIBE_DIAL_ZONES.length - 1];
  const zs = ZONE_STYLES[zone.color];
  const last = slide === SLIDES.length - 1;

  return (
    <>
      <StepHeader step={2} totalSteps={2} right={null} />
      <div className="flex justify-end -mt-4 mb-2">
        {!last && <TextLink onClick={onFinish}>Skip tutorial</TextLink>}
      </div>

      <Card className="mb-8 flex flex-col items-center gap-6 py-8">
        {/* Demo dial. The real one lives on Home (S14). */}
        <div className="relative grid h-44 w-44 place-items-center rounded-full border border-lux-line bg-lux-onyx">
          <div
            className="absolute inset-3 rounded-full"
            style={{ background: `conic-gradient(${zs.css} ${dialValue}%, var(--lux-line-soft) 0)` }}
            aria-hidden="true"
          />
          <div className="relative grid h-32 w-32 place-items-center rounded-full bg-lux-surface">
            <span className="font-lux-display text-4xl italic text-lux-ivory">{dialValue}</span>
          </div>
        </div>
        <span className={`font-lux-label text-[14px] ${zs.text}`}>{zone.label}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={dialValue}
          onChange={(e) => onDialChange(Number(e.target.value))}
          aria-label="Vibe dial"
          aria-valuetext={`${dialValue}, ${zone.label}`}
          className="w-full accent-[var(--lux-champagne)]"
        />
      </Card>

      <ScreenTitle title={SLIDES[slide].title} subtitle={SLIDES[slide].body} />

      <BottomActions>
        <div className="flex justify-center gap-2" role="tablist" aria-label="Tutorial steps">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === slide}
              aria-label={`Step ${i + 1}`}
              onClick={() => onSlideChange(i)}
              className="flex h-8 items-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne"
            >
              <span className={`block h-px transition-all duration-500 ${i === slide ? 'w-10 bg-lux-champagne' : 'w-5 bg-lux-line'}`} />
            </button>
          ))}
        </div>
        <Button onClick={() => (last ? onFinish() : onSlideChange(slide + 1))} loading={finishing}>
          {last ? 'Start matching' : 'Next'}
        </Button>
      </BottomActions>
    </>
  );
};
