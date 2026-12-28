/**
 * Step 1 · Get started. Combines three FigJam steps into one screen:
 *   S2 Invite code (optional) + S3 Age gate (18+ declaration, Terms & Privacy) + S4 Verify identity.
 * There is no date-of-birth question; see docs/onboarding-flow.md for how age is handled.
 * The code we text is entered on OtpScreen.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Sparkles } from 'lucide-react';
import type { InviteCodeError } from '../types';
import { Accent, Banner, BottomActions, Button, Checkbox, Field, ScreenTitle, StepHeader, Tag, TextInput, TextLink } from '../components/lux';
import { GoogleMark } from '../components/GoogleMark';

export type GetStartedPhase = 'details' | 'otp';
export type GetStartedLoading = 'send-otp' | 'google' | 'apple' | 'verify-otp' | null;

export interface GetStartedScreenProps {
  step: number;
  totalSteps: number;
  onBack: () => void;
  /** Already a member: over to the sign-in screen. */
  onSignIn: () => void;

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

  loading: GetStartedLoading;
  error: string | null;
}

const INVITE_ERROR_COPY: Record<InviteCodeError, string> = {
  invalid: "That code doesn't exist. Check it, or clear the field to apply without one.",
  used: 'That code has already been used. Clear the field to apply without one.',
  expired: 'That code has expired. Clear the field to apply without one.',
};

const AppleMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
    <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1ZM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5Z" />
  </svg>
);

export const GetStartedScreen: React.FC<GetStartedScreenProps> = (p) => {
  const phoneDigits = p.phone.replace(/\D/g, '');
  const busy = !!p.loading;

  // No date of birth anywhere in this step. Age = the 18+ declaration (plus the birthday Google shares, if any).
  // The buttons always work: if something is missing, they say what, next to the thing itself.
  const [asked, setAsked] = useState<'none' | 'provider' | 'phone'>('none');
  const [tries, setTries] = useState(0); // replays the shake
  const consentMissing = asked !== 'none' && !p.consent;
  const phoneMissing = asked === 'phone' && phoneDigits.length < 10;
  const formRef = useRef<HTMLFormElement>(null);

  const attempt = (how: 'provider' | 'phone', go: () => void) => {
    if (busy) return;
    setAsked(how);
    setTries((n) => n + 1);
    if (p.inviteValidating || p.inviteError || !p.consent || (how === 'phone' && phoneDigits.length < 10)) return;
    go();
  };
  // Bring the first problem into view and put the cursor there.
  useEffect(() => {
    if (!tries) return;
    const id = p.inviteError ? 'invite-code' : consentMissing ? 'consent' : phoneMissing ? 'phone' : null;
    const el = id && formRef.current?.querySelector<HTMLElement>(`#${id}`);
    if (!el) return;
    el.focus({ preventScroll: true });
    (el.closest('label') ?? el).scrollIntoView({ block: 'center', behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tries]);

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
        ref={formRef}
        noValidate
        className="flex flex-col gap-7"
        onSubmit={(e) => {
          e.preventDefault();
          attempt('phone', p.onSendCode);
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

        <div key={consentMissing ? tries : 'ok'} className={consentMissing ? 'lux-shake' : ''}>
          <Checkbox
            id="consent"
            checked={p.consent}
            onChange={p.onConsentChange}
            error={consentMissing ? 'Tick this box to continue. Brekup.com is only for people aged 18 or over.' : undefined}
          >
            <span className="block text-[15px] font-medium">I am 18 or older</span>
            <span className="text-lux-taupe">
              and I agree to the{' '}
              <button type="button" onClick={(e) => { e.preventDefault(); p.onOpenTerms(); }} className="text-lux-champagne underline decoration-lux-line underline-offset-4 hover:decoration-lux-champagne">
                Terms
              </button>{' '}
              and{' '}
              <button type="button" onClick={(e) => { e.preventDefault(); p.onOpenPrivacy(); }} className="text-lux-champagne underline decoration-lux-line underline-offset-4 hover:decoration-lux-champagne">
                Privacy Policy
              </button>
              .
            </span>
          </Checkbox>
        </div>

        {/* Quickest path: Google / Apple */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={<GoogleMark />} loading={p.loading === 'google'} disabled={busy} onClick={() => attempt('provider', () => p.onProvider('google'))}>
            Google
          </Button>
          <Button variant="secondary" icon={<AppleMark />} loading={p.loading === 'apple'} disabled={busy} onClick={() => attempt('provider', () => p.onProvider('apple'))}>
            Apple
          </Button>
        </div>

        <div className="flex items-center gap-4 font-lux-label text-[12px] text-lux-taupe" aria-hidden="true">
          <span className="h-px flex-1 bg-lux-line" /> or use your phone <span className="h-px flex-1 bg-lux-line" />
        </div>

        <Field label="Phone number" htmlFor="phone" error={phoneMissing ? 'Enter your full number with the country code, like +91 98765 43210.' : undefined}>
          <TextInput
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={p.phone}
            invalid={phoneMissing}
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
        <Button onClick={() => attempt('phone', p.onSendCode)} loading={p.loading === 'send-otp'} disabled={busy}>
          Send my code
        </Button>
        <p className="text-center text-sm text-lux-taupe">
          Already a member? <TextLink onClick={p.onSignIn}>Sign in</TextLink>
        </p>
      </BottomActions>
    </>
  );
};
