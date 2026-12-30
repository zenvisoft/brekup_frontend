/** S7 · Optional: link public profile with consent */
import React from 'react';
import type { PublicProfilePlatform } from '../types';
import { Accent, BottomActions, Button, Checkbox, Chip, Field, ScreenTitle, StepHeader, TextInput } from '../components/lux';

export interface LinkPublicProfileScreenProps {
  platform: PublicProfilePlatform | null;
  onPlatformChange: (p: PublicProfilePlatform) => void;
  handle: string;
  onHandleChange: (v: string) => void;
  consent: boolean;
  onConsentChange: (v: boolean) => void;
  onSubmit: () => void;
  onSkip: () => void;
  onBack: () => void;
  step: number;
  totalSteps: number;
}

const PLATFORMS: { id: PublicProfilePlatform; label: string; placeholder: string }[] = [
  { id: 'instagram', label: 'Instagram', placeholder: '@yourhandle' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/you' },
  { id: 'x', label: 'X', placeholder: '@yourhandle' },
];

export const LinkPublicProfileScreen: React.FC<LinkPublicProfileScreenProps> = ({
  platform,
  onPlatformChange,
  handle,
  onHandleChange,
  consent,
  onConsentChange,
  onSubmit,
  onSkip,
  onBack,
  step,
  totalSteps,
}) => {
  const selected = PLATFORMS.find((p) => p.id === platform);
  const canSubmit = !!platform && handle.trim().length > 1 && consent;

  return (
    <>
      <StepHeader onBack={onBack} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        eyebrow="Optional"
        title={
          <>
            Vouch for <Accent>yourself</Accent>.
          </>
        }
        subtitle="Link a public profile and approval can be faster. Matches never see it."
      />

      <div className="flex flex-col gap-6">
        <Field label="Platform">
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <Chip key={p.id} selected={platform === p.id} onClick={() => onPlatformChange(p.id)}>
                {p.label}
              </Chip>
            ))}
          </div>
        </Field>

        {selected && (
          <>
            <Field label={`${selected.label} profile`} htmlFor="public-handle">
              <TextInput
                id="public-handle"
                value={handle}
                placeholder={selected.placeholder}
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => onHandleChange(e.target.value)}
              />
            </Field>
            <Checkbox id="public-consent" checked={consent} onChange={onConsentChange}>
              I consent to Brekup.com viewing this public profile only to verify my application. Nothing is posted and it's
              never shared.
            </Checkbox>
          </>
        )}
      </div>

      <BottomActions>
        <Button onClick={onSubmit} disabled={!canSubmit}>
          Link and continue
        </Button>
        <Button variant="ghost" onClick={onSkip}>
          Skip for now
        </Button>
      </BottomActions>
    </>
  );
};
