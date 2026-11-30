# Onboarding flow: frontend handoff

Source of truth: the FigJam board **Breakup** (onboarding flow, S1–S14).
The frontend is **UI only**. Every backend touchpoint is a stubbed async function in
`src/services/onboarding/onboardingService.ts`, marked `TODO(backend)`.

## Where things live

| Path | What |
|---|---|
| `src/features/onboarding/OnboardingFlow.tsx` | Flow container: state, branching, service calls |
| `src/features/onboarding/screens/*` | One presentational component per screen (props in, callbacks out) |
| `src/features/onboarding/components/ui.tsx` | Shared UI primitives (buttons, inputs, chips, banners) |
| `src/features/onboarding/types.ts` | Types for the flow, which double as the API contract |
| `src/services/onboarding/onboardingService.ts` | **Replace these bodies with real API calls** |
| `src/services/onboarding/mockScenario.ts` | Dev-only mock switches. Delete once the backend is live |
| `src/features/onboarding/components/DevScenarioPanel.tsx` | Dev-only panel (hidden in production builds) |
| `src/constants/onboardingOptions.ts` | Languages, interests, community rules, vibe zones (mock config) |

## Screens → service calls

| # | Screen | Service function | Branches |
|---|---|---|---|
| S1 | Splash | `getInviteCodeFromUrl()` | invite link → Get started with the code pre-filled and auto-validated |
| S2–S4 | **Get started** (one screen, `GetStartedScreen`) | **Phone:** `validateInviteCode` → `sendPhoneOtp` → `verifyIdentity('phone', …)`. **Google / Apple:** `validateInviteCode` → `verifyIdentity(provider, …)` → `submitAgeGate(dob, consents)` only if a `dob` came back | Empty code → **standard** · valid code → **invited (priority)** · bad code → inline error, fix or clear it · identity: `new` → S5, `existing-member` → sign in, `banned-device` → blocked · provider birthday under 18 → hard block + device flagged |
| S5 | Basic profile | none (stored in draft) | |
| S6 | Selfie + liveness | `submitLivenessCheck(selfie)` | `pass` → S7 · `retry` → S6 · `duplicate-face` → blocked |
| S7 | Public profile (optional) | none (stored in draft) | |
| S8 | Review & submit | `submitApplication(draft)` | returns the first `ApplicationStatus` |
| — | Under review | `getApplicationStatus()` | routes on the scoring engine decision below |
| — | ID verification | `submitIdDocument(front, back)` | back into scoring |
| — | Human review | `getApplicationStatus()` | back into scoring |
| S9 | Waitlist | `applyInviteCodeToWaitlist(code)`, `saveNotifyPreferences(prefs)` | valid code → priority queue |
| S10 | Rejected | none | shows `reapplyAfter` |
| S11 | Welcome | `completeOnboarding()` | **last onboarding screen** → Home (`src/features/home/HomePage.tsx`, blank for now) |
| S12 | Community rules | `acceptCommunityRules(version)` | **parked**: not in the flow, reachable only from the DEV panel |
| S13 | Vibe dial tutorial | `completeOnboarding()` | **parked**: not in the flow, reachable only from the DEV panel |

### `ApplicationStatus` (scoring engine output)

```ts
| { state: 'in-review'; queue: 'priority' | 'standard'; stats?: { ahead: number; etaMinutes: number } }
| { state: 'id-required' }        // suspected minor
| { state: 'human-review' }       // borderline
| { state: 'waitlisted'; position: number; total: number }
| { state: 'rejected'; reapplyAfter: string }   // ISO date
| { state: 'approved' }
```

While in review, the waiting page shows `stats` as "Ahead of you" and "Est. wait" tiles (hidden if `stats` is missing).
For now the user taps **Check my status** to call `getApplicationStatus()`. Polling or a push/websocket can be added later:
call the container's `routeStatus(status)` when an update arrives.

> The invite code is also validated when its field loses focus, so the user sees “Priority” before submitting. The 18+ declaration and Terms & Privacy share one checkbox; both `consents` flags are sent as true.
>
> **No date-of-birth question.** The app never asks for a birthday. Age relies on the 18+ declaration checkbox, plus a silent `submitAgeGate` when Google shares a birthday (People API `user.birthday.read`; Apple never shares one). Under-18s who tick the box are only caught later by the scoring engine’s “suspected minor → ID verification” branch. This is a deliberate product decision that departs from FigJam S3; confirm it with whoever owns safety and compliance.

## Open questions for backend
1. Invite link format: `?invite=CODE` is assumed. A path such as `/i/CODE` would need a router change.
2. Liveness SDK vendor. `SelfieLivenessScreen` has a placeholder camera viewport to swap out.
3. Session restore: after an app restart, the app should open on the applicant's current status screen
   (waitlist, under review, and so on). This needs a `GET /me` endpoint that returns the onboarding state.
4. Sign-in flow for existing members (`ExistingAccountScreen` → `onSignIn`).
5. Server-side validation must repeat every client check: age, name length, 3–5 interests, at least one language.

## Previewing branches without a backend
Run `npm run dev` and use the **DEV** button in the bottom-right corner to choose mock outcomes
(invite, identity, liveness, decision) or jump to any screen. OTP `000000` simulates a wrong code.
