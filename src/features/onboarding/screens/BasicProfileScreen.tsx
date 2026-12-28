/** S5 · Basic Profile: display name, languages, interests */
import React from 'react';
import { Avatar } from '../../../components/common/Avatar';
import { BottomActions, Button, Chip, Field, ScreenTitle, StepHeader, TextInput } from '../components/lux';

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
  const nameError =
    name.length > 0 && name.length < NAME_MIN ? `At least ${NAME_MIN} characters.` : undefined;
  const canSubmit =
    name.length >= NAME_MIN && languages.length > 0 && interests.length >= INTERESTS_MIN;

  return (
    <>
      <StepHeader onBack={onBack} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        eyebrow="About you"
        title="The basics"
        subtitle="Your full name and photo are just for us. Matches see a username: your first name and a few letters, like Riya-KXQM."
      />

      <div className="flex flex-col gap-8">
        {picture && (
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-lux-champagne bg-lux-oxblood">
              <Avatar src={picture} name={displayName} className="text-[22px]" />
            </span>
            <span className="text-[14px] leading-relaxed text-lux-taupe">Your Google photo. Only you and our reviewers see it.</span>
          </div>
        )}

        <Field
          label="Full name"
          htmlFor="display-name"
          error={nameError}
          hint={`${name.length}/${NAME_MAX} · First and last name`}
        >
          <TextInput
            id="display-name"
            value={displayName}
            maxLength={NAME_MAX}
            autoComplete="name"
            placeholder="e.g. Riya Sharma"
            onChange={(e) => onDisplayNameChange(e.target.value)}
            invalid={!!nameError}
          />
        </Field>

        <Field label="Languages you can chat in" hint="We match you with people who share at least one.">
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((l) => (
              <Chip key={l} selected={languages.includes(l)} onClick={() => onToggleLanguage(l)}>
                {l}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label={`Interests · ${interests.length}/${INTERESTS_MAX}`} hint={`Pick ${INTERESTS_MIN} to ${INTERESTS_MAX}. They seed your first conversation prompts.`}>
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
        <Button onClick={onSubmit} disabled={!canSubmit}>
          Continue
        </Button>
      </BottomActions>
    </>
  );
};
