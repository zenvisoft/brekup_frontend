/** Enter the 6-digit code we texted. Used by sign-up and by sign-in. */
import React, { useRef } from 'react';
import { Lock } from 'lucide-react';
import { Accent, BottomActions, Button, FieldLabel, ScreenTitle, StepHeader, TextLink } from '../components/lux';

export interface OtpScreenProps {
  phone: string;
  otp: string[];
  onOtpChange: (otp: string[]) => void;
  onVerify: () => void;
  onResend: () => void;
  onEditPhone: () => void;
  resendInSeconds: number;
  verifying: boolean;
  error: string | null;
  /** Sign-up shows its progress; sign-in has none. */
  step?: number;
  totalSteps?: number;
}

export const OtpScreen: React.FC<OtpScreenProps> = ({ phone, otp, onOtpChange, onVerify, onResend, onEditPhone, resendInSeconds, verifying, error, step, totalSteps }) => {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = otp.every((d) => d !== '');

  const setDigit = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, '');
    const next = [...otp];
    if (v.length > 1) {
      v.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d));
      onOtpChange(next);
      refs.current[Math.min(i + v.length, 5)]?.focus();
      return;
    }
    next[i] = v;
    onOtpChange(next);
    if (v && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <>
      <StepHeader onBack={onEditPhone} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        title={
          <>
            One tiny code, <Accent>then you’re in</Accent>.
          </>
        }
        subtitle={
          <>
            We texted a 6-digit code to <span className="text-lux-ivory">{phone}</span>. Wrong number? <TextLink onClick={onEditPhone}>Edit</TextLink>
          </>
        }
      />
      <form
        className="flex flex-1 flex-col lg:flex-none"
        onSubmit={(e) => {
          e.preventDefault();
          if (complete && !verifying) onVerify();
        }}
      >
        <fieldset className="flex flex-col gap-3">
          <FieldLabel as="legend">Enter code</FieldLabel>
          <div key={error} className={`grid grid-cols-6 gap-3 ${error ? 'lux-shake' : ''}`}>
            {otp.map((d, i) => (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                aria-label={`Digit ${i + 1}`}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                autoFocus={i === 0}
                maxLength={6}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus();
                }}
                className={`h-16 min-w-0 border-0 border-b bg-transparent text-center font-lux-display text-3xl text-lux-ivory caret-lux-champagne outline-none transition-colors focus:border-lux-champagne ${
                  error ? 'border-lux-garnet-light' : d ? 'border-lux-champagne' : 'border-lux-line'
                }`}
              />
            ))}
          </div>
          {error && (
            <p role="alert" className="text-[13px] text-lux-garnet-light">
              {error}
            </p>
          )}
          <p className="text-[13px] text-lux-taupe">
            {resendInSeconds > 0 ? (
              <>Didn’t get it? Resend in 0:{String(resendInSeconds).padStart(2, '0')}</>
            ) : (
              <>
                Didn’t get it? <TextLink onClick={onResend}>Resend code</TextLink>
              </>
            )}
          </p>
        </fieldset>
        <BottomActions>
          <Button type="submit" loading={verifying} disabled={!complete}>
            Verify &amp; continue
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-lux-taupe">
            <Lock size={12} strokeWidth={1.5} /> Your number stays private. We only use it to keep Brekup.com safe.
          </p>
        </BottomActions>
      </form>
    </>
  );
};
