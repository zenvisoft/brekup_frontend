/** S6 · Live Selfie + Liveness Check (+ "Fail, retry" loop) */
import React from 'react';
import { AlertCircle, Camera, CheckCircle2, Lock } from 'lucide-react';
import { Banner, BottomActions, Button, ScreenTitle, StepHeader } from '../components/lux';

export type LivenessPhase = 'intro' | 'capturing' | 'checking' | 'retry' | 'passed';

export interface SelfieLivenessScreenProps {
  phase: LivenessPhase;
  /** Current on-screen challenge while capturing, e.g. "Turn your head left". */
  challenge?: string;
  onStart: () => void;
  onBack: () => void;
  step: number;
  totalSteps: number;
}

export const SelfieLivenessScreen: React.FC<SelfieLivenessScreenProps> = ({
  phase,
  challenge,
  onStart,
  onBack,
  step,
  totalSteps,
}) => {
  const busy = phase === 'capturing' || phase === 'checking';
  const ring =
    phase === 'retry'
      ? 'border-lux-garnet-light'
      : phase === 'passed'
      ? 'border-lux-champagne'
      : busy
      ? 'border-lux-champagne animate-pulse'
      : 'border-lux-line';

  return (
    <>
      <StepHeader onBack={busy ? undefined : onBack} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        eyebrow="Live selfie"
        title="Quick face check"
        subtitle="Confirms you're a real person and haven't been banned before. Your selfie is never shown to matches."
      />

      {/* Camera viewport. TODO(backend): replace with the liveness SDK's camera component. */}
      <div className="relative mx-auto aspect-[3/4] h-[min(36dvh,22rem)] overflow-hidden rounded-t-full border border-lux-line bg-lux-surface">
        <div className={`absolute inset-x-7 bottom-10 top-7 rounded-[50%] border transition-colors duration-500 ${ring}`} />
        <div className="absolute inset-0 grid place-items-center text-lux-taupe">
          {phase === 'passed' ? (
            <CheckCircle2 size={52} strokeWidth={1} className="text-lux-champagne" />
          ) : (
            <Camera size={36} strokeWidth={1} aria-hidden="true" />
          )}
        </div>
        {(phase === 'capturing' || phase === 'checking') && (
          <div className="absolute inset-x-0 bottom-0 border-t border-lux-line bg-lux-onyx p-4 text-center font-lux-label text-[13px] text-lux-champagne" aria-live="polite">
            {phase === 'capturing' ? challenge ?? 'Look straight at the camera' : 'Checking…'}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {phase === 'retry' && (
          <Banner tone="error" icon={<AlertCircle size={18} strokeWidth={1.5} />}>
            We couldn't confirm that one. Find good light, remove sunglasses or masks, and keep your face inside the oval.
          </Banner>
        )}
        {phase === 'intro' && (
          <ul className="flex flex-col text-sm text-lux-taupe">
            {['Good light, face fully visible', 'Follow the on-screen prompts', 'Takes about 10 seconds'].map((t, i) => (
              <li key={t} className="flex items-baseline gap-4 border-b border-lux-line-soft py-2.5 last:border-0">
                <span className="font-lux-display italic text-lux-champagne">{String(i + 1).padStart(2, '0')}</span>
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>

      <BottomActions>
        <p className="flex items-center justify-center gap-1.5 text-xs text-lux-taupe">
          <Lock size={12} strokeWidth={1.5} /> Encrypted and only used for verification.
        </p>
        <Button onClick={onStart} loading={busy} disabled={busy || phase === 'passed'}>
          {phase === 'retry' ? 'Try again' : busy ? 'Hold still' : 'Start camera'}
        </Button>
      </BottomActions>
    </>
  );
};
