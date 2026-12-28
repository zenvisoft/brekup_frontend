/**
 * Onboarding flow container.
 *
 * Owns flow state and talks to services/onboarding/onboardingService.ts.
 * Screens in ./screens are presentational and receive everything through props.
 * Branching mirrors the FigJam "Breakup" onboarding board — see docs/onboarding-flow.md.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ApplicationStatus,
  QueueStats,
  BlockReason,
  DateOfBirth,
  IdentityCheckResult,
  InviteCodeError,
  NotifyPreferences,
  OnboardingDraft,
  OnboardingStep,
  PublicProfilePlatform,
} from './types';
import * as api from '../../services/onboarding/onboardingService';
import { ApiError, messageOf } from '../../services/api';
import { askGoogle, prepareGoogle } from '../../services/google';
import { COMMUNITY_RULES, COMMUNITY_RULES_VERSION, INTEREST_OPTIONS, LANGUAGE_OPTIONS } from '../../constants/onboardingOptions';
import { OnboardingShell } from './components/lux';
import { HeroPanel } from './components/HeroPanel';
import { DevScenarioPanel } from './components/DevScenarioPanel';
import { SplashScreen } from './screens/SplashScreen';
import { GetStartedScreen, GetStartedLoading, GetStartedPhase } from './screens/GetStartedScreen';
import { OtpScreen } from './screens/OtpScreen';
import { SignInScreen } from './screens/SignInScreen';
import { BasicProfileScreen, INTERESTS_MAX } from './screens/BasicProfileScreen';
import { SelfieLivenessScreen, LivenessPhase } from './screens/SelfieLivenessScreen';
import { LinkPublicProfileScreen } from './screens/LinkPublicProfileScreen';
import { ReviewSubmitScreen } from './screens/ReviewSubmitScreen';
import { UnderReviewScreen } from './screens/UnderReviewScreen';
import { IdVerificationScreen } from './screens/IdVerificationScreen';
import { WaitlistScreen } from './screens/WaitlistScreen';
import { RejectedScreen } from './screens/RejectedScreen';
import { BlockedScreen } from './screens/BlockedScreen';
import { ExistingAccountScreen } from './screens/ExistingAccountScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { CommunityRulesScreen } from './screens/CommunityRulesScreen';
import { VibeDialTutorialScreen } from './screens/VibeDialTutorialScreen';

export type ExternalLink = 'terms' | 'privacy' | 'guidelines' | 'support';

export interface OnboardingFlowProps {
  /** Someone already signed in: open on their current screen instead of the splash. */
  resume?: { status: ApplicationStatus | 'blocked'; displayName: string };
  /** Welcome (S11) finished → straight into matching, or Home to pick a vibe first. */
  onComplete: (next: 'match' | 'home') => void | Promise<void>;
  /** Existing member proved who they are: load their account. */
  onSignIn: () => void | Promise<void>;
  onOpenLink: (link: ExternalLink) => void;
}

/** Application steps that show the progress bar. 'get-started' combines FigJam S2–S4. */
const APPLICATION_STEPS: OnboardingStep[] = [
  'get-started',
  'basic-profile',
  'selfie-liveness',
  'link-public-profile',
  'review-submit',
];

const EMPTY_DRAFT: OnboardingDraft = {
  inviteCode: '',
  applicantType: 'standard',
  dob: { day: '', month: '', year: '' },
  ageDeclared: false,
  termsAccepted: false,
  phone: '+91 ',
  displayName: '',
  languages: [],
  interests: [],
  selfieCaptured: false,
};

const POLL_MS = 5000;
/** Screens where someone waits for us, and the status that keeps them there. */
const WAITING: Partial<Record<OnboardingStep, ApplicationStatus['state']>> = {
  'under-review': 'in-review',
  'human-review': 'human-review',
  waitlist: 'waitlisted',
};

const LIVENESS_CHALLENGES = ['Look straight at the camera', 'Turn your head left', 'Now turn right', 'Blink twice'];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ resume, onComplete, onSignIn, onOpenLink }) => {
  /* ── Navigation ─────────────────────────────────────────────── */
  const [step, setStep] = useState<OnboardingStep>('splash');
  const [history, setHistory] = useState<OnboardingStep[]>([]);
  const [forward, setForward] = useState(true); // which side the next screen slides in from

  const go = useCallback((next: OnboardingStep, opts: { replace?: boolean; resetHistory?: boolean } = {}) => {
    setHistory((h) => (opts.resetHistory ? [] : opts.replace ? h : [...h, step]));
    setForward(true);
    setStep(next);
    window.scrollTo({ top: 0 });
  }, [step]);

  const back = useCallback(() => {
    setForward(false);
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) setStep(prev);
      return h.slice(0, -1);
    });
  }, []);

  /* ── Draft ──────────────────────────────────────────────────── */
  const [draft, setDraft] = useState<OnboardingDraft>({ ...EMPTY_DRAFT, displayName: resume?.displayName ?? '' });
  const patch = (p: Partial<OnboardingDraft>) => setDraft((d) => ({ ...d, ...p }));

  /* ── Step 1 · Get started (FigJam S2 invite + S3 age gate + S4 identity) ── */
  const [gsPhase, setGsPhase] = useState<GetStartedPhase>('details');
  const [gsLoading, setGsLoading] = useState<GetStartedLoading>(null);
  const [gsError, setGsError] = useState<string | null>(null);

  // Invite code
  const [inviteValidating, setInviteValidating] = useState(false);
  const [inviteError, setInviteError] = useState<InviteCodeError | null>(null);
  const [inviteAccepted, setInviteAccepted] = useState<{ invitedBy?: string } | null>(null);
  const [inviteFromLink, setInviteFromLink] = useState(false);

  useEffect(() => {
    const code = api.getInviteCodeFromUrl();
    if (code) {
      patch({ inviteCode: code });
      setInviteFromLink(true);
    }
  }, []);

  /** Returns true when the code is valid. An empty field means a standard application. */
  const validateInvite = async (code = draft.inviteCode): Promise<boolean> => {
    if (!code.trim()) {
      patch({ applicantType: 'standard', invitedBy: undefined });
      return true;
    }
    if (inviteAccepted) return true;
    setInviteValidating(true);
    setInviteError(null);
    setGsError(null);
    let res;
    try {
      res = await api.validateInviteCode(code.trim());
    } catch (e) {
      setGsError(messageOf(e));
      return false;
    } finally {
      setInviteValidating(false);
    }
    if (res.ok === true) {
      patch({ inviteCode: res.code, applicantType: 'invited', invitedBy: res.invitedBy });
      setInviteAccepted({ invitedBy: res.invitedBy });
      return true;
    }
    setInviteError(res.error);
    return false;
  };

  /** Over to signing in, or from there to applying. Starts clean, without errors from the other screen. */
  const openSignIn = () => {
    setSigningIn(true);
    setNoAccount(false);
    setGsPhase('details');
    setGsError(null);
    go('sign-in', { replace: step === 'get-started' });
  };
  const startApplication = () => {
    setSigningIn(false);
    setNoAccount(false);
    setGsPhase('details');
    setGsError(null);
    go('get-started', { replace: step === 'sign-in' });
    // Came via invite link → validate the pre-filled code straight away.
    if (inviteFromLink && !inviteAccepted) validateInvite();
  };

  // Identity
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [resendIn, setResendIn] = useState(0);
  const [blockReason, setBlockReason] = useState<BlockReason>('banned-device');
  const [existingFromSplash, setExistingFromSplash] = useState(false);
  // Came from "Already a member? Sign in": skip the "you've got an account" screen after the code.
  const [signingIn, setSigningIn] = useState(false);
  const [noAccount, setNoAccount] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleIdentityResult = (result: IdentityCheckResult) => {
    // Going Back to step 1 later should show the form, not the code entry.
    setGsPhase('details');
    if (result === 'no-account') setNoAccount(true);
    else if (result === 'new') go('basic-profile');
    else if (result === 'existing-member' && signingIn) onSignIn();
    else if (result === 'existing-member') {
      setExistingFromSplash(false);
      go('existing-account');
    } else {
      setBlockReason('banned-device');
      go('blocked', { resetHistory: true });
    }
  };

  /** S3 age gate. Sends the user to the hard block when under 18. */
  const passAgeGate = async (dob: DateOfBirth): Promise<boolean> => {
    const { allowed } = await api.submitAgeGate(dob);
    if (!allowed) go('blocked-underage', { resetHistory: true });
    return allowed;
  };

  /**
   * After a new user's identity is verified. There is no birthday question: if the provider shared a
   * birthday (Google can), run the age gate with it silently; otherwise rely on the 18+ declaration.
   */
  const ageCheckThenContinue = async (sharedDob?: DateOfBirth) => {
    if (sharedDob) {
      patch({ dob: sharedDob });
      if (!(await passAgeGate(sharedDob))) return;
    }
    handleIdentityResult('new');
  };

  /**
   * No date-of-birth question anywhere. Order:
   *   Phone:          invite → send code → verify code → identity result → continue.
   *   Google / Apple: invite → sign in (identity result + birthday if shared) → silent age gate if shared → continue.
   * Existing members and banned devices skip the age gate. Stops at the first check that fails.
   */
  const consents = { ageDeclared: draft.ageDeclared, termsAccepted: draft.termsAccepted };
  const continueWith = async (method: 'phone' | 'google' | 'apple') => {
    setGsLoading(method === 'phone' ? 'send-otp' : method);
    setGsError(null);
    setNoAccount(false);
    try {
      if (!signingIn && !(await validateInvite())) return;

      if (method === 'phone') {
        const { resendAfterSeconds } = await api.sendPhoneOtp(draft.phone);
        setOtp(['', '', '', '', '', '']);
        setResendIn(resendAfterSeconds);
        setGsPhase('otp');
        return;
      }

      const code = method === 'google' ? await askGoogle() : undefined;
      if (code === null) return; // they closed Google's window
      const res = await api.verifyIdentity(method, { code, signIn: signingIn }, consents);
      patch({ identityMethod: method });
      if (res.ok === false) return;
      // Fill in what Google told us, without overwriting a name they already typed.
      const { google } = res;
      if (google) setDraft((d) => ({ ...d, displayName: d.displayName || google.name, email: google.email ?? undefined, picture: google.picture ?? undefined }));
      // Existing members and banned devices don't need an age check.
      if (res.result !== 'new') return handleIdentityResult(res.result);
      await ageCheckThenContinue(res.dob);
    } catch (e) {
      setGsError(messageOf(e));
    } finally {
      setGsLoading(null);
    }
  };

  useEffect(() => {
    if (step === 'get-started' || step === 'sign-in') prepareGoogle().catch(() => {}); // any problem is shown when they click
  }, [step]);

  const resendOtp = async () => {
    setGsError(null);
    try {
      const { resendAfterSeconds } = await api.sendPhoneOtp(draft.phone);
      setOtp(['', '', '', '', '', '']);
      setResendIn(resendAfterSeconds);
    } catch (e) {
      setGsError(messageOf(e));
    }
  };

  const verifyOtp = async () => {
    setGsLoading('verify-otp');
    setGsError(null);
    let res;
    try {
      res = await api.verifyIdentity('phone', { phone: draft.phone, otp: otp.join(''), signIn: signingIn }, consents);
    } catch (e) {
      setGsError(messageOf(e));
      return;
    } finally {
      setGsLoading(null);
    }
    if (res.ok === false) {
      setGsError("That code isn't right. Check the SMS and try again.");
      return;
    }
    patch({ identityMethod: 'phone' });
    handleIdentityResult(res.result);
  };

  /* ── S5 Basic profile ───────────────────────────────────────── */
  const toggle = (list: string[], v: string, max = Infinity) =>
    list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v];

  /* ── S6 Selfie + liveness ───────────────────────────────────── */
  const [livenessPhase, setLivenessPhase] = useState<LivenessPhase>('intro');
  const [challengeIdx, setChallengeIdx] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const startLiveness = async () => {
    // TODO: replace this simulated challenge sequence with the liveness SDK. No photo is taken or sent yet.
    setLivenessPhase('capturing');
    setChallengeIdx(0);
    LIVENESS_CHALLENGES.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setChallengeIdx(i), i * 900));
    });
    await new Promise((r) => setTimeout(r, LIVENESS_CHALLENGES.length * 900));
    setLivenessPhase('checking');
    const result = await api.submitLivenessCheck().catch(() => 'retry' as const);
    if (result === 'pass') {
      setLivenessPhase('passed');
      patch({ selfieCaptured: true });
      timers.current.push(window.setTimeout(() => go('link-public-profile'), 900));
    } else if (result === 'retry') {
      setLivenessPhase('retry');
    } else {
      setBlockReason('duplicate-face');
      go('blocked', { resetHistory: true });
    }
  };

  /* ── S7 Public profile ──────────────────────────────────────── */
  const [ppPlatform, setPpPlatform] = useState<PublicProfilePlatform | null>(null);
  const [ppHandle, setPpHandle] = useState('');
  const [ppConsent, setPpConsent] = useState(false);

  /* ── S8 Submit + decision ───────────────────────────────────── */
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [queue, setQueue] = useState<'priority' | 'standard'>('standard');
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [waitlist, setWaitlist] = useState({ position: 0, total: 0 });
  const [reapplyAfter, setReapplyAfter] = useState('');

  const routeStatus = useCallback(
    (s: ApplicationStatus) => {
      const opts = { resetHistory: true };
      switch (s.state) {
        case 'in-review':
          setQueue(s.queue);
          setQueueStats(s.stats ?? null);
          return go('under-review', opts);
        case 'id-required':
          return go('id-verification', opts);
        case 'human-review':
          return go('human-review', opts);
        case 'waitlisted':
          setWaitlist({ position: s.position, total: s.total });
          return go('waitlist', opts);
        case 'rejected':
          setReapplyAfter(s.reapplyAfter);
          return go('rejected', opts);
        case 'approved':
          return go('welcome', opts);
      }
    },
    [go]
  );

  const submit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      routeStatus(await api.submitApplication(draft));
    } catch (e) {
      setSubmitError(messageOf(e));
      // The code was used by someone else in the meantime: step 1 has to ask again.
      if (e instanceof ApiError && e.body.inviteError) setInviteAccepted(null);
    } finally {
      setSubmitting(false);
    }
  };

  // Signed in already (reload, or signing back in): go straight to where they left off.
  useEffect(() => {
    if (!resume) return;
    if (resume.status === 'blocked') go('blocked', { resetHistory: true });
    else routeStatus(resume.status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Waiting for a decision: ask every few seconds, so approval opens the door without a reload or a tap.
  const waiting = WAITING[step];
  useEffect(() => {
    if (!waiting) return;
    let stopped = false;
    let timer = 0;
    const check = async () => {
      window.clearTimeout(timer);
      try {
        const s = await api.getApplicationStatus();
        if (stopped) return;
        if (s.state !== waiting) return routeStatus(s);
        // Same place, fresh numbers. The page doesn't move.
        if (s.state === 'in-review') setQueueStats(s.stats ?? null);
        if (s.state === 'waitlisted') setWaitlist({ position: s.position, total: s.total });
      } catch {
        /* offline for a moment: ask again */
      }
      if (!stopped) timer = window.setTimeout(check, POLL_MS);
    };
    const onShow = () => !document.hidden && check(); // browsers slow timers down in hidden tabs
    timer = window.setTimeout(check, POLL_MS);
    document.addEventListener('visibilitychange', onShow);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onShow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  // While in a review queue, the user can also tap "Check my status" to fetch the scoring engine decision.
  const [checkingStatus, setCheckingStatus] = useState(false);
  const checkStatus = async () => {
    setCheckingStatus(true);
    try {
      routeStatus(await api.getApplicationStatus());
    } catch {
      /* still under review as far as we know; they can tap again */
    } finally {
      setCheckingStatus(false);
    }
  };

  /* ── ID verification ────────────────────────────────────────── */
  const [idFront, setIdFront] = useState<File | null>(null);
  const [idBack, setIdBack] = useState<File | null>(null);
  const [idSubmitting, setIdSubmitting] = useState(false);
  const [idError, setIdError] = useState<string | null>(null);

  /* ── S9 Waitlist ────────────────────────────────────────────── */
  const [wlCode, setWlCode] = useState('');
  const [wlValidating, setWlValidating] = useState(false);
  const [wlError, setWlError] = useState<InviteCodeError | null>(null);
  const [notify, setNotify] = useState<NotifyPreferences>({ push: true, sms: false, email: true });

  const applyWaitlistCode = async () => {
    setWlValidating(true);
    setWlError(null);
    const res = await api.applyInviteCodeToWaitlist(wlCode).catch(() => ({ ok: false as const, error: 'invalid' as const, status: undefined }));
    setWlValidating(false);
    if (res.ok === false) return setWlError(res.error);
    patch({ applicantType: 'invited', inviteCode: res.code, invitedBy: res.invitedBy });
    if (res.status) routeStatus(res.status);
  };

  /* ── S12 / S13 ──────────────────────────────────────────────── */
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [rulesSubmitting, setRulesSubmitting] = useState(false);
  const [tutorialSlide, setTutorialSlide] = useState(0);
  const [dial, setDial] = useState(50);
  const [finishing, setFinishing] = useState(false);

  /* ── Render ─────────────────────────────────────────────────── */
  const appStepIdx = APPLICATION_STEPS.indexOf(step);
  const progress = { step: appStepIdx + 1, totalSteps: APPLICATION_STEPS.length };

  const screen = (() => {
    switch (step) {
      case 'splash':
        return (
          <SplashScreen
            onGetStarted={startApplication}
            onSignIn={openSignIn}
          />
        );

      case 'sign-in':
      case 'get-started':
        if (gsPhase === 'otp')
          return (
            <OtpScreen
              {...(step === 'get-started' ? progress : {})}
              phone={draft.phone}
              otp={otp}
              onOtpChange={(o) => {
                setOtp(o);
                setGsError(null);
              }}
              onVerify={verifyOtp}
              onResend={resendOtp}
              onEditPhone={() => {
                setGsPhase('details');
                setGsError(null);
              }}
              resendInSeconds={resendIn}
              verifying={gsLoading === 'verify-otp'}
              error={gsError}
            />
          );
        if (step === 'sign-in')
          return (
            <SignInScreen
              onBack={back}
              onGoogle={() => continueWith('google')}
              phone={draft.phone}
              onPhoneChange={(v) => {
                patch({ phone: v });
                setGsError(null);
                setNoAccount(false);
              }}
              onSendCode={() => continueWith('phone')}
              loading={gsLoading}
              error={gsError}
              noAccount={noAccount}
              onApply={startApplication}
            />
          );
        return (
          <GetStartedScreen
            {...progress}
            onSignIn={openSignIn}
            onBack={back}
            inviteCode={draft.inviteCode}
            onInviteCodeChange={(c) => {
              patch({ inviteCode: c, applicantType: 'standard', invitedBy: undefined });
              setInviteError(null);
              setInviteAccepted(null);
            }}
            onInviteCodeBlur={() => {
              if (draft.inviteCode.trim() && !inviteAccepted && !inviteValidating) validateInvite();
            }}
            inviteValidating={inviteValidating}
            inviteError={inviteError}
            inviteAccepted={inviteAccepted}
            consent={draft.ageDeclared && draft.termsAccepted}
            onConsentChange={(v) => patch({ ageDeclared: v, termsAccepted: v })}
            onOpenTerms={() => onOpenLink('terms')}
            onOpenPrivacy={() => onOpenLink('privacy')}
            phone={draft.phone}
            onPhoneChange={(v) => {
              patch({ phone: v });
              setGsError(null);
            }}
            onSendCode={() => continueWith('phone')}
            onProvider={(m) => continueWith(m)}
            loading={gsLoading}
            error={gsError}
          />
        );

      case 'basic-profile':
        return (
          <BasicProfileScreen
            {...progress}
            displayName={draft.displayName}
            picture={draft.picture}
            onDisplayNameChange={(v) => patch({ displayName: v })}
            languages={draft.languages}
            onToggleLanguage={(l) => patch({ languages: toggle(draft.languages, l) })}
            interests={draft.interests}
            onToggleInterest={(i) => patch({ interests: toggle(draft.interests, i, INTERESTS_MAX) })}
            languageOptions={LANGUAGE_OPTIONS}
            interestOptions={INTEREST_OPTIONS}
            onSubmit={() => go(draft.selfieCaptured ? 'review-submit' : 'selfie-liveness')}
            onBack={back}
          />
        );

      case 'selfie-liveness':
        return (
          <SelfieLivenessScreen
            {...progress}
            phase={livenessPhase}
            challenge={LIVENESS_CHALLENGES[challengeIdx]}
            onStart={startLiveness}
            onBack={back}
          />
        );

      case 'link-public-profile':
        return (
          <LinkPublicProfileScreen
            {...progress}
            platform={ppPlatform}
            onPlatformChange={(p) => {
              setPpPlatform(p);
              setPpHandle('');
            }}
            handle={ppHandle}
            onHandleChange={setPpHandle}
            consent={ppConsent}
            onConsentChange={setPpConsent}
            onSubmit={() => {
              patch({ publicProfile: { platform: ppPlatform!, handle: ppHandle.trim(), consent: ppConsent } });
              go('review-submit');
            }}
            onSkip={() => {
              patch({ publicProfile: undefined });
              go('review-submit');
            }}
            onBack={back}
          />
        );

      case 'review-submit':
        return (
          <ReviewSubmitScreen
            {...progress}
            draft={draft}
            submitting={submitting}
            error={submitError}
            onEdit={(s) => go(s)}
            onSubmit={submit}
            onBack={back}
          />
        );

      case 'under-review':
        return <UnderReviewScreen variant="queue" queue={queue} stats={queueStats} onCheckStatus={checkStatus} checking={checkingStatus} />;

      case 'human-review':
        return <UnderReviewScreen variant="human-review" queue={queue} onCheckStatus={checkStatus} checking={checkingStatus} />;

      case 'id-verification':
        return (
          <IdVerificationScreen
            frontFileName={idFront?.name ?? null}
            backFileName={idBack?.name ?? null}
            onPickFront={setIdFront}
            onPickBack={setIdBack}
            submitting={idSubmitting}
            error={idError}
            onSubmit={async () => {
              setIdSubmitting(true);
              setIdError(null);
              try {
                routeStatus(await api.submitIdDocument(idFront, idBack));
              } catch (e) {
                setIdError(messageOf(e));
              } finally {
                setIdSubmitting(false);
              }
            }}
          />
        );

      case 'waitlist':
        return (
          <WaitlistScreen
            position={waitlist.position}
            total={waitlist.total}
            inviteCode={wlCode}
            onInviteCodeChange={(v) => {
              setWlCode(v);
              setWlError(null);
            }}
            inviteValidating={wlValidating}
            inviteError={wlError}
            onApplyInvite={applyWaitlistCode}
            notify={notify}
            onToggleNotify={(k) => {
              const next = { ...notify, [k]: !notify[k] };
              setNotify(next);
              api.saveNotifyPreferences(next).catch(() => setNotify(notify));
            }}
          />
        );

      case 'rejected':
        return <RejectedScreen reapplyAfter={reapplyAfter || new Date().toISOString()} onOpenGuidelines={() => onOpenLink('guidelines')} />;

      case 'blocked-underage':
        return <BlockedScreen reason="underage" onContactSupport={() => onOpenLink('support')} />;

      case 'blocked':
        return <BlockedScreen reason={blockReason} onContactSupport={() => onOpenLink('support')} />;

      case 'existing-account':
        return (
          <ExistingAccountScreen
            fromSplash={existingFromSplash}
            maskedIdentifier={draft.identityMethod === 'phone' ? maskPhone(draft.phone) : undefined}
            onSignIn={onSignIn}
            onBack={back}
          />
        );

      case 'welcome':
        // Onboarding ends here → Home. Community rules and the Vibe Dial tutorial are parked
        // (still reachable from the DEV panel) until they find a new home in the product.
        return (
          <WelcomeScreen
            displayName={draft.displayName}
            finishing={finishing}
            onContinue={async (next) => {
              setFinishing(true);
              try {
                await api.completeOnboarding();
                await onComplete(next);
              } finally {
                setFinishing(false);
              }
            }}
          />
        );

      case 'community-rules':
        return (
          <CommunityRulesScreen
            rules={COMMUNITY_RULES}
            agreed={rulesAgreed}
            onAgreedChange={setRulesAgreed}
            submitting={rulesSubmitting}
            onAccept={async () => {
              setRulesSubmitting(true);
              await api.acceptCommunityRules(COMMUNITY_RULES_VERSION).catch(() => {});
              setRulesSubmitting(false);
              go('vibe-dial-tutorial', { resetHistory: true });
            }}
          />
        );

      case 'vibe-dial-tutorial':
        return (
          <VibeDialTutorialScreen
            slide={tutorialSlide}
            onSlideChange={setTutorialSlide}
            dialValue={dial}
            onDialChange={setDial}
            finishing={finishing}
            onFinish={async () => {
              setFinishing(true);
              try {
                await api.completeOnboarding();
                await onComplete('home');
              } finally {
                setFinishing(false);
              }
            }}
          />
        );
    }
  })();

  return (
    <OnboardingShell hero={<HeroPanel step={step} />}>
      {/* key forces a fresh mount per step so focus and scroll reset */}
      <div key={`${step}-${gsPhase}`} className="lux-step flex flex-1 flex-col" style={{ ['--lux-from' as string]: forward ? '40px' : '-40px' }}>
        {screen}
      </div>
      <style>{`@keyframes brkFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`}</style>
      <DevScenarioPanel
        currentStep={step}
        onJump={(s) => {
          if (s === 'waitlist' && !waitlist.total) setWaitlist({ position: 1284, total: 5210 });
          if (s === 'basic-profile' || s === 'review-submit') {
            if (!draft.displayName) patch({ displayName: 'Riya Sharma', languages: ['English', 'Hindi'], interests: ['Hot takes', 'Music', 'Memes'] });
          }
          go(s, { resetHistory: true });
        }}
      />
    </OnboardingShell>
  );
};

const maskPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.length < 4 ? phone : `+${digits.slice(0, 2)} •••• ••${digits.slice(-3)}`;
};
