/**
 * Step 1 · Get started. Combines three FigJam steps into one screen:
 *   S2 Invite code (optional) + S3 Age gate (18+ declaration, Terms & Privacy) + S4 Verify identity.
 * There is no date-of-birth question; see docs/onboarding-flow.md for how age is handled.
 *
 * Phases:
 * - 'details': the form.
 * - 'otp':     the 6-digit code sent to the phone.
 */
import React, { useRef } from 'react';
import { AlertCircle, Lock, Sparkles } from 'lucide-react';
import type { InviteCodeError } from '../types';
import { Accent, Banner, BottomActions, Button, Checkbox, Field, FieldLabel, ScreenTitle, StepHeader, Tag, TextInput, TextLink } from '../components/lux';

export type GetStartedPhase = 'details' | 'otp';
export type GetStartedLoading = 'send-otp' | 'google' | 'apple' | 'verify-otp' | null;

export interface GetStartedScreenProps {
  phase: GetStartedPhase;
  step: number;
  totalSteps: number;
  onBack: () => void;

  // Invite code (optional)
  inviteCode: string;
  onInviteCodeChange: (v: string) => void;
  /** Validates the code when the field loses focus, if it isn't empty. */
  onInviteCodeBlur: () => void;
  inviteValidating: boolean;
  inviteError: InviteCodeError | null;
  inviteAccepted: { invitedBy?: string } | null;

  // Age declaration
  /** One checkbox covers the 18+ declaration and Terms & Privacy. */
  consent: boolean;
  onConsentChange: (v: boolean) => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;

  // Identity
  phone: string;
  onPhoneChange: (v: string) => void;
  onSendCode: () => void;
  onProvider: (method: 'google' | 'apple') => void;

  // OTP phase
  otp: string[];
  onOtpChange: (otp: string[]) => void;
  onVerifyOtp: () => void;
  onResendOtp: () => void;
  onEditPhone: () => void;
  resendInSeconds: number;

  loading: GetStartedLoading;
  error: string | null;
}

const INVITE_ERROR_COPY: Record<InviteCodeError, string> = {
  invalid: "That code doesn't exist. Check it, or clear the field to apply without one.",
  used: 'That code has already been used. Clear the field to apply without one.',
  expired: 'That code has expired. Clear the field to apply without one.',
};

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8Z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.6-2.8Z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.6 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
  </svg>
);

const AppleMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
    <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1ZM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5Z" />
  </svg>
);

export const GetStartedScreen: React.FC<GetStartedScreenProps> = (p) => {
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneDigits = p.phone.replace(/\D/g, '');
  const busy = !!p.loading;

  // No date of birth anywhere in this step. Age = the 18+ declaration (plus the birthday Google shares, if any).
  const inviteOk = !p.inviteError && !p.inviteValidating;
  const canUseProvider = p.consent && inviteOk;
  const canSendCode = canUseProvider && phoneDigits.length >= 10;

  const missingHint = (() => {
    if (p.inviteValidating) return null;
    if (p.inviteError) return 'Fix or clear the invite code to continue.';
    if (!p.consent) return 'Tick the box to continue.';
    return null;
  })();

  const setOtpDigit = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, '');
    const next = [...p.otp];
    if (v.length > 1) {
      v.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d));
      p.onOtpChange(next);
      otpRefs.current[Math.min(i + v.length, 5)]?.focus();
      return;
    }
    next[i] = v;
    p.onOtpChange(next);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  };

  /* ── Phase: enter the code ───────────────────────────────────── */
  if (p.phase === 'otp') {
    const otpComplete = p.otp.every((d) => d !== '');
    return (
      <>
        <StepHeader onBack={p.onEditPhone} step={p.step} totalSteps={p.totalSteps} />
        <ScreenTitle
          title={
            <>
              One tiny code, <Accent>then you're in</Accent>.
            </>
          }
          subtitle={
            <>
              We texted a 6-digit code to <span className="text-lux-ivory">{p.phone}</span>. Wrong number?{' '}
              <TextLink onClick={p.onEditPhone}>Edit</TextLink>
            </>
          }
        />
        <fieldset className="flex flex-col gap-3">
          <FieldLabel as="legend">Enter code</FieldLabel>
          <div className="grid grid-cols-6 gap-3">
            {p.otp.map((d, i) => (
              <input
                key={i}
                ref={(el) => (otpRefs.current[i] = el)}
                aria-label={`Digit ${i + 1}`}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                autoFocus={i === 0}
                maxLength={6}
                value={d}
                onChange={(e) => setOtpDigit(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !d && i > 0) otpRefs.current[i - 1]?.focus();
                }}
                className={`h-16 border-0 border-b bg-transparent text-center font-lux-display text-3xl text-lux-ivory caret-lux-champagne outline-none transition-colors focus:border-lux-champagne ${
                  p.error ? 'border-lux-garnet-light' : d ? 'border-lux-champagne' : 'border-lux-line'
                }`}
              />
            ))}
          </div>
          {p.error && (
            <p role="alert" className="text-[13px] text-lux-garnet-light">
              {p.error}
            </p>
          )}
          <p className="text-[13px] text-lux-taupe">
            {p.resendInSeconds > 0 ? (
              <>Didn't get it? Resend in 0:{String(p.resendInSeconds).padStart(2, '0')}</>
            ) : (
              <>
                Didn't get it? <TextLink onClick={p.onResendOtp}>Resend code</TextLink>
              </>
            )}
          </p>
        </fieldset>
        <BottomActions>
          <Button onClick={p.onVerifyOtp} loading={p.loading === 'verify-otp'} disabled={!otpComplete}>
            Verify &amp; continue
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-lux-taupe">
            <Lock size={12} strokeWidth={1.5} /> Your number stays private. We only use it to keep Brekup safe.
          </p>
        </BottomActions>
      </>
    );
  }

  /* ── Phase: details ──────────────────────────────────────────── */
  return (
    <>
      <StepHeader onBack={busy ? undefined : p.onBack} step={p.step} totalSteps={p.totalSteps} />
      <ScreenTitle
        title={
          <>
            Let's get you <Accent>in</Accent>.
          </>
        }
        subtitle="Live video chats with verified strangers, 3 minutes at a time. Strictly platonic."
      />

      <form
        className="flex flex-col gap-7"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSendCode) p.onSendCode();
        }}
      >
        {/* Invite code (optional) */}
        <Field
          label="Invite code · optional"
          htmlFor="invite-code"
          error={p.inviteError ? INVITE_ERROR_COPY[p.inviteError] : undefined}
          hint={p.inviteValidating ? 'Checking code…' : p.inviteAccepted ? undefined : 'Got one from a friend? You’ll be reviewed first.'}
        >
          <div className="relative">
            <TextInput
              id="invite-code"
              value={p.inviteCode}
              onChange={(e) => p.onInviteCodeChange(e.target.value.toUpperCase())}
              onBlur={p.onInviteCodeBlur}
              placeholder="BRK-000-CODE"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              invalid={!!p.inviteError}
              className="pr-28 font-lux-label !text-[17px] !tracking-[0.25em]"
            />
            {p.inviteAccepted && (
              <span className="absolute right-0 top-1/2 -translate-y-1/2">
                <Tag tone="gold">
                  <Sparkles size={11} strokeWidth={1.5} /> Priority
                </Tag>
              </span>
            )}
          </div>
        </Field>
        {p.inviteAccepted?.invitedBy && (
          <p className="-mt-3 text-[13px] text-lux-champagne">{p.inviteAccepted.invitedBy} vouched for you.</p>
        )}

        <Checkbox id="consent" checked={p.consent} onChange={p.onConsentChange}>
          I'm 18 or older and I agree to the{' '}
          <button type="button" onClick={(e) => { e.preventDefault(); p.onOpenTerms(); }} className="text-lux-champagne underline decoration-lux-line underline-offset-4 hover:decoration-lux-champagne">
            Terms
          </button>{' '}
          and{' '}
          <button type="button" onClick={(e) => { e.preventDefault(); p.onOpenPrivacy(); }} className="text-lux-champagne underline decoration-lux-line underline-offset-4 hover:decoration-lux-champagne">
            Privacy Policy
          </button>
          .
        </Checkbox>

        {/* Quickest path: Google / Apple */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={<GoogleMark />} loading={p.loading === 'google'} disabled={!canUseProvider || busy} onClick={() => p.onProvider('google')}>
            Google
          </Button>
          <Button variant="secondary" icon={<AppleMark />} loading={p.loading === 'apple'} disabled={!canUseProvider || busy} onClick={() => p.onProvider('apple')}>
            Apple
          </Button>
        </div>

        <div className="flex items-center gap-4 font-lux-label text-[12px] text-lux-taupe" aria-hidden="true">
          <span className="h-px flex-1 bg-lux-line" /> or use your phone <span className="h-px flex-1 bg-lux-line" />
        </div>

        <Field label="Phone number" htmlFor="phone">
          <TextInput
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={p.phone}
            onChange={(e) => p.onPhoneChange(e.target.value)}
          />
        </Field>

        {p.error && (
          <Banner tone="error" icon={<AlertCircle size={18} strokeWidth={1.5} />}>
            {p.error}
          </Banner>
        )}
      </form>

      <BottomActions>
        <Button onClick={p.onSendCode} loading={p.loading === 'send-otp'} disabled={!canSendCode || busy}>
          Send my code
        </Button>
        {missingHint && !busy && <p className="text-center text-xs text-lux-taupe">{missingHint}</p>}
      </BottomActions>
    </>
  );
};
