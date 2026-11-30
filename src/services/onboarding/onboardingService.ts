/**
 * Onboarding service layer — the ONLY place the onboarding UI gets data from.
 *
 * Every function is currently a mock driven by ./mockScenario.ts.
 * Backend: replace each function body with the real call; keep the signatures
 * (or update the types in features/onboarding/types.ts together with the UI).
 * Full contract: docs/onboarding-flow.md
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
import { getMockScenario, mockDelay } from './mockScenario';

/** S1 → "Came via invite link?" Reads ?invite=CODE from the landing URL. */
export const getInviteCodeFromUrl = (): string | null => {
  // TODO(backend): confirm the invite link format (query param vs. path, e.g. brekup.com/i/CODE).
  const code = new URLSearchParams(window.location.search).get('invite');
  return code ? code.trim().toUpperCase() : null;
};

/** S2 → "Code valid, unused, not expired?" */
export const validateInviteCode = async (code: string): Promise<InviteCodeResult> => {
  // TODO(backend): POST /onboarding/invite/validate { code } → { ok, invitedBy } | { ok:false, error }
  await mockDelay();
  const { invite } = getMockScenario();
  if (invite === 'valid') return { ok: true, code: code.toUpperCase(), invitedBy: 'Aarav K.' };
  return { ok: false, error: invite };
};

/**
 * S3 → "Age 18 or over?"
 * The UI does an instant client-side check for feedback; the server is the source of truth
 * and is responsible for flagging the device on failure.
 */
export const submitAgeGate = async (
  dob: DateOfBirth,
  consents: { ageDeclared: boolean; termsAccepted: boolean }
): Promise<{ allowed: boolean }> => {
  // TODO(backend): POST /onboarding/age-gate { dob, consents, deviceFingerprint } → { allowed }
  //                On allowed=false the backend flags the device (hard block).
  await mockDelay(500);
  return { allowed: calculateAge(dob) >= 18 };
};

/** S4 → phone OTP: send code. */
export const sendPhoneOtp = async (phone: string): Promise<{ resendAfterSeconds: number }> => {
  // TODO(backend): POST /auth/otp/send { phone } — rate limit server-side.
  await mockDelay(700);
  return { resendAfterSeconds: 30 };
};

/**
 * S4 → verify identity, then "Phone or device already used or banned?"
 * For google/apple, `credential` is the provider token; for phone, it's phone + OTP.
 *
 * For google/apple the response also carries the birthday when the provider shares it,
 * The UI never asks for a birthday: if `dob` is present it runs the age gate silently, otherwise it relies
 * on the 18+ declaration.
 */
export const verifyIdentity = async (
  method: IdentityMethod,
  credential: { phone?: string; otp?: string; providerToken?: string }
): Promise<{ ok: true; result: IdentityCheckResult; dob?: DateOfBirth } | { ok: false; error: 'wrong-otp' }> => {
  // TODO(backend): POST /auth/verify { method, ...credential, deviceFingerprint }
  //                → { result: 'new' | 'existing-member' | 'banned-device', dob?: { day, month, year } } or { error }
  // TODO(backend): Google / Apple sign-in SDKs supply providerToken.
  //   Google: birthday needs the People API `user.birthday.read` scope, and the user may not have one set
  //           (or may hide the year).
  //   Apple:  Sign in with Apple only shares name and email, never a birthday, so expect `dob` to be missing.
  await mockDelay();
  if (method === 'phone' && credential.otp === '000000') return { ok: false, error: 'wrong-otp' };
  const { identity, providerDob } = getMockScenario();
  const sharesDob = method === 'google' && providerDob === 'shared';
  return { ok: true, result: identity, ...(sharesDob ? { dob: { day: '14', month: '06', year: '2000' } } : {}) };
};

/** S6 → "Liveness and duplicate-face pass?" */
export const submitLivenessCheck = async (_selfie: Blob | null): Promise<LivenessResult> => {
  // TODO(backend): integrate liveness SDK (camera + challenge), upload result,
  //                then server runs duplicate-face matching → 'pass' | 'retry' | 'duplicate-face'
  await mockDelay(1600);
  return getMockScenario().liveness;
};

/** S8 → submit; returns the first status (applicant type decides priority vs standard queue). */
export const submitApplication = async (draft: OnboardingDraft): Promise<ApplicationStatus> => {
  // TODO(backend): POST /onboarding/application { ...draft } → ApplicationStatus
  //                Include `stats: { ahead, etaMinutes }` for in-review so the waiting page can show the queue.
  await mockDelay();
  mockSecondPass = false;
  return draft.applicantType === 'invited'
    ? { state: 'in-review', queue: 'priority', stats: { ahead: 12, etaMinutes: 8 } }
    : { state: 'in-review', queue: 'standard', stats: { ahead: 1284, etaMinutes: 18 * 60 } };
};

let mockSecondPass = false;

/** Polled while under review. Scoring engine decision. */
export const getApplicationStatus = async (): Promise<ApplicationStatus> => {
  // TODO(backend): GET /onboarding/application/status → ApplicationStatus
  //                (or push via websocket / notification instead of polling)
  await mockDelay(2200);
  const { decision } = getMockScenario();
  // Mock only: after an ID check or human review, the scoring engine re-runs; approve on that pass.
  if ((decision === 'id-required' || decision === 'human-review') && mockSecondPass) {
    mockSecondPass = false;
    return { state: 'approved' };
  }
  if (decision === 'id-required' || decision === 'human-review') mockSecondPass = true;
  switch (decision) {
    case 'approved':
      return { state: 'approved' };
    case 'waitlisted':
      return { state: 'waitlisted', position: 1284, total: 5210 };
    case 'rejected': {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return { state: 'rejected', reapplyAfter: d.toISOString() };
    }
    case 'id-required':
      return { state: 'id-required' };
    case 'human-review':
      return { state: 'human-review' };
  }
};

/** "ID verification required" → upload a government ID. */
export const submitIdDocument = async (_front: Blob | null, _back: Blob | null): Promise<ApplicationStatus> => {
  // TODO(backend): POST /onboarding/id-document (multipart) → back into scoring engine
  await mockDelay(1200);
  return { state: 'in-review', queue: 'standard', stats: { ahead: 46, etaMinutes: 3 * 60 } };
};

/** S9 → "Adds valid code later" moves the applicant to the priority queue. */
export const applyInviteCodeToWaitlist = async (code: string): Promise<InviteCodeResult> => {
  // TODO(backend): POST /onboarding/waitlist/invite { code } → re-queue as priority on success
  return validateInviteCode(code);
};

/** S9 → "Notify via push / SMS / email on approval" */
export const saveNotifyPreferences = async (prefs: NotifyPreferences): Promise<void> => {
  // TODO(backend): PUT /me/notification-preferences { prefs }
  await mockDelay(400);
};

/** S12 → accept community rules. */
export const acceptCommunityRules = async (rulesVersion: string): Promise<void> => {
  // TODO(backend): POST /me/community-rules/accept { version } — store timestamp for audit
  await mockDelay(500);
};

/** S13 → tutorial finished; marks onboarding complete so Home (S14) is the entry point next time. */
export const completeOnboarding = async (): Promise<void> => {
  // TODO(backend): POST /me/onboarding/complete
  await mockDelay(300);
};

/** Shared helper (UI + mock). */
export const calculateAge = ({ day, month, year }: DateOfBirth): number => {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!d || !m || !y) return NaN;
  const today = new Date();
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1;
  return age;
};
