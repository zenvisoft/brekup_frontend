/** S13 · Vibe Dial Tutorial → S14 Home */
import React from 'react';
import { VIBE_DIAL_ZONES } from '../../../constants/onboardingOptions';
import { Accent, BottomActions, Button, Card, ScreenTitle, StepHeader, TextLink } from '../components/ui';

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
  cobalt: { text: 'text-brk-cobalt-300', css: 'var(--brk-cobalt-500)' },
  lime: { text: 'text-brk-lime-300', css: 'var(--brk-lime-300)' },
  amber: { text: 'text-brk-amber-400', css: 'var(--brk-amber-400)' },
  cherry: { text: 'text-brk-cherry-400', css: 'var(--brk-cherry-500)' },
};

const SLIDES = [
  {
    title: (
      <>
        Set your <Accent color="lime">vibe</Accent>.
      </>
    ),
    body: 'Drag the dial to how you feel right now. Chill, curious, spicy — there’s no wrong answer. Try it.',
  },
  {
    title: (
      <>
        Match in the <Accent color="cobalt">same zone</Accent>.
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
        <div className="relative grid h-44 w-44 place-items-center rounded-full border border-brk-line-chrome bg-brk-bg-ink">
          <div
            className="absolute inset-3 rounded-full"
            style={{ background: `conic-gradient(${zs.css} ${dialValue}%, var(--brk-bg-vinyl) 0)` }}
            aria-hidden="true"
          />
          <div className="relative grid h-28 w-28 place-items-center rounded-full bg-brk-bg-booth">
            <span className="font-display text-3xl font-extrabold">{dialValue}</span>
          </div>
        </div>
        <span className={`font-display text-lg font-extrabold ${zs.text}`}>{zone.label}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={dialValue}
          onChange={(e) => onDialChange(Number(e.target.value))}
          aria-label="Vibe dial"
          aria-valuetext={`${dialValue}, ${zone.label}`}
          className="w-full accent-[var(--brk-cherry-500)]"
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
              className={`h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-brk-cherry-500' : 'w-2 bg-brk-bg-vinyl'}`}
            />
          ))}
        </div>
        <Button onClick={() => (last ? onFinish() : onSlideChange(slide + 1))} loading={finishing}>
          {last ? 'Start matching' : 'Next'}
        </Button>
      </BottomActions>
    </>
  );
};
