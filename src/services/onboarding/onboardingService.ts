/**
 * Onboarding service layer: the ONLY place the onboarding UI gets data from.
 * Each function calls the backend; the full contract is in docs/onboarding-flow.md.
 */
import type {
  ApplicationStatus,
  DateOfBirth,
  IdentityCheckResult,
  IdentityMethod,
  InviteCodeResult,
  LivenessResult,
  NotifyPreferences,
  OnboardingDraft,
} from '../../features/onboarding/types';
import { ApiError, http } from '../api';

/** S1 → "Came via invite link?" Reads ?invite=CODE from the landing URL. */
export const getInviteCodeFromUrl = (): string | null => {
  const code = new URLSearchParams(window.location.search).get('invite');
  return code ? code.trim().toUpperCase() : null;
};

/** S2 → "Code valid, unused, not expired?" */
export const validateInviteCode = (code: string) => http.post<InviteCodeResult>('/onboarding/invite/validate', { code });

/** S3 → "Age 18 or over?" Only called when a provider shares a birthday. Under 18 blocks the device. */
export const submitAgeGate = (dob: DateOfBirth) => http.postPatiently<{ allowed: boolean }>('/onboarding/age-gate', { dob });

/** S4 → phone OTP: send code. */
export const sendPhoneOtp = (phone: string) => http.post<{ resendAfterSeconds: number }>('/auth/otp/send', { phone });

/** A new applicant's own name, email and photo, from their Google account. */
export interface GoogleDetails { name: string; email: string | null; picture: string | null }

/**
 * S4 → verify identity, then "Phone or device already used or banned?" Success also signs the person in.
 * `code` is the one-time code from Google's popup (services/google.ts). Apple is not set up yet.
 */
export const verifyIdentity = async (
  method: IdentityMethod,
  credential: { phone?: string; otp?: string; code?: string; /** Only find an account, never open one. */ signIn?: boolean },
  consents: { ageDeclared: boolean; termsAccepted: boolean },
): Promise<{ ok: true; result: IdentityCheckResult; dob?: DateOfBirth; google?: GoogleDetails } | { ok: false; error: 'wrong-otp' }> => {
  try {
    const res = await http.postPatiently<{ result: IdentityCheckResult; dob?: DateOfBirth; google?: GoogleDetails }>('/auth/verify', { method, ...credential, consents });
    return { ok: true, ...res };
  } catch (e) {
    if (e instanceof ApiError && e.code === 'wrong-otp') return { ok: false, error: 'wrong-otp' };
    throw e;
  }
};

/** S6 → "Liveness and duplicate-face pass?" The backend simulates this until a liveness vendor is connected. */
export const submitLivenessCheck = async (): Promise<LivenessResult> =>
  (await http.post<{ result: LivenessResult }>('/onboarding/liveness')).result;

/** S8 → submit; returns the first status (an invite code means the priority queue). */
export const submitApplication = ({ displayName, languages, interests, inviteCode, publicProfile }: OnboardingDraft) =>
  http.post<ApplicationStatus>('/onboarding/application', { displayName, languages, interests, inviteCode, publicProfile });

/** Checked while under review. */
export const getApplicationStatus = () => http.get<ApplicationStatus>('/onboarding/application/status');

/** "ID verification required" → upload a government ID. */
export const submitIdDocument = (front: Blob | null, back: Blob | null) => {
  const form = new FormData();
  if (front) form.append('front', front);
  if (back) form.append('back', back);
  return http.post<ApplicationStatus>('/onboarding/id-document', form);
};

/** S9 → "Adds valid code later" moves the applicant to the priority queue. */
export const applyInviteCodeToWaitlist = (code: string) =>
  http.post<InviteCodeResult & { status?: ApplicationStatus }>('/onboarding/waitlist/invite', { code });

/** S9 → "Notify via push / SMS / email on approval" */
export const saveNotifyPreferences = (prefs: NotifyPreferences) => http.put('/me/notification-preferences', prefs);

/** S12 → accept community rules. */
export const acceptCommunityRules = (version: string) => http.post('/me/community-rules/accept', { version });

/** Welcome finished; Home is the entry point next time. */
export const completeOnboarding = () => http.post('/me/onboarding/complete');
