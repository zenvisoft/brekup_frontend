/** S5 · Basic Profile: display name, languages, interests */
import React from 'react';
import { Avatar } from '../../../components/common/Avatar';
import { Accent, BottomActions, Button, Chip, Field, ScreenTitle, StepHeader, TextInput } from '../components/lux';
import { showError } from '../../../components/common/ErrorToast';

export interface BasicProfileScreenProps {
  /** Full name. */
  displayName: string;
  /** Google profile photo. */
  picture?: string;
  onDisplayNameChange: (v: string) => void;
  languages: string[];
  onToggleLanguage: (lang: string) => void;
  interests: string[];
  onToggleInterest: (interest: string) => void;
  /** Options come from the backend later; mocked in constants/onboardingOptions.ts */
  languageOptions: string[];
  interestOptions: string[];
  onSubmit: () => void;
  onBack: () => void;
  step: number;
  totalSteps: number;
}

export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const INTERESTS_MIN = 3;
export const INTERESTS_MAX = 5;

export const BasicProfileScreen: React.FC<BasicProfileScreenProps> = ({
  displayName,
  picture,
  onDisplayNameChange,
  languages,
  onToggleLanguage,
  interests,
  onToggleInterest,
  languageOptions,
  interestOptions,
  onSubmit,
  onBack,
  step,
  totalSteps,
}) => {
  const name = displayName.trim();
  const nameShort = name.length < NAME_MIN;
  const [asked, setAsked] = React.useState(false);

  // Continue always works: if something is missing, a toast says what.
  const submit = () => {
    setAsked(true);
    if (nameShort) showError(`Enter your full name, at least ${NAME_MIN} characters.`, { title: 'Add your name', focus: 'display-name' });
    else if (!languages.length) showError('Pick at least one language you can chat in.', { title: 'Add a language' });
    else if (interests.length < INTERESTS_MIN) showError(`Pick at least ${INTERESTS_MIN} interests. You have ${interests.length} so far.`, { title: 'A few more interests' });
    else onSubmit();
  };

  return (
    <>
      <StepHeader onBack={onBack} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        title={
          <>
            So, what’s your <Accent>deal</Accent>?
          </>
        }
        subtitle="Matches see a username, like Riya-KXQM. Never your full name."
      />

      <div className="flex flex-col gap-8">
        {picture && (
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-lux-champagne bg-lux-oxblood">
              <Avatar src={picture} name={displayName} className="text-[22px]" />
            </span>
            <span className="text-[14px] leading-relaxed text-lux-taupe">Your Google photo. For our reviewers’ eyes only.</span>
          </div>
        )}

        <Field label="Full name" htmlFor="display-name">
          <TextInput
            id="display-name"
            value={displayName}
            maxLength={NAME_MAX}
            autoComplete="name"
            placeholder="e.g. Riya Sharma"
            onChange={(e) => onDisplayNameChange(e.target.value)}
            invalid={asked && nameShort}
          />
        </Field>

        <Field label="Languages you can chat in">
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((l) => (
              <Chip key={l} selected={languages.includes(l)} onClick={() => onToggleLanguage(l)}>
                {l}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label={`Interests · ${interests.length}/${INTERESTS_MAX}`} hint={`Pick ${INTERESTS_MIN} to ${INTERESTS_MAX}. They’ll break the ice for you.`}>
          <div className="flex flex-wrap gap-2">
            {interestOptions.map((i) => {
              const selected = interests.includes(i);
              return (
                <Chip
                  key={i}
                  selected={selected}
                  disabled={!selected && interests.length >= INTERESTS_MAX}
                  onClick={() => onToggleInterest(i)}
                >
                  {i}
                </Chip>
              );
            })}
          </div>
        </Field>
      </div>

      <BottomActions>
        <Button onClick={submit}>
          Continue
        </Button>
      </BottomActions>
    </>
  );
};
