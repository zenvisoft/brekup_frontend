/** S10 · Generic rejection + reapply after cool-down */
import React from 'react';
import { CalendarClock } from 'lucide-react';
import { BottomActions, Button, Card, ScreenTitle, StatusIcon, StepHeader } from '../components/lux';

export interface RejectedScreenProps {
  /** ISO date when the applicant may reapply. */
  reapplyAfter: string;
  onOpenGuidelines: () => void;
}

export const RejectedScreen: React.FC<RejectedScreenProps> = ({ reapplyAfter, onOpenGuidelines }) => {
  const date = new Date(reapplyAfter).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <StepHeader />
      <StatusIcon tone="neutral">
        <CalendarClock size={30} strokeWidth={1.25} />
      </StatusIcon>
      {/* Deliberately generic: never reveal which check failed. */}
      <ScreenTitle
        eyebrow="Application update"
        title="We can't let you in right now."
        subtitle="We review every application against our community and safety standards, and this one didn't make it this time. We can't share specific reasons."
      />
      <Card>
        <span className="font-lux-label text-[12px] text-lux-taupe">You can reapply from</span>
        <p className="mt-2 font-lux-display text-3xl italic text-lux-champagne">{date}</p>
      </Card>
      <BottomActions>
        <Button variant="secondary" onClick={onOpenGuidelines}>
          Read community guidelines
        </Button>
      </BottomActions>
    </>
  );
};
