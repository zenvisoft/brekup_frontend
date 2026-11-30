/** Profile: placeholder page, to be designed in its own pass. */
import React from 'react';
import { PageTitle } from '../shell/AppShell';

export const ProfilePage: React.FC<{ displayName?: string }> = ({ displayName }) => (
  <PageTitle eyebrow="Your profile" title={displayName || 'Your profile'} />
);
