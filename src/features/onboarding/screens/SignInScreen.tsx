/**
 * Members' entrance: signing back in. Deliberately not the sign-up form: no steps, no invite code, no consent,
 * just the two ways in. Someone without an account is pointed to sign-up instead of getting one by accident.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Smartphone } from 'lucide-react';
import { Accent, Banner, Button, Eyebrow, Field, Seal, TextInput, TextLink } from '../components/lux';
import { GoogleMark } from '../components/GoogleMark';

export interface SignInScreenProps {
  onBack: () => void;
  onGoogle: () => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  onSendCode: () => void;
  loading: 'send-otp' | 'google' | 'apple' | 'verify-otp' | null;
  error: string | null;
  /** They proved who they are, but there is no account. */
  noAccount: boolean;
  onApply: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({ onBack, onGoogle, phone, onPhoneChange, onSendCode, loading, error, noAccount, onApply }) => {
  const [byPhone, setByPhone] = useState(false);
  const [asked, setAsked] = useState(false);
  const short = phone.replace(/\D/g, '').length < 10;
  const busy = loading !== null;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (byPhone) box.current?.querySelector('input')?.focus();
  }, [byPhone]);

  return (
    <div className="lux-step flex flex-1 flex-col items-center text-center lg:flex-none">
      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        className="-ml-1 flex h-10 items-center gap-2 self-start font-lux-label text-[12px] text-lux-taupe transition-colors hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne"
      >
        <ArrowLeft size={18} strokeWidth={1.5} /> Back
      </button>

      <Seal className="mt-8 lg:mt-4" label="Members’ entrance · Welcome back ·" />
      <Eyebrow centered className="mt-8">
        Members’ entrance
      </Eyebrow>
      <h1 className="lux-heading mt-5">
        Welcome <Accent>back</Accent>.
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-lux-taupe">Use the same way in as when you joined.</p>

      <div className="mt-9 flex w-full flex-col gap-3">
        <Button
          variant="gold"
          icon={<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white"><GoogleMark /></span>}
          arrow={false}
          loading={loading === 'google'}
          disabled={busy}
          onClick={onGoogle}
        >
          Continue with Google
        </Button>
        {!byPhone ? (
          <Button variant="secondary" icon={<Smartphone size={18} strokeWidth={1.5} />} disabled={busy} onClick={() => setByPhone(true)}>
            Use my phone number
          </Button>
        ) : (
          <form
            noValidate
            className="lux-rise mt-4 flex flex-col gap-5 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              setAsked(true);
              if (!short && !busy) onSendCode();
            }}
          >
            <div ref={box}>
              <Field label="Phone number" htmlFor="signin-phone" error={asked && short ? 'Enter your full number with the country code, like +91 98765 43210.' : undefined}>
                <TextInput id="signin-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} invalid={asked && short} onChange={(e) => onPhoneChange(e.target.value)} />
              </Field>
            </div>
            <Button type="submit" loading={loading === 'send-otp'} disabled={busy}>
              Text me a code
            </Button>
          </form>
        )}
      </div>

      <div className="mt-6 w-full text-left empty:hidden">
        {noAccount ? (
          <Banner tone="info" icon={<AlertCircle size={18} strokeWidth={1.5} />}>
            There’s no account here yet. If you joined another way, try that one. New to Brekup.com? <TextLink onClick={onApply}>Apply to join</TextLink>
          </Banner>
        ) : (
          error && (
            <Banner tone="error" icon={<AlertCircle size={18} strokeWidth={1.5} />}>
              {error}
            </Banner>
          )
        )}
      </div>

      <p className="mt-auto pt-10 text-sm text-lux-taupe lg:mt-0">
        Not a member yet? <TextLink onClick={onApply}>Apply to join</TextLink>
      </p>
    </div>
  );
};
