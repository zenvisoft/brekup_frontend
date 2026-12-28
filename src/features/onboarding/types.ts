/**
 * Onboarding flow types.
 * Mirrors the FigJam board "Breakup → Onboarding flow" (S1–S14 + decision branches).
 * These shapes double as the frontend ↔ backend contract; see docs/onboarding-flow.md.
 */

/** Every screen the onboarding flow can show. */
export type OnboardingStep =
  // Application (S1–S8)
  | 'splash' // S1
  | 'sign-in' // Members' entrance: not part of applying
  | 'get-started' // Step 1: combines S2 invite code + S3 age gate + S4 verify identity
  | 'basic-profile' // S5
  | 'selfie-liveness' // S6
  | 'link-public-profile' // S7 (optional)
  | 'review-submit' // S8
  // Post-submit decision states
  | 'under-review' // priority / standard queue, scoring engine running
  | 'id-verification' // scoring engine: suspected minor
  | 'human-review' // scoring engine: borderline
  | 'waitlist' // S9
  | 'rejected' // S10
  // Approved path
  | 'welcome' // S11
  | 'community-rules' // S12
  | 'vibe-dial-tutorial' // S13
  // Dead ends
  | 'blocked-underage' // Age < 18: hard block + device flagged
  | 'blocked' // Banned device or duplicate face
  | 'existing-account'; // Phone/device belongs to an existing member

export type ApplicantType = 'invited' | 'standard';

export type InviteCodeError = 'invalid' | 'used' | 'expired';

export type InviteCodeResult =
  | { ok: true; code: string; invitedBy?: string }
  | { ok: false; error: InviteCodeError };

export type IdentityMethod = 'google' | 'apple' | 'phone';

/** Result of "Phone or device already used or banned?" */
export type IdentityCheckResult = 'new' | 'existing-member' | 'banned-device' | 'no-account' /* only when signing in */;

/** Result of "Liveness and duplicate-face pass?" */
export type LivenessResult = 'pass' | 'retry' | 'duplicate-face';

export type BlockReason = 'banned-device' | 'duplicate-face';

/** Live position in the verification queue, shown on the waiting page. */
export interface QueueStats {
  /** Applications ahead of this one in the same queue. */
  ahead: number;
  /** Estimated minutes until a decision. */
  etaMinutes: number;
}

/** Outcome of the scoring engine after the application is submitted. */
export type ApplicationStatus =
  | { state: 'in-review'; queue: 'priority' | 'standard'; stats?: QueueStats }
  | { state: 'id-required' }
  | { state: 'human-review' }
  | { state: 'waitlisted'; position: number; total: number }
  | { state: 'rejected'; reapplyAfter: string /* ISO date */ }
  | { state: 'approved' };

export type PublicProfilePlatform = 'instagram' | 'linkedin' | 'x';

export interface DateOfBirth {
  day: string;
  month: string;
  year: string;
}

export interface NotifyPreferences {
  push: boolean;
  sms: boolean;
  email: boolean;
}

/** Everything the applicant fills in before submitting (S2–S7). */
export interface OnboardingDraft {
  inviteCode: string;
  applicantType: ApplicantType;
  invitedBy?: string;
  dob: DateOfBirth;
  ageDeclared: boolean;
  termsAccepted: boolean;
  identityMethod?: IdentityMethod;
  phone: string;
  /** From Google. Shown only to the applicant. */
  email?: string;
  /** Google profile photo. */
  picture?: string;
  /** Full name. Matches see only the first name, in the username. */
  displayName: string;
  languages: string[];
  interests: string[];
  selfieCaptured: boolean;
  publicProfile?: { platform: PublicProfilePlatform; handle: string; consent: boolean };
}
