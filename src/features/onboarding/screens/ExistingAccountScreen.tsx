/** "Phone or device already used?" → Existing member → Sign in to existing account */
import React from 'react';
import { UserCheck } from 'lucide-react';
import { BottomActions, Button, ScreenTitle, StatusIcon, StepHeader } from '../components/lux';

export interface ExistingAccountScreenProps {
  /** Masked identifier of the existing account, e.g. "+91 •••• ••210". */
  maskedIdentifier?: string;
  /** True when the user came from "Already a member? Sign in" on the splash screen. */
  fromSplash: boolean;
  onSignIn: () => void;
  onBack: () => void;
}

export const ExistingAccountScreen: React.FC<ExistingAccountScreenProps> = ({ maskedIdentifier, fromSplash, onSignIn, onBack }) => (
  <>
    <StepHeader onBack={onBack} />
    <StatusIcon>
      <UserCheck size={30} strokeWidth={1.25} />
    </StatusIcon>
    {fromSplash ? (
      <ScreenTitle title="Welcome back." subtitle="Sign in with the method you used when you joined." />
    ) : (
      <ScreenTitle
        eyebrow="Already a member"
        title="You've got an account."
        subtitle={
          <>
            {maskedIdentifier ? <>{maskedIdentifier} is </> : 'This number or device is '}
            already linked to a Brekup account. Sign in instead of applying again.
          </>
        }
      />
    )}
    <BottomActions>
      {/* TODO(backend): sign-in flow (reuse S4 methods) → restore session → Home or current application status */}
      <Button onClick={onSignIn}>Sign in</Button>
    </BottomActions>
  </>
);
