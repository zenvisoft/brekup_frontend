# Onboarding flow: frontend handoff

Source of truth: the FigJam board **Breakup** (onboarding flow, S1–S14).
Every step talks to the backend (`../brekup_backend`) through `src/services/onboarding/onboardingService.ts`.
SMS and the selfie check are simulated there until real providers are connected. Google sign-in is real once its keys are
in the backend's `.env` (steps in `brekup_backend/README.md`).

## Where things live

| Path | What |
|---|---|
| `src/features/onboarding/OnboardingFlow.tsx` | Flow container: state, branching, service calls |
| `src/features/onboarding/screens/*` | One presentational component per screen (props in, callbacks out) |
| `src/features/onboarding/components/ui.tsx` | Shared UI primitives (buttons, inputs, chips, banners) |
| `src/features/onboarding/types.ts` | Types for the flow, which double as the API contract |
| `src/services/onboarding/onboardingService.ts` | All onboarding API calls |
| `src/services/onboarding/mockScenario.ts` | No longer used. Safe to delete |
| `src/features/onboarding/components/DevScenarioPanel.tsx` | Dev-only panel (hidden in production builds) |
| `src/constants/onboardingOptions.ts` | Languages, interests, community rules, vibe zones (mock config) |

## Screens → service calls

| # | Screen | Service function | Branches |
|---|---|---|---|
| S1 | Splash | `getInviteCodeFromUrl()` | invite link → Get started with the code pre-filled and auto-validated |
| S2–S4 | **Get started** (one screen, `GetStartedScreen`) | **Phone:** `validateInviteCode` → `sendPhoneOtp` → `verifyIdentity('phone', …)`. **Google / Apple:** `validateInviteCode` → `verifyIdentity(provider, …)` → `submitAgeGate(dob, consents)` only if a `dob` came back | Empty code → **standard** · valid code → **invited (priority)** · bad code → inline error, fix or clear it · identity: `new` → S5, `existing-member` → sign in, `banned-device` → blocked · provider birthday under 18 → hard block + device flagged |
| — | **Sign in** (`SignInScreen`, members only) | Same calls with `signIn: true` | `existing-member` → Home or their waiting screen · `no-account` → told so, with a link to Get started. Never creates an account |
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
The waiting screens ask `getApplicationStatus()` every 5 seconds and move on by themselves; **Check my status** asks
right away.

> The invite code is also validated when its field loses focus, so the user sees “Priority” before submitting. The buttons are never greyed out: pressing one without the box ticked, or without a full phone number, shows an error beside it. The 18+ declaration and Terms & Privacy share one checkbox; both `consents` flags are sent as true.
>
> **No date-of-birth question.** The app never asks for a birthday. Age relies on the 18+ declaration checkbox, plus a silent `submitAgeGate` when Google shares a birthday (People API `user.birthday.read`; Apple never shares one). Under-18s who tick the box are only caught later by the scoring engine’s “suspected minor → ID verification” branch. This is a deliberate product decision that departs from FigJam S3; confirm it with whoever owns safety and compliance.

## Still open
1. Liveness SDK vendor. `SelfieLivenessScreen` has a placeholder camera viewport to swap out; no photo is taken today.
2. Apple sign-in needs an Apple developer account. Google does not ask for a birthday (that needs Google's app review), so
   age still relies on the 18+ declaration.
3. Waitlist notifications are saved as preferences but nothing is sent yet.

## Previewing screens
Run both projects (see `brekup_backend/README.md`). The **DEV** button in the bottom-right corner jumps to any screen
for a design check. To reach the review states for real, use the admin console at `/admin`.
