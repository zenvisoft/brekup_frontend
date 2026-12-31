/** S8 · Review and Submit Application */
import React from 'react';
import { Sparkles } from 'lucide-react';
import type { OnboardingDraft, OnboardingStep } from '../types';
import { Accent, BottomActions, Button, Card, ScreenTitle, StepHeader, Tag, TextLink } from '../components/lux';

export interface ReviewSubmitScreenProps {
  draft: OnboardingDraft;
  submitting: boolean;
  onEdit: (step: OnboardingStep) => void;
  onSubmit: () => void;
  onBack: () => void;
  step: number;
  totalSteps: number;
}

const METHOD_LABEL = { google: 'Google', apple: 'Apple', phone: 'Phone' } as const;

const Row: React.FC<{ label: string; value: React.ReactNode; onEdit?: () => void }> = ({ label, value, onEdit }) => (
  <div className="flex items-start justify-between gap-4 border-b border-lux-line py-4 last:border-0 last:pb-0 first:pt-0">
    <div className="flex min-w-0 flex-col gap-1">
      <span className="font-lux-label text-[12px] text-lux-taupe">{label}</span>
      <span className="break-words text-[15px] text-lux-ivory">{value}</span>
    </div>
    {onEdit && <TextLink onClick={onEdit} className="text-sm">Edit</TextLink>}
  </div>
);

export const ReviewSubmitScreen: React.FC<ReviewSubmitScreenProps> = ({
  draft,
  submitting,
  onEdit,
  onSubmit,
  onBack,
  step,
  totalSteps,
}) => (
  <>
    <StepHeader onBack={submitting ? undefined : onBack} step={step} totalSteps={totalSteps} />
    <ScreenTitle
      title={
        <>
          Looking <Accent>good</Accent>.
        </>
      }
      subtitle="Give it a once-over, then it’s our turn."
    />

    <div className="flex flex-col gap-4">
      {draft.applicantType === 'invited' && (
        <div>
          <Tag tone="gold">
            <Sparkles size={11} strokeWidth={1.5} /> Priority · invited{draft.invitedBy ? ` by ${draft.invitedBy}` : ''}
          </Tag>
        </div>
      )}

      <Card>
        <Row label="Full name" value={draft.displayName} onEdit={() => onEdit('basic-profile')} />
        <Row label="Languages" value={draft.languages.join(', ')} onEdit={() => onEdit('basic-profile')} />
        <Row label="Interests" value={draft.interests.join(', ')} onEdit={() => onEdit('basic-profile')} />
        <Row
          label="Verified with"
          value={draft.identityMethod ? `${METHOD_LABEL[draft.identityMethod]}${draft.identityMethod === 'phone' ? ` · ${draft.phone}` : draft.email ? ` · ${draft.email}` : ''}` : '—'}
        />
        <Row label="Live selfie" value={draft.selfieCaptured ? 'Passed' : 'Not done'} />
        <Row
          label="Public profile"
          value={draft.publicProfile ? `${draft.publicProfile.platform} · ${draft.publicProfile.handle}` : 'Not linked'}
          onEdit={() => onEdit('link-public-profile')}
        />
      </Card>
    </div>

    <BottomActions>
      <Button onClick={onSubmit} loading={submitting}>
        {submitting ? 'Submitting' : 'Submit application'}
      </Button>
    </BottomActions>
  </>
);
