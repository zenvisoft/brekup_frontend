/**
 * Dead ends:
 *  - "Hard block + device flagged" (age < 18)
 *  - "Blocked" (banned device, duplicate face)
 */
import React from 'react';
import { Ban, ShieldAlert } from 'lucide-react';
import type { BlockReason } from '../types';
import { BottomActions, Button, ScreenTitle, StatusIcon, StepHeader } from '../components/lux';

export interface BlockedScreenProps {
  reason: 'underage' | BlockReason;
  onContactSupport: () => void;
}

const COPY: Record<BlockedScreenProps['reason'], { title: string; body: string }> = {
  underage: {
    title: 'Brekup.com is for adults only.',
    body: "You need to be 18 or older to use Brekup.com. This device can't be used to sign up.",
  },
  'banned-device': {
    title: "This device can't join Brekup.com.",
    body: 'This device or number is linked to an account that broke our community rules.',
  },
  'duplicate-face': {
    title: "We can't create this account.",
    body: 'Brekup.com allows one account per person, and our checks matched you to an existing or removed account.',
  },
};

export const BlockedScreen: React.FC<BlockedScreenProps> = ({ reason, onContactSupport }) => (
  <>
    <StepHeader />
    <StatusIcon tone="garnet">{reason === 'underage' ? <ShieldAlert size={30} strokeWidth={1.25} /> : <Ban size={30} strokeWidth={1.25} />}</StatusIcon>
    <ScreenTitle title={COPY[reason].title} subtitle={COPY[reason].body} />
    {reason !== 'underage' && (
      <BottomActions>
        <p className="text-center text-sm text-lux-taupe">Think this is a mistake?</p>
        <Button variant="secondary" onClick={onContactSupport}>
          Contact support
        </Button>
      </BottomActions>
    )}
  </>
);
